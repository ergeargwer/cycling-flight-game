/**
 * 核心公式與 registry 檢查。不依賴 Pixi / Electron。
 * 執行：npm test
 */
import {
  altitudeBand,
  applyAltitudeStep,
  DEFAULT_ALTITUDE_CONFIG,
  equilibriumAltitude,
  resolveSinkBoostPreset,
  sinkBoostValue,
} from '../src/renderer/game/altitude'
import { assertEraPlayable, getEra, listEras } from '../src/renderer/game/eras'
import { FlightState } from '../src/renderer/game/flight-state'
import { getRoute } from '../src/renderer/game/route'
import { resolveThreat, threatPhaseForBand } from '../src/renderer/game/threats'
import { getVehicle } from '../src/renderer/game/vehicles'
import { resolveVisualStyle } from '../src/renderer/game/visual-style'

let failed = 0

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    failed++
    console.error('FAIL', msg)
  } else {
    console.log('OK  ', msg)
  }
}

function throws(fn: () => void, hint: string): void {
  try {
    fn()
    failed++
    console.error('FAIL', hint, '（應丟錯卻沒丟）')
  } catch (e) {
    console.log('OK  ', hint, '→', (e as Error).message)
  }
}

const cfg = DEFAULT_ALTITUDE_CONFIG
assert(equilibriumAltitude(0.55, cfg) === 0, '0.55x → 高度 0')
assert(equilibriumAltitude(1, cfg) === 40, '1.0x → 高度 40')
assert(equilibriumAltitude(1.45, cfg) === 80, '1.45x → 高度 80')
assert(altitudeBand(40, cfg) === 'safe', '40 → safe')
assert(altitudeBand(25, cfg) === 'caution', '25 → caution')
assert(altitudeBand(10, cfg) === 'danger', '10 → danger')
assert(sinkBoostValue('normal') === 1.35, 'normal sinkBoost = 1.35')
assert(sinkBoostValue('steep') === 1.6, 'steep sinkBoost = 1.6')

const fromCruise = applyAltitudeStep(40, 0.7, { ...cfg, sinkBoost: 1.35 })
const steepDrop = applyAltitudeStep(40, 0.7, { ...cfg, sinkBoost: 1.6 })
assert(steepDrop < fromCruise, 'steep 掉高比 normal 快')

throws(() => resolveSinkBoostPreset('fast'), '未知 sink 預設檔報錯')
throws(() => resolveVisualStyle('neon'), '未知視覺風格報錯')
throws(() => getEra('modern'), 'Era 不可寫成 modern（與 VisualStyle 撞名）')
throws(() => getVehicle('nope'), '未知飛行器報錯')
throws(() => getRoute('nope'), '未知路線報錯')

const flugtag = getEra('era-flugtag')
assert(flugtag.placeholder === false, 'flugtag 可遊玩')
assert(resolveThreat(flugtag, 'land')?.id === 'dog', 'flugtag land → dog')
assert(resolveThreat(flugtag, 'sea')?.id === 'shark', 'flugtag sea → shark')
assert(threatPhaseForBand('caution') === 'omen', 'caution → omen')
assert(threatPhaseForBand('danger') === 'attack', 'danger → attack')

const wright = getEra('era-wright')
const modernEra = getEra('era-modern')
assert(wright.placeholder === true, 'wright 為占位')
assert(modernEra.placeholder === true, 'era-modern 為占位')
throws(() => assertEraPlayable(wright), '占位 Era 開場必須報錯')
throws(() => assertEraPlayable(modernEra), 'era-modern 開場必須報錯')

assert(listEras().length === 3, '三個 Era 皆已登錄')
assert(getVehicle('banana-glider').suggestedEraId === 'era-flugtag', '香蕉滑翔翼')
assert(getVehicle('cardboard-biplane').id === 'cardboard-biplane', '紙箱雙翼')

const coastal = getRoute('coastal-loop')
assert(coastal.segments.length === 4, '正式路線 4 段')
assert(coastal.segments.every(s => s.durationSec === 300), '每段 5 分鐘')
assert(getRoute('debug-loop').segments.every(s => s.durationSec === 30), '除錯每段 30 秒')

const st = new FlightState()
st.configure({
  eraId: 'era-flugtag',
  vehicleId: 'banana-glider',
  routeId: 'debug-loop',
  sinkBoostPreset: 'steep',
})
st.simMode = true
st.start()
assert(st.altitude === 40, '開場高度 40')
assert(st.sinkBoost === 1.6, 'session 陡降覆寫 Era 預設')
assert(st.simMode === true, '未連線維持模擬旗標')
assert(st.terrain === 'land', '首段陸地')

st.configure({ eraId: 'era-wright' })
throws(() => st.start(), '以占位 Era start() 必須報錯')

if (failed > 0) {
  console.error(`\n${failed} 項失敗`)
  process.exit(1)
}
console.log('\n全部通過')
