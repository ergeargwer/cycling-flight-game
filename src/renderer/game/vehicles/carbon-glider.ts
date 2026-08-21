import {
  eraAsset,
  modernRow,
  retroRow,
  type VehicleDef,
} from '../types'

/** 占位飛行器：路徑已登錄，檔案尚未生成 */
const id = 'carbon-glider'

export const carbonGlider: VehicleDef = {
  id,
  name: '碳纖滑翔翼',
  description: '現代空力流線造型（占位）',
  suggestedEraId: 'era-modern',
  pitchMaxDeg: 6,
  bobAmplitude: 4,
  bobPeriodSec: 2.8,
  assets: {
    cruise: {
      modern: {
        src: eraAsset('era-modern', 'modern', 'vehicles', `${id}.png`),
        alias: `modern:${id}:cruise`,
        frames: modernRow(0, 6),
        displayHeight: 280,
      },
      retro: {
        src: eraAsset('era-modern', 'retro', 'vehicles', `${id}.png`),
        alias: `retro:${id}:cruise`,
        frames: retroRow(0, 6),
        displayHeight: 288,
      },
    },
    dive: {
      modern: {
        src: eraAsset('era-modern', 'modern', 'vehicles', `${id}.png`),
        alias: `modern:${id}:dive`,
        frames: modernRow(1, 6),
        displayHeight: 280,
      },
      retro: {
        src: eraAsset('era-modern', 'retro', 'vehicles', `${id}.png`),
        alias: `retro:${id}:dive`,
        frames: retroRow(1, 3),
        displayHeight: 288,
      },
    },
  },
}
