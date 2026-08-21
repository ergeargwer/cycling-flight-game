// 依 Era + visualStyle 載入 sheet；缺檔時記錄警告並退回 Graphics，不換成其他 Era。

import * as PIXI from 'pixi.js'
import { altitudeToY, bandLabel, SINK_BOOST_PRESETS } from './altitude'
import type { FlightState } from './flight-state'
import type { FrameRect, SpriteSheetRef, TerrainType, VisualStyle } from './types'
import { Theme, ratioColor, textStyle } from '../ui/theme'

function sheetFrames(sheet: PIXI.Texture, frames: FrameRect[]): PIXI.Texture[] {
  return frames.map(f => new PIXI.Texture({
    source: sheet.source,
    frame: new PIXI.Rectangle(f.x, f.y, f.w, f.h),
  }))
}

/** 僅播放速度。不改變高度／路段／威脅觸發。 */
function spriteFps(id: string, kind: 'cruise' | 'dive' | 'omen' | 'attack'): number {
  if (id === 'cardboard-biplane') return 12
  if (id === 'dog' && kind === 'omen') return 10
  return 8
}

export class FlightScene extends PIXI.Container {
  private app: PIXI.Application
  private state: FlightState
  private onQuit: () => void
  private world = new PIXI.Container()
  private bgLayer = new PIXI.Container()
  private hud = new PIXI.Container()
  private skyTile: PIXI.TilingSprite | null = null
  private farTile: PIXI.TilingSprite | null = null
  private midTile: PIXI.TilingSprite | null = null
  private groundTile: PIXI.TilingSprite | null = null
  private vehicleSprite: PIXI.AnimatedSprite | null = null
  private vehicleDiveSprite: PIXI.AnimatedSprite | null = null
  private omenSprite: PIXI.AnimatedSprite | null = null
  private attackSprite: PIXI.AnimatedSprite | null = null
  private vehicleGfx = new PIXI.Graphics()
  private threatGfx = new PIXI.Graphics()
  private groundGfx = new PIXI.Graphics()
  private skyGfx = new PIXI.Graphics()
  private midGfx = new PIXI.Graphics()
  private simBg = new PIXI.Graphics()
  private simBanner!: PIXI.Text
  private hudText!: PIXI.Text
  private threatText!: PIXI.Text
  private shakeTime = 0
  private scroll = 0
  private bleOk = false
  private bleName = ''
  private elapsed = 0
  private assetsOk = false
  private lastTerrain: TerrainType | null = null

  constructor(
    app: PIXI.Application,
    state: FlightState,
    handlers: { onQuit: () => void },
  ) {
    super()
    this.app = app
    this.state = state
    this.onQuit = handlers.onQuit
  }

  async load(): Promise<void> {
    this.removeChildren()
    this.world.removeChildren()
    this.hud.removeChildren()
    this.shakeTime = 0
    this.scroll = 0
    this.elapsed = 0
    this.skyTile = this.farTile = this.midTile = this.groundTile = null
    this.vehicleSprite = this.vehicleDiveSprite = this.omenSprite = this.attackSprite = null
    this.lastTerrain = this.state.terrain

    await this._ensureAssets()

    this.bgLayer.removeChildren()
    this.world.addChild(this.bgLayer)
    this.bgLayer.addChild(this.skyGfx, this.midGfx, this.groundGfx)
    this._attachTiles()
    this.world.addChild(this.threatGfx)
    if (this.omenSprite) this.world.addChild(this.omenSprite)
    if (this.attackSprite) this.world.addChild(this.attackSprite)
    this.world.addChild(this.vehicleGfx)
    if (this.vehicleSprite) this.world.addChild(this.vehicleSprite)
    if (this.vehicleDiveSprite) this.world.addChild(this.vehicleDiveSprite)
    this.addChild(this.world, this.hud)
    this._buildHud()
    this._drawWorld()
    document.body.dataset.flightReady = '1'
  }

  setBleStatus(ok: boolean, name: string): void {
    this.bleOk = ok
    this.bleName = name
    this._refreshHud()
  }

  update(dt: number): void {
    const s = this.state
    this.elapsed += dt
    this.scroll += dt * 80
    if (this.lastTerrain !== s.terrain) {
      this.lastTerrain = s.terrain
      void this._reloadTerrain()
    }
    if (s.threatPhase === 'attack') {
      this.shakeTime += dt
      const amp = 4 * (s.threat?.shakeMul ?? 1)
      this.world.x = Math.sin(this.shakeTime * 40) * amp
      this.world.y = Math.cos(this.shakeTime * 33) * amp * 0.6
    } else {
      this.world.x = 0
      this.world.y = 0
    }
    this._drawWorld()
    this._refreshHud()
  }

  resize(): void {
    this._drawWorld()
    this._buildHud()
  }

  private async _ensureAssets(): Promise<void> {
    const s = this.state
    const style = s.visualStyle
    const urls: string[] = []
    urls.push(s.vehicle.assets.cruise[style].src)
    urls.push(s.vehicle.assets.dive[style].src)
    const th = s.threat
    if (th) {
      urls.push(th.omen[style].src)
      urls.push(th.attack[style].src)
    }
    urls.push(...this._bgUrls(style, s.terrain))
    const unique = [...new Set(urls)]
    const loaded: string[] = []
    const results = await Promise.allSettled(
      unique.map(url =>
        Promise.race([
          PIXI.Assets.load(url),
          new Promise((_, rej) => setTimeout(() => rej(new Error(`逾時 ${url}`)), 8000)),
        ]),
      ),
    )
    for (let i = 0; i < results.length; i++) {
      const r = results[i]
      if (r.status === 'fulfilled') loaded.push(unique[i])
      else console.warn(`[flight-scene] 素材載入失敗，改用 Graphics：${unique[i]}`, r.reason)
    }
    this.assetsOk = loaded.length > 0

    const makeAnim = (
      ref: SpriteSheetRef,
      id: string,
      kind: 'cruise' | 'dive' | 'omen' | 'attack',
    ): PIXI.AnimatedSprite | null => {
      const tex = PIXI.Assets.get(ref.src) as PIXI.Texture | undefined
      if (!tex || ref.frames.length === 0) return null
      const spr = new PIXI.AnimatedSprite(sheetFrames(tex, ref.frames))
      spr.animationSpeed = spriteFps(id, kind) / 60
      spr.loop = true
      spr.anchor.set(0.5, 1)
      spr.play()
      const h = ref.frames[0].h
      spr.scale.set(ref.displayHeight / h)
      if (style === 'retro') {
        const n = Math.max(1, Math.round(spr.scale.y))
        spr.scale.set(n)
      }
      return spr
    }

    this.vehicleSprite = makeAnim(s.vehicle.assets.cruise[style], s.vehicle.id, 'cruise')
    this.vehicleDiveSprite = makeAnim(s.vehicle.assets.dive[style], s.vehicle.id, 'dive')
    if (th) {
      this.omenSprite = makeAnim(th.omen[style], th.id, 'omen')
      this.attackSprite = makeAnim(th.attack[style], th.id, 'attack')
    }
  }

  private _bgUrls(style: VisualStyle, terrain: TerrainType): string[] {
    const eraId = this.state.eraId
    if (style === 'retro') {
      return [
        `assets/${eraId}/retro/tiles/sky.png`,
        `assets/${eraId}/retro/mid/${terrain === 'land' ? 'land' : 'sea'}-strip.png`,
        `assets/${eraId}/retro/tiles/${terrain === 'land' ? 'land-ground' : 'sea-water'}.png`,
      ]
    }
    const bg = this.state.era.background[terrain]
    if (terrain === 'land') {
      const g = bg as { sky: string; far: string; mid: string; ground: string }
      return [g.sky, g.far, g.mid, g.ground]
    }
    const g = bg as { sky: string; far: string; mid: string; water: string }
    return [g.sky, g.far, g.mid, g.water]
  }

  private async _reloadTerrain(): Promise<void> {
    for (const t of [this.skyTile, this.farTile, this.midTile, this.groundTile]) {
      t?.destroy()
    }
    this.skyTile = this.farTile = this.midTile = this.groundTile = null
    this.bgLayer.removeChildren()
    this.bgLayer.addChild(this.skyGfx, this.midGfx, this.groundGfx)
    const style = this.state.visualStyle
    const urls = this._bgUrls(style, this.state.terrain)
    const th = this.state.threat
    if (th) urls.push(th.omen[style].src, th.attack[style].src)
    for (const url of [...new Set(urls)]) {
      try {
        await PIXI.Assets.load(url)
      } catch (e) {
        console.warn(`[flight-scene] 路段素材載入失敗：${url}`, e)
      }
    }
    this._attachTiles()
    this._rebuildThreatSprites()
  }

  private _rebuildThreatSprites(): void {
    this.omenSprite?.destroy()
    this.attackSprite?.destroy()
    this.omenSprite = this.attackSprite = null
    const th = this.state.threat
    const style = this.state.visualStyle
    if (!th) return
    const makeAnim = (
      ref: SpriteSheetRef,
      id: string,
      kind: 'cruise' | 'dive' | 'omen' | 'attack',
    ): PIXI.AnimatedSprite | null => {
      const tex = PIXI.Assets.get(ref.src) as PIXI.Texture | undefined
      if (!tex || ref.frames.length === 0) return null
      const spr = new PIXI.AnimatedSprite(sheetFrames(tex, ref.frames))
      spr.animationSpeed = spriteFps(id, kind) / 60
      spr.loop = true
      spr.anchor.set(0.5, 1)
      spr.play()
      spr.scale.set(ref.displayHeight / ref.frames[0].h)
      if (style === 'retro') spr.scale.set(Math.max(1, Math.round(spr.scale.y)))
      return spr
    }
    this.omenSprite = makeAnim(th.omen[style], th.id, 'omen')
    this.attackSprite = makeAnim(th.attack[style], th.id, 'attack')
    if (this.omenSprite) this.world.addChild(this.omenSprite)
    if (this.attackSprite) this.world.addChild(this.attackSprite)
  }

  private _attachTiles(): void {
    const W = this.app.screen.width
    const H = this.app.screen.height
    const style = this.state.visualStyle
    const urls = this._bgUrls(style, this.state.terrain)
    const mk = (url: string, y: number, h: number): PIXI.TilingSprite | null => {
      const tex = PIXI.Assets.get(url) as PIXI.Texture | undefined
      if (!tex) return null
      const tile = new PIXI.TilingSprite({ texture: tex, width: W, height: h })
      tile.y = y
      this.bgLayer.addChild(tile)
      return tile
    }
    if (style === 'modern') {
      this.skyTile = mk(urls[0], 0, H * 0.55)
      this.farTile = mk(urls[1], H * 0.42, 90)
      this.midTile = mk(urls[2], H * 0.52, 140)
      this.groundTile = mk(urls[3], H * 0.72, H * 0.28)
    } else {
      this.skyTile = mk(urls[0], 0, H * 0.7)
      this.midTile = mk(urls[1], H * 0.55, 80)
      this.groundTile = mk(urls[2], H * 0.72, H * 0.28)
    }
  }

  private _drawWorld(): void {
    const s = this.state
    const W = this.app.screen.width
    const H = this.app.screen.height
    const groundY = H * 0.82
    const skyY = H * 0.22
    const land = s.terrain === 'land'
    const cfg = s.altitudeConfig

    if (this.skyTile) this.skyTile.tilePosition.x = -this.scroll * 0.15
    if (this.farTile) this.farTile.tilePosition.x = -this.scroll * 0.25
    if (this.midTile) this.midTile.tilePosition.x = -this.scroll * 0.45
    if (this.groundTile) this.groundTile.tilePosition.x = -this.scroll * 0.9

    this.skyGfx.clear()
    if (!this.skyTile) {
      this.skyGfx.rect(0, 0, W, H).fill({ color: land ? Theme.scene.landSky : Theme.scene.seaSky })
    }

    this.midGfx.clear()
    if (!this.midTile) {
      const farY = H * 0.68
      const shift = (this.scroll * 0.25) % 160
      for (let i = -1; i < W / 160 + 2; i++) {
        const x = i * 160 - shift
        if (land) {
          this.midGfx.roundRect(x + 28, farY - 36, 48, 44, 3).fill({ color: Theme.scene.carnival, alpha: 0.55 })
        } else {
          this.midGfx.ellipse(x + 80, farY + 8, 50, 10).fill({ color: 0xffffff, alpha: 0.18 })
        }
      }
    }

    this.groundGfx.clear()
    if (!this.groundTile) {
      this.groundGfx.rect(0, groundY, W, H - groundY).fill({
        color: land ? Theme.scene.landGround : Theme.scene.seaWater,
      })
    }

    const veh = s.vehicle
    const t = (s.altitude - cfg.minAlt) / (cfg.maxAlt - cfg.minAlt)
    const y = altitudeToY(s.altitude, cfg, groundY - 8, skyY)
    const bob = Math.sin((this.elapsed / Math.max(0.2, veh.bobPeriodSec)) * Math.PI * 2) * veh.bobAmplitude
    const pitch = -veh.pitchMaxDeg * (1 - t) * (Math.PI / 180)
    const vx = W * 0.62
    const vy = y + bob
    const diving = s.band !== 'safe'

    this.vehicleGfx.clear()
    const cruise = this.vehicleSprite
    const diveSp = this.vehicleDiveSprite
    if (cruise || diveSp) {
      if (cruise) {
        cruise.visible = !diving || !diveSp
        cruise.position.set(vx, vy)
        cruise.rotation = pitch
      }
      if (diveSp) {
        diveSp.visible = diving
        diveSp.position.set(vx, vy)
        diveSp.rotation = pitch
      }
    } else {
      this.vehicleGfx.rotation = pitch
      this.vehicleGfx.position.set(vx, vy)
      const bodyColor = veh.id === 'cardboard-biplane' ? 0xc4a574 : 0xf5c518
      this.vehicleGfx.roundRect(-70, -22, 140, 36, 10).fill({ color: bodyColor })
      this.vehicleGfx.ellipse(20, -28, 48, 10).fill({ color: 0xf8fafc, alpha: 0.9 })
    }

    const th = s.threat
    const phase = s.threatPhase
    const tx = W * 0.38
    if (this.omenSprite) this.omenSprite.visible = !!(th && phase === 'omen')
    if (this.attackSprite) this.attackSprite.visible = !!(th && phase === 'attack')
    if (this.omenSprite && this.omenSprite.visible) this.omenSprite.position.set(tx, groundY)
    if (this.attackSprite && this.attackSprite.visible) {
      this.attackSprite.position.set(tx, groundY - 10 - Math.sin(this.elapsed * 8) * 8)
    }

    this.threatGfx.clear()
    if (th && phase !== 'idle' && !this.omenSprite && !this.attackSprite) {
      if (phase === 'omen') {
        this.threatGfx.ellipse(tx, groundY - 4, 50, 10).fill({ color: 0x000000, alpha: 0.35 })
      } else if (land) {
        this.threatGfx.roundRect(tx - 28, groundY - 50, 56, 40, 12).fill({ color: 0xd97706 })
      } else {
        this.threatGfx.ellipse(tx, groundY - 40, 70, 28).fill({ color: 0x1d4ed8 })
      }
    }
  }

  private _buildHud(): void {
    this.hud.removeChildren()
    const W = this.app.screen.width

    this.simBg = new PIXI.Graphics()
    this.hud.addChild(this.simBg)
    this.simBanner = new PIXI.Text({
      text: '',
      style: textStyle({ size: 16, color: 0x111827, weight: '700', align: 'center' }),
    })
    this.simBanner.anchor.set(0.5, 0)
    this.simBanner.x = W / 2
    this.simBanner.y = 12
    this.hud.addChild(this.simBanner)

    this.hudText = new PIXI.Text({
      text: '',
      style: textStyle({ size: 14, color: Theme.text.primary, mono: true }),
    })
    this.hudText.x = 20
    this.hudText.y = 44
    this.hud.addChild(this.hudText)

    this.threatText = new PIXI.Text({
      text: '',
      style: textStyle({ size: 18, color: Theme.accent.gold, weight: '700', align: 'center' }),
    })
    this.threatText.anchor.set(0.5, 0)
    this.threatText.x = W / 2
    this.threatText.y = 42
    this.hud.addChild(this.threatText)

    const quit = new PIXI.Text({
      text: 'Esc 離開  ·  空白暫停  ·  1 標準掉高  ·  2 陡降',
      style: textStyle({ size: 12, color: Theme.text.muted }),
    })
    quit.x = 20
    quit.y = this.app.screen.height - 28
    this.hud.addChild(quit)

    this._refreshHud()
  }

  private _refreshHud(): void {
    const s = this.state
    const copy = s.era.copy
    const sim = s.simMode
    this.simBanner.text = sim
      ? copy.simModeBanner
      : (this.bleOk ? `${copy.bleConnected}  ${this.bleName}` : copy.bleDisconnected)
    this.simBanner.style.fill = sim ? 0x111827 : 0xf8fafc
    const bannerW = Math.max(280, this.simBanner.width + 32)
    this.simBg.clear()
    this.simBg.roundRect(-bannerW / 2, 0, bannerW, 28, 8)
      .fill({ color: sim ? Theme.accent.gold : (this.bleOk ? 0x14532d : 0x7f1d1d) })
    this.simBg.x = this.app.screen.width / 2
    this.simBg.y = 8

    const pct = Math.round(s.powerRatio * 100)
    this.hudText.style.fill = ratioColor(pct)
    this.hudText.text = [
      `${s.era.label}  ·  ${s.vehicle.name}`,
      `路段 ${s.segIdx + 1}/${s.route.segments.length}  ${s.segment.name}（${s.terrain === 'land' ? copy.landSegment : copy.seaSegment}）`,
      `時間 ${s.formatTime(s.totalElapsedSec)}  段內 ${s.formatTime(s.segElapsedSec)}`,
      `功率 ${s.currentPower} W / 目標 ${s.targetPower} W  （${pct}%）`,
      `高度 ${s.altitude.toFixed(1)}  ${bandLabel(s.band)}  掉高 ${SINK_BOOST_PRESETS[s.sinkBoostPreset].label} ${s.sinkBoost}`,
    ].join('\n')

    const threatLine = s.threatCopy()
    this.threatText.text = s.isPaused
      ? '暫停'
      : s.isFinished
        ? '航段完成'
        : threatLine || s.bandCopy()
    this.threatText.style.fill = s.band === 'danger'
      ? Theme.status.danger
      : s.band === 'caution'
        ? Theme.accent.gold
        : Theme.text.secondary
  }
}
