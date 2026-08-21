// 高度收斂公式與三級區間。數值可設定；sinkBoost 以 session 預設檔覆寫 Era 預設。

import {
  isSinkBoostPresetId,
  type AltitudeBand,
  type AltitudeConfig,
  type SinkBoostPresetId,
} from './types'

export const DEFAULT_ALTITUDE_CONFIG: AltitudeConfig = {
  minAlt: 0,
  maxAlt: 80,
  cruiseAlt: 40,
  dangerCeiling: 10,
  cautionCeiling: 25,
  approachRate: 0.10,
  sinkBoost: 1.35,
  climbDamp: 0.85,
  ratioFloor: 0.55,
  ratioCeil: 1.45,
}

export const SINK_BOOST_PRESETS: Record<
  SinkBoostPresetId,
  { id: SinkBoostPresetId; label: string; description: string; value: number }
> = {
  normal: {
    id: 'normal',
    label: '標準',
    description: '沿用追逐模式 UNDER_BOOST 1.35',
    value: 1.35,
  },
  steep: {
    id: 'steep',
    label: '陡降',
    description: '掉高更明顯，方便比較手感',
    value: 1.6,
  },
}

export const DEFAULT_SINK_BOOST_PRESET: SinkBoostPresetId = 'normal'

export function resolveSinkBoostPreset(
  raw: string | null | undefined,
): SinkBoostPresetId {
  if (raw == null || raw === '') return DEFAULT_SINK_BOOST_PRESET
  if (!isSinkBoostPresetId(raw)) {
    throw new Error(`未知掉高預設檔：${raw}（僅支援 normal / steep）`)
  }
  return raw
}

export function sinkBoostValue(preset: SinkBoostPresetId): number {
  return SINK_BOOST_PRESETS[preset].value
}

export function altitudeBand(h: number, c: AltitudeConfig): AltitudeBand {
  if (h <= c.dangerCeiling) return 'danger'
  if (h <= c.cautionCeiling) return 'caution'
  return 'safe'
}

export function equilibriumAltitude(ratio: number, c: AltitudeConfig): number {
  const r = Math.max(0.2, Math.min(1.6, ratio))
  if (r <= c.ratioFloor) return c.minAlt
  if (r >= c.ratioCeil) return c.maxAlt
  if (r <= 1) {
    const t = (r - c.ratioFloor) / (1 - c.ratioFloor)
    return c.minAlt + t * (c.cruiseAlt - c.minAlt)
  }
  const t = (r - 1) / (c.ratioCeil - 1)
  return c.cruiseAlt + t * (c.maxAlt - c.cruiseAlt)
}

export function applyAltitudeStep(
  altitude: number,
  smoothRatio: number,
  c: AltitudeConfig,
): number {
  const eq = equilibriumAltitude(smoothRatio, c)
  const diff = eq - altitude
  let rate = c.approachRate
  if (diff < 0) rate *= c.sinkBoost
  if (diff > 0) rate *= c.climbDamp
  const next = altitude + diff * rate
  return Math.max(c.minAlt, Math.min(c.maxAlt, next))
}

/** 高度 0 貼地，maxAlt 靠近畫面上方。回傳飛行器錨點 Y。 */
export function altitudeToY(
  altitude: number,
  c: AltitudeConfig,
  groundY: number,
  skyY: number,
): number {
  const span = c.maxAlt - c.minAlt
  const t = span <= 0 ? 0 : (altitude - c.minAlt) / span
  return groundY - t * (groundY - skyY)
}

export function bandLabel(band: AltitudeBand): string {
  if (band === 'safe') return '安全飛行'
  if (band === 'caution') return '低空警戒'
  return '危險貼地'
}
