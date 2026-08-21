import * as PIXI from 'pixi.js'
import { FlightScene } from './game/flight-scene'
import { FlightState } from './game/flight-state'
import { resolveEraId } from './game/eras'
import { resolveRouteId } from './game/route'
import { resolveSinkBoostPreset } from './game/altitude'
import { getVehicle } from './game/vehicles'
import { resolveVisualStyle, type VisualStyle } from './game/visual-style'
import { MenuScene } from './scenes/menu-scene'
import { SetupScene } from './scenes/setup-scene'
import { StyleSelectScene } from './scenes/style-select-scene'
import { BleBridge } from './utils/ble-bridge'

/**
 * 不可使用 top-level await。Vite 拆 Pixi renderer chunk 時，
 * TLA 會與動態 import 形成循環死鎖，生產環境會停在載入畫面。
 *
 * 畫面流：menu → style → setup → flight
 */
function showFatal(err: unknown): void {
  const msg = String((err as Error)?.message || err)
  console.error('[bootstrap]', err)
  let boot = document.getElementById('boot')
  if (!boot) {
    boot = document.createElement('div')
    boot.id = 'boot'
    document.body.appendChild(boot)
  }
  boot.classList.remove('hide')
  boot.style.opacity = '1'
  boot.style.pointerEvents = 'auto'
  boot.innerHTML = `
    <div class="brand">SMART CYCLING</div>
    <div class="title">載入失敗</div>
    <div class="sub" style="letter-spacing:0.1em;max-width:80%;text-align:center;color:#f87171;margin-bottom:16px">
      ${msg}
    </div>
    <button type="button" style="padding:10px 20px;border:0;border-radius:8px;background:#22d3ee;color:#071018;font-weight:700;cursor:pointer"
      onclick="location.href=location.pathname">回主選單</button>
  `
}

async function bootstrap() {
  const bootParams = new URLSearchParams(location.search)
  const state = new FlightState()
  if (bootParams.get('style')) state.setVisualStyle(bootParams.get('style')!)
  if (bootParams.get('era')) state.configure({ eraId: resolveEraId(bootParams.get('era')) })
  if (bootParams.get('vehicle')) {
    getVehicle(bootParams.get('vehicle')!)
    state.configure({ vehicleId: bootParams.get('vehicle')! })
  }
  if (bootParams.get('route')) state.configure({ routeId: resolveRouteId(bootParams.get('route')) })
  if (bootParams.get('sink')) state.setSinkBoostPreset(resolveSinkBoostPreset(bootParams.get('sink')))

  const app = new PIXI.Application()
  await app.init({
    resizeTo: window,
    backgroundColor: 0x071018,
    antialias: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
  })
  document.body.appendChild(app.canvas)

  type Screen = 'menu' | 'style' | 'setup' | 'flight'
  let screen: Screen = 'menu'
  let bleConnected = false
  let bleName = ''

  const menuScene = new MenuScene(app, {
    onStart: () => showStyleSelect(),
    onBleScan: async () => {
      try {
        menuScene.setBleStatus(false, '掃描中')
        const res = await BleBridge.scan()
        if (res?.ok) {
          bleConnected = true
          bleName = res.name || '騎行台'
          state.simMode = false
          menuScene.setBleStatus(true, bleName)
          flightScene.setBleStatus(true, bleName)
        } else {
          const err = res?.error || '掃描失敗'
          console.error('[BLE]', err)
          menuScene.setBleStatus(false, '')
        }
      } catch (e) {
        console.error('[BLE]', e)
        menuScene.setBleStatus(false, '')
      }
    },
  })

  const styleScene = new StyleSelectScene(app, {
    onConfirm: (style: VisualStyle) => {
      state.setVisualStyle(style)
      document.body.dataset.visualStyle = style
      showSetup()
    },
    onBack: () => showMenu(),
  })

  const setupScene = new SetupScene(app, state, {
    onConfirm: () => startFlight(),
    onBack: () => showStyleSelect(),
  })

  const flightScene = new FlightScene(app, state, {
    onQuit: () => {
      state.isRunning = false
      state.isPaused = false
      state.isFinished = false
      document.body.removeAttribute('data-visual-style')
      showMenu()
    },
  })

  function clearStage() {
    app.stage.removeChildren()
  }

  function showMenu() {
    screen = 'menu'
    clearStage()
    menuScene.build()
    if (bleConnected) menuScene.setBleStatus(true, bleName)
    app.stage.addChild(menuScene)
  }

  function showStyleSelect() {
    screen = 'style'
    clearStage()
    styleScene.setStyle(state.visualStyle)
    styleScene.build()
    app.stage.addChild(styleScene)
  }

  function showSetup() {
    screen = 'setup'
    clearStage()
    setupScene.build()
    app.stage.addChild(setupScene)
  }

  async function startFlight() {
    clearStage()
    try {
      state.start()
    } catch (e) {
      showFatal(e)
      return
    }
    try {
      await flightScene.load()
    } catch (e) {
      showFatal(e)
      return
    }
    if (bleConnected) {
      state.simMode = false
      flightScene.setBleStatus(true, bleName)
      BleBridge.setPower(state.targetPower).catch(err => {
        console.error('[BLE] 設定目標功率失敗', err)
      })
    } else {
      state.simMode = true
      flightScene.setBleStatus(false, '')
    }
    document.body.dataset.visualStyle = state.visualStyle
    app.stage.addChild(flightScene)
    screen = 'flight'
  }

  BleBridge.onData(data => {
    if (!state.simMode) {
      state.currentPower = data.power
      state.currentCadence = data.cadence
      state.currentHr = data.hr
    }
  })
  BleBridge.onConnect(name => {
    bleConnected = true
    bleName = name
    state.simMode = false
    menuScene.setBleStatus(true, name)
    flightScene.setBleStatus(true, name)
  })
  BleBridge.onDisconnect(msg => {
    console.warn('[BLE] 斷線', msg)
    bleConnected = false
    bleName = ''
    state.simMode = true
    menuScene.setBleStatus(false, '')
    flightScene.setBleStatus(false, '')
  })

  setInterval(() => {
    if (screen !== 'flight') return
    state.tick(watts => {
      if (!state.simMode) {
        BleBridge.setPower(watts).catch(err => {
          console.error('[BLE] 路段切換設定功率失敗', err)
        })
      }
    })
  }, 1000)

  app.ticker.add(ticker => {
    const dt = ticker.deltaMS / 1000
    if (screen === 'menu') menuScene.update(dt)
    if (screen === 'style') styleScene.update(dt)
    if (screen === 'setup') setupScene.update(dt)
    if (screen === 'flight') flightScene.update(dt)
  })

  let resizeTimer: ReturnType<typeof setTimeout> | null = null
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      if (screen === 'menu') menuScene.resize()
      if (screen === 'style') styleScene.resize()
      if (screen === 'setup') setupScene.resize()
      if (screen === 'flight') flightScene.resize()
    }, 150)
  })

  window.addEventListener('keydown', (e) => {
    if (screen !== 'flight') return
    if (e.code === 'Space' || e.code === 'KeyP') {
      e.preventDefault()
      if (state.isRunning && !state.isFinished) {
        state.isPaused = !state.isPaused
      }
    }
    if (e.code === 'Digit1') state.setSinkBoostPreset('normal')
    if (e.code === 'Digit2') state.setSinkBoostPreset('steep')
    if (e.code === 'Escape') {
      if (state.isPaused || state.isFinished) {
        state.isRunning = false
        state.isPaused = false
        document.body.removeAttribute('data-visual-style')
        showMenu()
      } else if (state.isRunning) {
        state.isPaused = true
      }
    }
  })

  const bootScreen = bootParams.get('screen')
  if (bootScreen === 'style') {
    showStyleSelect()
  } else if (bootScreen === 'setup') {
    showSetup()
  } else if (bootScreen === 'flight') {
    await startFlight()
  } else {
    showMenu()
  }
  document.body.dataset.appReady = '1'

  ;(window as unknown as { __flightNav: unknown }).__flightNav = {
    showMenu,
    showStyleSelect,
    showSetup,
    startFlight,
    state,
  }
}

bootstrap().catch(showFatal)
