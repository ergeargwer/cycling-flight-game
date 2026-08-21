import * as PIXI from 'pixi.js'
import { Theme, textStyle } from './theme'

export function createGlassPanel(
  w: number,
  h: number,
  opts: {
    radius?: number
    fill?: number
    fillAlpha?: number
    border?: number
    borderAlpha?: number
  } = {},
): PIXI.Graphics {
  const g = new PIXI.Graphics()
  const r = opts.radius ?? Theme.radius.md
  g.roundRect(0, 0, w, h, r)
    .fill({ color: opts.fill ?? Theme.bg.glass, alpha: opts.fillAlpha ?? 0.78 })
    .stroke({
      color: opts.border ?? Theme.accent.cyan,
      alpha: opts.borderAlpha ?? 0.22,
      width: 1.5,
    })
  return g
}

export interface UiButton {
  root: PIXI.Container
  setLabel: (text: string) => void
  setEnabled: (on: boolean) => void
  setSelected: (on: boolean) => void
}

export function createButton(
  label: string,
  w: number,
  h: number,
  opts: {
    variant?: 'primary' | 'secondary' | 'ghost'
    onClick?: () => void
  } = {},
): UiButton {
  const variant = opts.variant ?? 'primary'
  const root = new PIXI.Container()
  root.eventMode = 'static'
  root.cursor = 'pointer'

  const palette = {
    primary: { fill: 0x0e7490, border: Theme.accent.cyan, text: 0xffffff },
    secondary: { fill: 0x1e293b, border: 0x475569, text: Theme.text.primary },
    ghost: { fill: 0x0a0a18, border: 0x334155, text: Theme.text.secondary },
  }[variant]

  const bg = new PIXI.Graphics()
  const txt = new PIXI.Text({
    text: label,
    style: textStyle({
      size: Math.min(16, h * 0.42),
      color: palette.text,
      weight: '700',
      align: 'center',
    }),
  })
  txt.anchor.set(0.5)
  txt.x = w / 2
  txt.y = h / 2

  let enabled = true
  let selected = false

  const draw = (hover: boolean) => {
    bg.clear()
    const fa = enabled ? (hover ? 0.98 : 0.9) : 0.35
    bg.roundRect(0, 0, w, h, Theme.radius.md)
      .fill({ color: palette.fill, alpha: fa })
      .stroke({
        color: selected ? Theme.accent.gold : palette.border,
        alpha: selected ? 0.9 : 0.5,
        width: selected ? 2 : 1.5,
      })
  }
  draw(false)
  root.addChild(bg, txt)

  root.on('pointerover', () => { if (enabled) { draw(true); root.scale.set(1.02) } })
  root.on('pointerout', () => { draw(false); root.scale.set(1) })
  root.on('pointerup', () => { if (enabled) opts.onClick?.() })

  return {
    root,
    setLabel: t => { txt.text = t },
    setEnabled: on => {
      enabled = on
      root.cursor = on ? 'pointer' : 'default'
      txt.alpha = on ? 1 : 0.45
      draw(false)
    },
    setSelected: on => {
      selected = on
      draw(false)
    },
  }
}

export function createStatusPill(label: string): {
  root: PIXI.Container
  set: (ok: boolean, text: string) => void
} {
  const root = new PIXI.Container()
  const bg = new PIXI.Graphics()
  const txt = new PIXI.Text({
    text: label,
    style: textStyle({ size: 13, weight: '700' }),
  })
  txt.anchor.set(0, 0.5)
  root.addChild(bg, txt)

  const set = (ok: boolean, text: string) => {
    txt.text = text
    const w = Math.max(160, txt.width + 28)
    const h = 28
    bg.clear()
    bg.roundRect(0, 0, w, h, 14)
      .fill({ color: ok ? 0x14532d : 0x7f1d1d, alpha: 0.85 })
      .stroke({ color: ok ? Theme.status.success : Theme.status.danger, alpha: 0.7, width: 1 })
    txt.x = 14
    txt.y = h / 2
  }
  set(false, label)
  return { root, set }
}
