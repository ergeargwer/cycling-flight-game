import * as PIXI from 'pixi.js'
import { listEras } from '../game/eras'
import { SINK_BOOST_PRESETS } from '../game/altitude'
import { ROUTES } from '../game/route'
import type { FlightState } from '../game/flight-state'
import type { EraId, SinkBoostPresetId } from '../game/types'
import { getVehicle } from '../game/vehicles'
import { createButton, createGlassPanel } from '../ui/components'
import { Theme, textStyle } from '../ui/theme'

export class SetupScene extends PIXI.Container {
  private app: PIXI.Application
  private state: FlightState
  private onConfirm: () => void
  private onBack: () => void
  private errorText: PIXI.Text | null = null

  constructor(
    app: PIXI.Application,
    state: FlightState,
    handlers: { onConfirm: () => void; onBack: () => void },
  ) {
    super()
    this.app = app
    this.state = state
    this.onConfirm = handlers.onConfirm
    this.onBack = handlers.onBack
  }

  build(): void {
    this.removeChildren()
    this.errorText = null
    const W = this.app.screen.width
    const H = this.app.screen.height
    const state = this.state

    const bg = new PIXI.Graphics()
    bg.rect(0, 0, W, H).fill({ color: Theme.bg.deep })
    this.addChild(bg)

    const title = new PIXI.Text({
      text: '設定航程',
      style: textStyle({ size: 24, weight: '700' }),
    })
    title.x = 40
    title.y = 28
    this.addChild(title)

    const sub = new PIXI.Text({
      text: `視覺風格：${state.visualStyle === 'retro' ? '復古' : '現代'}（場中鎖定）`,
      style: textStyle({ size: 13, color: Theme.text.muted }),
    })
    sub.x = 40
    sub.y = 62
    this.addChild(sub)

    this._section('時代主題', 40, 100, listEras().map(era => {
      const locked = era.placeholder
      return {
        id: era.id,
        label: locked ? `${era.label}（尚未開放）` : era.label,
        selected: state.eraId === era.id,
        enabled: !locked,
        onClick: () => {
          if (locked) {
            this._setError(`Era「${era.label}」尚未開放，不會改用其他主題`)
            return
          }
          state.configure({ eraId: era.id as EraId, vehicleId: era.defaultVehicleId })
          this.build()
        },
      }
    }))

    const era = state.era
    this._section('飛行器', 40, 210, era.allowedVehicleIds.map(id => {
      const v = getVehicle(id)
      return {
        id: v.id,
        label: v.name,
        selected: state.vehicleId === v.id,
        enabled: !era.placeholder,
        onClick: () => {
          state.configure({ vehicleId: v.id })
          this.build()
        },
      }
    }))

    this._section('掉高手感', 40, 320, (Object.keys(SINK_BOOST_PRESETS) as SinkBoostPresetId[]).map(id => {
      const p = SINK_BOOST_PRESETS[id]
      return {
        id,
        label: `${p.label}（${p.value}）`,
        selected: state.sinkBoostPreset === id,
        enabled: true,
        onClick: () => {
          state.setSinkBoostPreset(id)
          this.build()
        },
      }
    }))

    this._section('路線', 40, 430, Object.values(ROUTES).map(r => ({
      id: r.id,
      label: r.name,
      selected: state.routeId === r.id,
      enabled: true,
      onClick: () => {
        state.configure({ routeId: r.id })
        this.build()
      },
    })))

    const info = createGlassPanel(Math.min(420, W - 80), 120, { radius: 12 })
    info.x = W - Math.min(460, W - 40)
    info.y = 100
    this.addChild(info)

    const infoText = new PIXI.Text({
      text: [
        era.description,
        `飛行器：${state.vehicle.name}`,
        `掉高：${SINK_BOOST_PRESETS[state.sinkBoostPreset].label} ${state.sinkBoost}`,
        `路線：${state.route.name}`,
      ].join('\n'),
      style: textStyle({ size: 14, color: Theme.text.secondary }),
    })
    infoText.x = info.x + 16
    infoText.y = info.y + 16
    this.addChild(infoText)

    const err = new PIXI.Text({
      text: '',
      style: textStyle({ size: 13, color: Theme.status.danger }),
    })
    err.x = 40
    err.y = H - 120
    this.addChild(err)
    this.errorText = err

    const back = createButton('返回', 140, 44, {
      variant: 'ghost',
      onClick: () => this.onBack(),
    })
    back.root.x = 40
    back.root.y = H - 72
    this.addChild(back.root)

    const go = createButton('起飛', 180, 44, {
      variant: 'primary',
      onClick: () => this.onConfirm(),
    })
    go.root.x = 200
    go.root.y = H - 72
    go.setEnabled(!era.placeholder)
    this.addChild(go.root)
  }

  private _setError(msg: string): void {
    if (this.errorText) this.errorText.text = msg
  }

  private _section(
    title: string,
    x: number,
    y: number,
    items: Array<{
      id: string
      label: string
      selected: boolean
      enabled: boolean
      onClick: () => void
    }>,
  ): void {
    const lab = new PIXI.Text({
      text: title,
      style: textStyle({ size: 13, color: Theme.accent.cyan, weight: '700' }),
    })
    lab.x = x
    lab.y = y
    this.addChild(lab)

    items.forEach((item, i) => {
      const btn = createButton(item.label, 210, 40, {
        variant: item.selected ? 'primary' : 'secondary',
        onClick: item.onClick,
      })
      btn.root.x = x + i * 222
      btn.root.y = y + 28
      btn.setEnabled(item.enabled)
      btn.setSelected(item.selected)
      this.addChild(btn.root)
    })
  }

  update(_dt: number): void {}
  resize(): void { this.build() }
}
