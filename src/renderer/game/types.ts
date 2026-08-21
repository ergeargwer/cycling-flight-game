// Era／飛行器／路線核心型別。新增 Era 只加資料，不改這些定義。

export type VisualStyle = 'modern' | 'retro'
export type EraId = 'era-wright' | 'era-flugtag' | 'era-modern'
export type TerrainType = 'land' | 'sea'
export type AltitudeBand = 'safe' | 'caution' | 'danger'
export type ThreatPhase = 'idle' | 'omen' | 'attack'

/** 掉高手感兩檔。數值見 altitude.ts，禁止在收斂公式裡寫死。 */
export type SinkBoostPresetId = 'normal' | 'steep'

export const ERA_IDS: EraId[] = ['era-wright', 'era-flugtag', 'era-modern']
export const VISUAL_STYLE_IDS: VisualStyle[] = ['modern', 'retro']
export const SINK_BOOST_PRESET_IDS: SinkBoostPresetId[] = ['normal', 'steep']

export function isEraId(v: string | null | undefined): v is EraId {
  return v === 'era-wright' || v === 'era-flugtag' || v === 'era-modern'
}

export function isVisualStyle(v: string | null | undefined): v is VisualStyle {
  return v === 'modern' || v === 'retro'
}

export function isSinkBoostPresetId(v: string | null | undefined): v is SinkBoostPresetId {
  return v === 'normal' || v === 'steep'
}

export interface FrameRect {
  x: number
  y: number
  w: number
  h: number
}

export interface SpriteSheetRef {
  src: string
  alias: string
  frames: FrameRect[]
  displayHeight: number
}

export interface StyledSheets {
  modern: SpriteSheetRef
  retro: SpriteSheetRef
}

/** 飛行器巡航／俯衝可共用同一張 sheet、不同幀列 */
export interface VehicleAssets {
  cruise: StyledSheets
  dive: StyledSheets
}

export interface VehicleDef {
  id: string
  name: string
  description: string
  suggestedEraId: EraId
  assets: VehicleAssets
  pitchMaxDeg: number
  bobAmplitude: number
  bobPeriodSec: number
}

export interface ThreatDef {
  id: string
  name: string
  terrain: TerrainType
  omen: StyledSheets
  attack: StyledSheets
  shakeMul: number
  copyOmen: string
  copyAttack: string
}

export interface AltitudeConfig {
  minAlt: number
  maxAlt: number
  cruiseAlt: number
  dangerCeiling: number
  cautionCeiling: number
  approachRate: number
  /** Era 預設值；實際 tick 以 session 的 sinkBoostPreset 覆寫 */
  sinkBoost: number
  climbDamp: number
  ratioFloor: number
  ratioCeil: number
}

export interface EraCopy {
  menuTitle: string
  menuSubtitle: string
  altitudeSafe: string
  altitudeCaution: string
  altitudeDanger: string
  landSegment: string
  seaSegment: string
  simModeBanner: string
  bleConnected: string
  bleDisconnected: string
}

export interface EraBackground {
  land: { sky: string; far: string; mid: string; ground: string }
  sea: { sky: string; far: string; mid: string; water: string }
}

export interface EraAudio {
  music?: string
  cautionSfx?: string
  dangerSfx?: string
}

export interface EraDef {
  id: EraId
  label: string
  description: string
  defaultVehicleId: string
  allowedVehicleIds: string[]
  altitude: AltitudeConfig
  threats: ThreatDef[]
  background: EraBackground
  copy: EraCopy
  audio?: EraAudio
  /** true：美術未齊，選單標尚未開放，載入必須報錯不可回退 */
  placeholder: boolean
}

export interface RouteSegment {
  id: string
  name: string
  terrain: TerrainType
  durationSec: number
  targetWatts: number
}

export interface FlightRoute {
  id: string
  name: string
  segments: RouteSegment[]
}

export interface SessionConfig {
  eraId: EraId
  vehicleId: string
  visualStyle: VisualStyle
  routeId: string
  sinkBoostPreset: SinkBoostPresetId
}

/** modern sheet：1320×400、6×2、cell 220×200 */
export const MODERN_CELL_W = 220
export const MODERN_CELL_H = 200
/** retro sheet：288×96、6×2、cell 48×48 */
export const RETRO_CELL = 48

export function rowFrames(
  cellW: number,
  cellH: number,
  row: number,
  count: number,
): FrameRect[] {
  return Array.from({ length: count }, (_, i) => ({
    x: i * cellW,
    y: row * cellH,
    w: cellW,
    h: cellH,
  }))
}

export function modernRow(row: number, count: number): FrameRect[] {
  return rowFrames(MODERN_CELL_W, MODERN_CELL_H, row, count)
}

export function retroRow(row: number, count: number): FrameRect[] {
  return rowFrames(RETRO_CELL, RETRO_CELL, row, count)
}

export function eraAsset(
  eraId: EraId,
  style: VisualStyle,
  ...parts: string[]
): string {
  return ['assets', eraId, style, ...parts.filter(Boolean)].join('/')
}
