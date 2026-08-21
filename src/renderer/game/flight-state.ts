// 高度、路段進度、當前地形、模擬旗標。不 switch (eraId)。

import {
  applyAltitudeStep,
  altitudeBand,
  DEFAULT_SINK_BOOST_PRESET,
  resolveSinkBoostPreset,
  sinkBoostValue,
} from './altitude'
import { assertEraPlayable, getEra, resolveEraId } from './eras'
import { getRoute, resolveRouteId } from './route'
import { assertPlayableThreats, resolveThreat, threatPhaseForBand } from './threats'
import {
  type AltitudeBand,
  type AltitudeConfig,
  type EraDef,
  type FlightRoute,
  type RouteSegment,
  type SessionConfig,
  type SinkBoostPresetId,
  type TerrainType,
  type ThreatDef,
  type ThreatPhase,
  type VehicleDef,
  type VisualStyle,
} from './types'
import { getVehicle } from './vehicles'
import { DEFAULT_VISUAL_STYLE, resolveVisualStyle } from './visual-style'

const RATIO_SMOOTH = 0.35

export class FlightState {
  eraId: ReturnType<typeof resolveEraId> = resolveEraId(undefined)
  vehicleId = 'banana-glider'
  visualStyle: VisualStyle = DEFAULT_VISUAL_STYLE
  routeId = 'coastal-loop'
  sinkBoostPreset: SinkBoostPresetId = DEFAULT_SINK_BOOST_PRESET

  segIdx = 0
  segElapsedSec = 0
  totalElapsedSec = 0
  currentPower = 0
  currentCadence = 0
  currentHr = 0
  targetPower = 110
  altitude = 40
  smoothRatio = 1
  isRunning = false
  isPaused = false
  isFinished = false
  /** 未連線時為 true。HUD 必須顯示模擬，不可靜默餵假功率。 */
  simMode = true
  powerHistory: number[] = []
  targetHistory: number[] = []

  get era(): EraDef {
    return getEra(this.eraId)
  }

  get vehicle(): VehicleDef {
    return getVehicle(this.vehicleId)
  }

  get route(): FlightRoute {
    return getRoute(this.routeId)
  }

  get segment(): RouteSegment {
    const segs = this.route.segments
    return segs[Math.min(this.segIdx, segs.length - 1)]
  }

  get terrain(): TerrainType {
    return this.segment.terrain
  }

  get altitudeConfig(): AltitudeConfig {
    return {
      ...this.era.altitude,
      sinkBoost: sinkBoostValue(this.sinkBoostPreset),
    }
  }

  get sinkBoost(): number {
    return sinkBoostValue(this.sinkBoostPreset)
  }

  get band(): AltitudeBand {
    return altitudeBand(this.altitude, this.altitudeConfig)
  }

  get threat(): ThreatDef | null {
    return resolveThreat(this.era, this.terrain)
  }

  get threatPhase(): ThreatPhase {
    return threatPhaseForBand(this.band)
  }

  get powerRatio(): number {
    return this.currentPower / Math.max(1, this.targetPower)
  }

  configure(partial: Partial<SessionConfig>): void {
    if (partial.eraId) this.eraId = resolveEraId(partial.eraId)
    if (partial.vehicleId) {
      getVehicle(partial.vehicleId)
      this.vehicleId = partial.vehicleId
    }
    if (partial.visualStyle) this.visualStyle = resolveVisualStyle(partial.visualStyle)
    if (partial.routeId) this.routeId = resolveRouteId(partial.routeId)
    if (partial.sinkBoostPreset) {
      this.sinkBoostPreset = resolveSinkBoostPreset(partial.sinkBoostPreset)
    }
  }

  setVisualStyle(style: VisualStyle | string): void {
    this.visualStyle = resolveVisualStyle(style)
  }

  setSinkBoostPreset(preset: SinkBoostPresetId | string): void {
    this.sinkBoostPreset = resolveSinkBoostPreset(preset)
  }

  start(): void {
    const era = this.era
    assertEraPlayable(era)
    const vehicle = getVehicle(this.vehicleId)
    if (!era.allowedVehicleIds.includes(vehicle.id)) {
      throw new Error(
        `飛行器「${vehicle.name}」不在 Era「${era.label}」的允許清單內`,
      )
    }
    const route = this.route
    const terrains = [...new Set(route.segments.map(s => s.terrain))]
    assertPlayableThreats(era, terrains)

    this.segIdx = 0
    this.segElapsedSec = 0
    this.totalElapsedSec = 0
    this.targetPower = route.segments[0].targetWatts
    this.altitude = this.altitudeConfig.cruiseAlt
    this.smoothRatio = 1
    this.isRunning = true
    this.isPaused = false
    this.isFinished = false
    this.powerHistory = []
    this.targetHistory = []
    if (this.simMode) {
      this.currentPower = this.targetPower
      this.currentCadence = 85
      this.currentHr = 125
    }
  }

  /** 每秒呼叫一次 */
  tick(onSegmentChange?: (watts: number) => void): void {
    if (!this.isRunning || this.isPaused) return
    const seg = this.segment
    this.totalElapsedSec++
    this.segElapsedSec++
    this.targetPower = seg.targetWatts

    if (this.simMode) {
      this._tickSim(seg.targetWatts)
    }

    const rawRatio = this.currentPower / Math.max(1, this.targetPower)
    this.smoothRatio += (rawRatio - this.smoothRatio) * RATIO_SMOOTH
    this.altitude = applyAltitudeStep(
      this.altitude,
      this.smoothRatio,
      this.altitudeConfig,
    )

    this.powerHistory.push(this.currentPower)
    this.targetHistory.push(this.targetPower)
    if (this.powerHistory.length > 300) {
      this.powerHistory.shift()
      this.targetHistory.shift()
    }

    if (this.segElapsedSec >= seg.durationSec) {
      this.segElapsedSec = 0
      this.segIdx++
      if (this.segIdx >= this.route.segments.length) {
        this.segIdx = this.route.segments.length - 1
        this.isFinished = true
        this.isRunning = false
        return
      }
      this.targetPower = this.route.segments[this.segIdx].targetWatts
      onSegmentChange?.(this.targetPower)
    }
  }

  private _tickSim(targetWatts: number): void {
    const t = this.totalElapsedSec
    const drift = Math.sin(t * 0.35) * 0.12 + Math.sin(t * 0.11) * 0.06
    const noise = (Math.random() - 0.5) * 0.08
    const simRatio = Math.max(0.55, Math.min(1.35, 1 + drift + noise))
    this.currentPower = Math.max(0, Math.round(targetWatts * simRatio))
    this.currentCadence = Math.round(85 + (simRatio - 1) * 25 + (Math.random() - 0.5) * 6)
    this.currentHr = Math.round(
      125 + (targetWatts - 100) * 0.28 + (simRatio - 1) * 40 + (Math.random() - 0.5) * 4,
    )
  }

  formatTime(sec: number): string {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  bandCopy(): string {
    const copy = this.era.copy
    if (this.band === 'safe') return copy.altitudeSafe
    if (this.band === 'caution') return copy.altitudeCaution
    return copy.altitudeDanger
  }

  threatCopy(): string {
    const th = this.threat
    if (!th || this.threatPhase === 'idle') return ''
    return this.threatPhase === 'attack' ? th.copyAttack : th.copyOmen
  }
}
