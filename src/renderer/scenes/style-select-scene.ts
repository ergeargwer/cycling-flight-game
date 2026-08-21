import * as PIXI from 'pixi.js'
import { createButton, createGlassPanel } from '../ui/components'
import { Theme, textStyle } from '../ui/theme'
import {
  VISUAL_STYLE_META,
  type VisualStyle,
} from '../game/visual-style'

export class StyleSelectScene extends PIXI.Container {
  private app: PIXI.Application
  private current: VisualStyle = 'modern'
  private onConfirm: (style: VisualStyle) => void
  private onBack: () => void

  constructor(
    app: PIXI.Application,
    handlers: {
      onConfirm: (style: VisualStyle) => void
      onBack: () => void
    },
  ) {
    super()
    this.app = app
    this.onConfirm = handlers.onConfirm
    this.onBack = handlers.onBack
  }

  setStyle(style: VisualStyle): void {
    this.current = style
  }

  build(): void {
    this.removeChildren()
    const W = this.app.screen.width
    const H = this.app.screen.height

    const bg = new PIXI.Graphics()
    bg.rect(0, 0, W, H).fill({ color: Theme.bg.deep })
    this.addChild(bg)

    const title = new PIXI.Text({
      text: '選擇視覺風格',
      style: textStyle({ size: 26, weight: '700', align: 'center' }),
    })
    title.anchor.set(0.5, 0)
    title.x = W / 2
    title.y = 48
    this.addChild(title)

    const note = new PIXI.Text({
      text: '與時代主題（Era）正交，場中不會熱切換',
      style: textStyle({ size: 14, color: Theme.text.muted, align: 'center' }),
    })
    note.anchor.set(0.5, 0)
    note.x = W / 2
    note.y = 88
    this.addChild(note)

    const cardW = Math.min(320, W / 2 - 40)
    const ids: VisualStyle[] = ['modern', 'retro']
    ids.forEach((id, i) => {
      const meta = VISUAL_STYLE_META[id]
      const x = W / 2 + (i === 0 ? -cardW - 16 : 16)
      const y = 140
      const card = createGlassPanel(cardW, 220, {
        border: this.current === id ? Theme.accent.gold : Theme.accent.cyan,
        borderAlpha: this.current === id ? 0.8 : 0.22,
      })
      card.x = x
      card.y = y
      this.addChild(card)

      const lab = new PIXI.Text({
        text: meta.label,
        style: textStyle({ size: 22, weight: '700', align: 'center' }),
      })
      lab.anchor.set(0.5, 0)
      lab.x = x + cardW / 2
      lab.y = y + 36
      this.addChild(lab)

      const desc = new PIXI.Text({
        text: meta.description,
        style: textStyle({ size: 14, color: Theme.text.secondary, align: 'center' }),
      })
      desc.anchor.set(0.5, 0)
      desc.x = x + cardW / 2
      desc.y = y + 80
      this.addChild(desc)

      const pick = createButton(this.current === id ? '已選擇' : '選擇', cardW - 48, 44, {
        variant: this.current === id ? 'primary' : 'secondary',
        onClick: () => {
          this.current = id
          this.build()
        },
      })
      pick.root.x = x + 24
      pick.root.y = y + 150
      this.addChild(pick.root)
    })

    const back = createButton('返回', 140, 44, {
      variant: 'ghost',
      onClick: () => this.onBack(),
    })
    back.root.x = W / 2 - 160
    back.root.y = H - 80
    this.addChild(back.root)

    const next = createButton('下一步', 160, 44, {
      variant: 'primary',
      onClick: () => this.onConfirm(this.current),
    })
    next.root.x = W / 2 + 20
    next.root.y = H - 80
    this.addChild(next.root)
  }

  update(_dt: number): void {}
  resize(): void { this.build() }
}
