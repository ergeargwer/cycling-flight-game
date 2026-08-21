import { TextStyle } from 'pixi.js'

export const Theme = {
  bg: {
    deep: 0x071018,
    panel: 0x0c1824,
    glass: 0x08141c,
  },
  accent: {
    cyan: 0x22d3ee,
    gold: 0xfbbf24,
    banana: 0xf5c518,
  },
  status: {
    success: 0x22c55e,
    warning: 0xeab308,
    danger: 0xef4444,
    muted: 0x6b7280,
  },
  text: {
    primary: 0xf8fafc,
    secondary: 0xcbd5e1,
    muted: 0x94a3b8,
  },
  scene: {
    landSky: 0x4aa3d9,
    landFar: 0x7cb07a,
    landGround: 0x3d6b32,
    seaSky: 0x2a6aa3,
    seaFar: 0x1d4e72,
    seaWater: 0x1565a8,
    carnival: 0xe85d75,
  },
  font: "'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', 'Segoe UI', system-ui, sans-serif",
  fontMono: "'JetBrains Mono', 'SF Mono', 'Cascadia Code', 'Consolas', monospace",
  radius: { sm: 8, md: 12, lg: 16, xl: 20 },
}

export function textStyle(opts: {
  size: number
  color?: number
  weight?: 'normal' | 'bold' | '600' | '700'
  align?: 'left' | 'center' | 'right'
  mono?: boolean
  letterSpacing?: number
}): TextStyle {
  return new TextStyle({
    fontFamily: opts.mono ? Theme.fontMono : Theme.font,
    fontSize: opts.size,
    fill: opts.color ?? Theme.text.primary,
    fontWeight: opts.weight ?? 'normal',
    align: opts.align ?? 'left',
    letterSpacing: opts.letterSpacing ?? 0,
  })
}

export function ratioColor(ratioPct: number): number {
  if (ratioPct >= 100) return Theme.status.success
  if (ratioPct >= 85) return Theme.status.warning
  return Theme.status.danger
}
