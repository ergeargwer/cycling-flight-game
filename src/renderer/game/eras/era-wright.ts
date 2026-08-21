import { DEFAULT_ALTITUDE_CONFIG } from '../altitude'
import type { EraDef } from '../types'
import { eraBackground, threatSheets } from './sheets'

const id = 'era-wright' as const

export const eraWright: EraDef = {
  id,
  label: '試飛場',
  description: '1900 年代草原試飛。木骨布翼、簡陋實驗感。本階段僅資料占位。',
  defaultVehicleId: 'wright-glider',
  allowedVehicleIds: ['wright-glider'],
  altitude: { ...DEFAULT_ALTITUDE_CONFIG },
  placeholder: true,
  background: eraBackground(id),
  copy: {
    menuTitle: '試飛場',
    menuSubtitle: '木骨布翼，離地即是成功',
    altitudeSafe: '離地穩定',
    altitudeCaution: '離地過近',
    altitudeDanger: '幾乎擦到草地',
    landSegment: '草原試飛場',
    seaSegment: '（本時代少有海面路段）',
    simModeBanner: '模擬（訓練台未連接）',
    bleConnected: '訓練台已連接',
    bleDisconnected: '訓練台未連接',
  },
  threats: [
    {
      id: 'livestock',
      name: '農場家畜',
      terrain: 'land',
      omen: threatSheets(id, 'livestock', 180, 168, 'omen'),
      attack: threatSheets(id, 'livestock', 180, 168, 'attack'),
      shakeMul: 0.8,
      copyOmen: '家畜朝試飛場聚過來',
      copyAttack: '家畜衝過跑道',
    },
  ],
}
