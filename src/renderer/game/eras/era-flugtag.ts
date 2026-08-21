import { DEFAULT_ALTITUDE_CONFIG } from '../altitude'
import type { EraDef } from '../types'
import { eraBackground, threatSheets } from './sheets'

const id = 'era-flugtag' as const

export const eraFlugtag: EraDef = {
  id,
  label: '飛行日',
  description: '嘉年華人力飛行競賽。色彩鮮豔、拼裝、幽默。',
  defaultVehicleId: 'banana-glider',
  allowedVehicleIds: ['banana-glider', 'cardboard-biplane'],
  altitude: { ...DEFAULT_ALTITUDE_CONFIG },
  placeholder: false,
  background: eraBackground(id),
  copy: {
    menuTitle: '飛行日',
    menuSubtitle: '拼裝機、觀眾、還有會咬輪胎的狗',
    altitudeSafe: '高度足夠，評審看得到你的荒誕美學',
    altitudeCaution: '太低了！看台的狗開始加速',
    altitudeDanger: '起落架被咬住了，把功率踩回來',
    landSegment: '河岸看台',
    seaSegment: '競賽水域',
    simModeBanner: '模擬功率（未連線騎行台）',
    bleConnected: '騎行台已連線',
    bleDisconnected: '騎行台未連線',
  },
  threats: [
    {
      id: 'dog',
      name: '看台犬',
      terrain: 'land',
      omen: threatSheets(id, 'dog', 170, 168, 'omen'),
      attack: threatSheets(id, 'dog', 170, 168, 'attack'),
      shakeMul: 1,
      copyOmen: '草地上出現狗影，正盯著起落架',
      copyAttack: '狗咬住起落架不放',
    },
    {
      id: 'shark',
      name: '競賽鯊',
      terrain: 'sea',
      omen: threatSheets(id, 'shark', 240, 192, 'omen'),
      attack: threatSheets(id, 'shark', 240, 192, 'attack'),
      shakeMul: 1.2,
      copyOmen: '水面出現波紋，有東西在下面',
      copyAttack: '鯊魚躍出，咬向機腹',
    },
  ],
}
