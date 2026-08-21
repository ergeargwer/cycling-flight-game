import {
  eraAsset,
  modernRow,
  retroRow,
  type VehicleDef,
} from '../types'

const id = 'banana-glider'

export const bananaGlider: VehicleDef = {
  id,
  name: '香蕉滑翔翼',
  description: '過飽和黃香蕉機身、膠帶、飲料箱起落架',
  suggestedEraId: 'era-flugtag',
  pitchMaxDeg: 8,
  bobAmplitude: 6,
  bobPeriodSec: 2.4,
  assets: {
    cruise: {
      modern: {
        src: eraAsset('era-flugtag', 'modern', 'vehicles', `${id}.png`),
        alias: `modern:${id}:cruise`,
        frames: modernRow(0, 6),
        displayHeight: 300,
      },
      retro: {
        src: eraAsset('era-flugtag', 'retro', 'vehicles', `${id}.png`),
        alias: `retro:${id}:cruise`,
        frames: retroRow(0, 6),
        displayHeight: 288,
      },
    },
    dive: {
      modern: {
        src: eraAsset('era-flugtag', 'modern', 'vehicles', `${id}.png`),
        alias: `modern:${id}:dive`,
        frames: modernRow(1, 6),
        displayHeight: 300,
      },
      retro: {
        src: eraAsset('era-flugtag', 'retro', 'vehicles', `${id}.png`),
        alias: `retro:${id}:dive`,
        frames: retroRow(1, 3),
        displayHeight: 288,
      },
    },
  },
}
