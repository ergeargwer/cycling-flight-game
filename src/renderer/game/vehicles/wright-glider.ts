import {
  eraAsset,
  modernRow,
  retroRow,
  type VehicleDef,
} from '../types'

/** 占位飛行器：路徑已登錄，檔案尚未生成 */
const id = 'wright-glider'

export const wrightGlider: VehicleDef = {
  id,
  name: '木骨滑翔翼',
  description: '1903 年式木質骨架布翼（占位）',
  suggestedEraId: 'era-wright',
  pitchMaxDeg: 10,
  bobAmplitude: 8,
  bobPeriodSec: 2.2,
  assets: {
    cruise: {
      modern: {
        src: eraAsset('era-wright', 'modern', 'vehicles', `${id}.png`),
        alias: `modern:${id}:cruise`,
        frames: modernRow(0, 6),
        displayHeight: 280,
      },
      retro: {
        src: eraAsset('era-wright', 'retro', 'vehicles', `${id}.png`),
        alias: `retro:${id}:cruise`,
        frames: retroRow(0, 6),
        displayHeight: 288,
      },
    },
    dive: {
      modern: {
        src: eraAsset('era-wright', 'modern', 'vehicles', `${id}.png`),
        alias: `modern:${id}:dive`,
        frames: modernRow(1, 6),
        displayHeight: 280,
      },
      retro: {
        src: eraAsset('era-wright', 'retro', 'vehicles', `${id}.png`),
        alias: `retro:${id}:dive`,
        frames: retroRow(1, 3),
        displayHeight: 288,
      },
    },
  },
}
