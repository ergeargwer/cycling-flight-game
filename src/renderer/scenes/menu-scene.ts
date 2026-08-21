import * as PIXI from 'pixi.js'
import { createButton, createGlassPanel, createStatusPill } from '../ui/components'
import { Theme, textStyle } from '../ui/theme'

export class MenuScene extends PIXI.Container {
  private app: PIXI.Application
  private blePill = createStatusPill('騎行台未連線')
  private onStart: () => void
  private onBleScan: () => void

  constructor(
    app: PIXI.Application,
    handlers: { onStart: () => void; onBleScan: () => void },
  ) {
    super()
    this.app = app
    this.onStart = handlers.onStart
    this.onBleScan = handlers.onBleScan
  }

  build(): void {
    this.removeChildren()
    const W = this.app.screen.width
    const H = this.app.screen.height

    const bg = new PIXI.Graphics()
    bg.rect(0, 0, W, H).fill({ color: Theme.bg.deep })
    this.addChild(bg)

    const cardW = Math.min(460, W - 48)
    const cardH = 380
    const card = createGlassPanel(cardW, cardH, { radius: Theme.radius.xl })
    card.x = (W - cardW) / 2
    card.y = (H - cardH) / 2
    this.addChild(card)

    const brand = new PIXI.Text({
      text: 'SMART CYCLING',
      style: textStyle({
        size: 11,
        color: Theme.accent.cyan,
        weight: '700',
        letterSpacing: 4,
        align: 'center',
      }),
    })
    brand.anchor.set(0.5, 0)
    brand.x = W / 2
    brand.y = card.y + 28
    this.addChild(brand)

    const title = new PIXI.Text({
      text: '智慧騎行',
      style: textStyle({ size: 32, weight: '700', align: 'center' }),
    })
    title.anchor.set(0.5, 0)
    title.x = W / 2
    title.y = card.y + 52
    this.addChild(title)

    const sub = new PIXI.Text({
      text: '飛行威脅模式',
      style: textStyle({
        size: 16,
        color: Theme.accent.gold,
        weight: '700',
        letterSpacing: 3,
        align: 'center',
      }),
    })
    sub.anchor.set(0.5, 0)
    sub.x = W / 2
    sub.y = card.y + 96
    this.addChild(sub)

    this.blePill.root.x = (W - 200) / 2
    this.blePill.root.y = card.y + 140
    this.addChild(this.blePill.root)

    const start = createButton('開始飛行（模擬）', cardW - 64, 48, {
      variant: 'primary',
      onClick: () => this.onStart(),
    })
    start.root.x = card.x + 32
    start.root.y = card.y + 190
    this.addChild(start.root)

    const ble = createButton('掃描騎行台（FTMS）', cardW - 64, 44, {
      variant: 'secondary',
      onClick: () => this.onBleScan(),
    })
    ble.root.x = card.x + 32
    ble.root.y = card.y + 250
    this.addChild(ble.root)

    const hint = new PIXI.Text({
      text: '未連線時全程標示模擬功率，不會靜默使用假資料',
      style: textStyle({ size: 12, color: Theme.text.muted, align: 'center' }),
    })
    hint.anchor.set(0.5, 0)
    hint.x = W / 2
    hint.y = card.y + 312
    this.addChild(hint)
  }

  setBleStatus(ok: boolean, name: string): void {
    this.blePill.set(ok, ok ? `已連線：${name}` : '騎行台未連線')
  }

  update(_dt: number): void {}
  resize(): void { this.build() }
}
