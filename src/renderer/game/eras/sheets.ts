import {
  eraAsset,
  modernRow,
  retroRow,
  type EraId,
  type StyledSheets,
} from '../types'

export function threatSheets(
  eraId: EraId,
  threatId: string,
  displayModern: number,
  displayRetro: number,
  kind: 'omen' | 'attack',
): StyledSheets {
  const row = kind === 'omen' ? 0 : 1
  const modernCount = kind === 'omen' ? 6 : 3
  const retroCount = kind === 'omen' ? 6 : 3
  const file = `${threatId}.png`
  return {
    modern: {
      src: eraAsset(eraId, 'modern', 'threats', file),
      alias: `modern:${eraId}:${threatId}:${kind}`,
      frames: modernRow(row, modernCount),
      displayHeight: displayModern,
    },
    retro: {
      src: eraAsset(eraId, 'retro', 'threats', file),
      alias: `retro:${eraId}:${threatId}:${kind}`,
      frames: retroRow(row, retroCount),
      displayHeight: displayRetro,
    },
  }
}

export function eraBackground(eraId: EraId, style: 'modern' | 'retro' = 'modern') {
  const bgDir = style === 'modern' ? 'bg' : 'tiles'
  return {
    land: {
      sky: eraAsset(eraId, style, bgDir, style === 'modern' ? 'land-sky.png' : 'sky.png'),
      far: eraAsset(eraId, style, style === 'modern' ? 'bg' : 'mid', style === 'modern' ? 'land-far.png' : 'land-strip.png'),
      mid: eraAsset(eraId, style, style === 'modern' ? 'bg' : 'mid', style === 'modern' ? 'land-mid.png' : 'land-strip.png'),
      ground: eraAsset(eraId, style, bgDir, style === 'modern' ? 'land-ground.png' : 'land-ground.png'),
    },
    sea: {
      sky: eraAsset(eraId, style, bgDir, style === 'modern' ? 'sea-sky.png' : 'sky.png'),
      far: eraAsset(eraId, style, style === 'modern' ? 'bg' : 'mid', style === 'modern' ? 'sea-far.png' : 'sea-strip.png'),
      mid: eraAsset(eraId, style, style === 'modern' ? 'bg' : 'mid', style === 'modern' ? 'sea-mid.png' : 'sea-strip.png'),
      water: eraAsset(eraId, style, bgDir, style === 'modern' ? 'sea-water.png' : 'sea-water.png'),
    },
  }
}
