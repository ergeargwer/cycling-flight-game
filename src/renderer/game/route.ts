// 路線與 Era 分離。同一條路線可套不同 Era 的美術與威脅。

import type { FlightRoute } from './types'

export const ROUTES: Record<string, FlightRoute> = {
  'coastal-loop': {
    id: 'coastal-loop',
    name: '海岸迴路',
    segments: [
      { id: 'river-takeoff', name: '河岸起飛', terrain: 'land', durationSec: 300, targetWatts: 110 },
      { id: 'near-shore',    name: '近海',     terrain: 'sea',  durationSec: 300, targetWatts: 130 },
      { id: 'cape',          name: '海岬',     terrain: 'land', durationSec: 300, targetWatts: 150 },
      { id: 'outer-return',  name: '外海折返', terrain: 'sea',  durationSec: 300, targetWatts: 110 },
    ],
  },
  'debug-loop': {
    id: 'debug-loop',
    name: '除錯迴路',
    segments: [
      { id: 'dbg-land-1', name: '河岸起飛', terrain: 'land', durationSec: 30, targetWatts: 110 },
      { id: 'dbg-sea-1',  name: '近海',     terrain: 'sea',  durationSec: 30, targetWatts: 130 },
      { id: 'dbg-land-2', name: '海岬',     terrain: 'land', durationSec: 30, targetWatts: 150 },
      { id: 'dbg-sea-2',  name: '外海折返', terrain: 'sea',  durationSec: 30, targetWatts: 110 },
    ],
  },
}

export const DEFAULT_ROUTE_ID = 'coastal-loop'

export function getRoute(id: string): FlightRoute {
  const route = ROUTES[id]
  if (!route) {
    throw new Error(`未知路線：${id}（僅支援 ${Object.keys(ROUTES).join(' / ')}）`)
  }
  return route
}

export function resolveRouteId(raw: string | null | undefined): string {
  if (raw == null || raw === '') return DEFAULT_ROUTE_ID
  getRoute(raw)
  return raw
}
