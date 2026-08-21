// 依「當前 Era + 當前地形」取出威脅。核心不 switch (eraId)。

import type {
  AltitudeBand,
  EraDef,
  TerrainType,
  ThreatDef,
  ThreatPhase,
} from './types'

export function resolveThreat(era: EraDef, terrain: TerrainType): ThreatDef | null {
  const matches = era.threats.filter(t => t.terrain === terrain)
  if (matches.length === 0) return null
  if (matches.length > 1) {
    console.warn(
      `[threats] Era ${era.id} 地形 ${terrain} 有 ${matches.length} 筆威脅，使用第一筆 ${matches[0].id}`,
    )
  }
  return matches[0]
}

export function threatPhaseForBand(band: AltitudeBand): ThreatPhase {
  if (band === 'danger') return 'attack'
  if (band === 'caution') return 'omen'
  return 'idle'
}

/** 可遊玩 Era 必須為路線出現過的地形備齊威脅；缺資料要報錯，不可默默換成別的 Era。 */
export function assertPlayableThreats(
  era: EraDef,
  terrains: TerrainType[],
): void {
  if (era.placeholder) return
  const missing = terrains.filter(t => !era.threats.some(th => th.terrain === t))
  if (missing.length > 0) {
    throw new Error(
      `Era「${era.label}」缺少地形威脅：${missing.join(' / ')}。請補資料，不可回退其他 Era。`,
    )
  }
}
