import {
  eraAsset,
  modernRow,
  retroRow,
  type VehicleDef,
} from '../types'

const id = 'cardboard-biplane'

export const cardboardBiplane: VehicleDef = {
  id,
  name: '紙箱雙翼',
  description: '瓦楞紙雙翼、束帶、手繪星星',
  suggestedEraId: 'era-flugtag',
  pitchMaxDeg: 12,
  bobAmplitude: 10,
  bobPeriodSec: 1.8,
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
