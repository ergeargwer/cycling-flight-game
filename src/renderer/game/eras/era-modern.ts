import { DEFAULT_ALTITUDE_CONFIG } from '../altitude'
import type { EraDef } from '../types'
import { eraBackground, threatSheets } from './sheets'

const id = 'era-modern' as const

export const eraModern: EraDef = {
  id,
  label: '空力巡航',
  description: '現代碳纖流線飛行器。寫實、科技感。本階段僅資料占位。',
  defaultVehicleId: 'carbon-glider',
  allowedVehicleIds: ['carbon-glider'],
  altitude: { ...DEFAULT_ALTITUDE_CONFIG },
  placeholder: true,
  background: eraBackground(id),
  copy: {
    menuTitle: '空力巡航',
    menuSubtitle: '維持目標功率，穩定高度',
    altitudeSafe: '巡航高度',
    altitudeCaution: '低空警戒',
    altitudeDanger: '貼地／貼海',
    landSegment: '海岸線',
    seaSegment: '外海航線',
    simModeBanner: '模擬模式 · FTMS 未連線',
    bleConnected: 'FTMS 已連線',
    bleDisconnected: 'FTMS 未連線',
  },
  threats: [
    {
      id: 'drones',
      name: '無人機群',
      terrain: 'land',
      omen: threatSheets(id, 'drones', 160, 144, 'omen'),
      attack: threatSheets(id, 'drones', 160, 144, 'attack'),
      shakeMul: 0.9,
      copyOmen: '空域出現未識別無人機',
      copyAttack: '無人機近距干擾',
    },
    {
      id: 'swell',
      name: '海況徵兆',
      terrain: 'sea',
      omen: threatSheets(id, 'swell', 200, 168, 'omen'),
      attack: threatSheets(id, 'swell', 200, 168, 'attack'),
      shakeMul: 1.1,
      copyOmen: '海面湧浪升高',
      copyAttack: '湧浪拍向機腹',
    },
  ],
}
