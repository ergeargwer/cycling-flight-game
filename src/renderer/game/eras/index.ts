import { isEraId, type EraDef, type EraId } from '../types'
import { eraFlugtag } from './era-flugtag'
import { eraModern } from './era-modern'
import { eraWright } from './era-wright'

export const ERAS: Record<EraId, EraDef> = {
  'era-wright': eraWright,
  'era-flugtag': eraFlugtag,
  'era-modern': eraModern,
}

export const DEFAULT_ERA_ID: EraId = 'era-flugtag'

export function getEra(id: string): EraDef {
  if (!isEraId(id)) {
    throw new Error(`未知 Era：${id}（僅支援 ${Object.keys(ERAS).join(' / ')}）`)
  }
  return ERAS[id]
}

export function resolveEraId(raw: string | null | undefined): EraId {
  if (raw == null || raw === '') return DEFAULT_ERA_ID
  getEra(raw)
  return raw as EraId
}

/** 占位 Era 不可開場。必須明確報錯，不可改成 flugtag。 */
export function assertEraPlayable(era: EraDef): void {
  if (era.placeholder) {
    throw new Error(`Era「${era.label}」尚未開放，美術與威脅內容仍為占位`)
  }
}

export function listEras(): EraDef[] {
  return Object.values(ERAS)
}
