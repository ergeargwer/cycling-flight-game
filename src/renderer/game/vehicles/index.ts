import type { VehicleDef } from '../types'
import { bananaGlider } from './banana-glider'
import { carbonGlider } from './carbon-glider'
import { cardboardBiplane } from './cardboard-biplane'
import { wrightGlider } from './wright-glider'

export const VEHICLES: Record<string, VehicleDef> = {
  [bananaGlider.id]: bananaGlider,
  [cardboardBiplane.id]: cardboardBiplane,
  [wrightGlider.id]: wrightGlider,
  [carbonGlider.id]: carbonGlider,
}

export function getVehicle(id: string): VehicleDef {
  const v = VEHICLES[id]
  if (!v) {
    throw new Error(`未知飛行器：${id}（僅支援 ${Object.keys(VEHICLES).join(' / ')}）`)
  }
  return v
}

export function vehiclesForEra(allowedIds: string[]): VehicleDef[] {
  return allowedIds.map(id => getVehicle(id))
}
