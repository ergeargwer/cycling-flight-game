# 高度收斂公式與三級區間

**狀態：** v1.0（2026-08-21 確認）  
**日期：** 2026-08-21  
**對應 Prompt：** 執行建議第 2 項  
**對照實作：** `cycling-chase-game/src/renderer/game/game-state.ts`（距離收斂）

高度是原專案距離的垂直翻轉：高＝安全，低＝危險。達標趨近平衡點、不足掉得比較快、過剩爬得比較慢。數值寫在 Era 的 `AltitudeConfig`，原型三 Era 先共用同一組。

---

## 1. 預設常數

| 常數 | 值 | 對應追逐模式 |
|------|----|----------------|
| `minAlt` | 0 | `MIN_DIST = 0` |
| `maxAlt` | 80 | `MAX_DIST = 80` |
| `cruiseAlt` | 40 | `EQUILIBRIUM_AT_TARGET = 40` |
| `dangerCeiling` | 10 | `DANGER_THRESHOLD = 10` |
| `cautionCeiling` | 25 | `NERVOUS_THRESHOLD = 25` |
| `approachRate` | 0.10／秒 | 同 |
| `sinkBoost` | session 設定，非常數 | `normal` = 1.35（對應 `UNDER_BOOST`）、`steep` = 1.6 |
| `climbDamp` | 0.85 | `OVER_DAMP`（爬升需持續出力） |
| `ratioFloor` / `ratioCeil` | 0.55 / 1.45 | 同 |
| 功率比平滑 | `smoothRatio += (raw - smooth) * 0.35` | 同 |

開場高度 = `cruiseAlt`（40）。全程夾在 `[minAlt, maxAlt]`。本階段不做墜機／失敗判定；貼地只觸發威脅視覺。

`sinkBoost` 做成兩檔預設，方便同場比較手感，禁止在收斂公式裡寫死數字：

| 預設檔 id | 標籤 | 值 |
|-----------|------|----|
| `normal` | 標準 | 1.35 |
| `steep` | 陡降 | 1.6 |

Session 的 `sinkBoostPreset` 覆寫 Era `AltitudeConfig.sinkBoost`。設定畫面可選；飛行中按 `1` / `2` 切檔。URL：`?sink=normal` 或 `?sink=steep`。未知值必須丟錯。

---

## 2. 三級高度帶

| 帶 | 條件 | 威脅相位 | 畫面 |
|----|------|----------|------|
| `safe` 安全飛行 | `h > cautionCeiling`（`h > 25`） | `idle` | 巡航，無威脅 |
| `caution` 低空警戒 | `dangerCeiling < h ≤ cautionCeiling`（`10 < h ≤ 25`） | `omen` | 陰影／水面波紋／低吼 |
| `danger` 危險貼地／貼海 | `h ≤ dangerCeiling`（`h ≤ 10`） | `attack` | 攻擊動畫 + 震動（`shakeMul`） |

```ts
export function altitudeBand(h: number, c: AltitudeConfig): AltitudeBand {
  if (h <= c.dangerCeiling) return 'danger'
  if (h <= c.cautionCeiling) return 'caution'
  return 'safe'
}
```

路段切換（land ↔ sea）時威脅主體更換，相位仍只看高度帶，不另外做過渡狀態機。

---

## 3. 平衡高度（功率比 → 應有高度）

```
ratio  0.55× ────── 1.0× ────── 1.45×
alt       0  ──────  40  ──────   80
```

剛好達標（`ratio = 1`）停在巡航高度 40，不是繼續爬到頂。這與原專案「達標停在 40 m」同一手感。

```ts
export function equilibriumAltitude(ratio: number, c: AltitudeConfig): number {
  const r = Math.max(0.2, Math.min(1.6, ratio))
  if (r <= c.ratioFloor) return c.minAlt
  if (r >= c.ratioCeil)  return c.maxAlt
  if (r <= 1) {
    const t = (r - c.ratioFloor) / (1 - c.ratioFloor)
    return c.minAlt + t * (c.cruiseAlt - c.minAlt)
  }
  const t = (r - 1) / (c.ratioCeil - 1)
  return c.cruiseAlt + t * (c.maxAlt - c.cruiseAlt)
}
```

`targetPower` 以 `Math.max(1, targetPower)` 當分母，避免除零。`currentPower` 未連線且非模擬時不可填假值，應停表並報「未連線」。

---

## 4. 每秒收斂

每秒 tick 一次（對齊原專案）：

```ts
const rawRatio = currentPower / Math.max(1, targetPower)
smoothRatio += (rawRatio - smoothRatio) * 0.35

const eq = equilibriumAltitude(smoothRatio, cfg)
const diff = eq - altitude
let rate = cfg.approachRate
if (diff < 0) rate *= cfg.sinkBoost   // 功率不足：掉得快
if (diff > 0) rate *= cfg.climbDamp   // 功率過剩：爬得慢
altitude = clamp(altitude + diff * rate, cfg.minAlt, cfg.maxAlt)
```

手感摘要：

- 持續低於目標：約數秒內從巡航掉進警戒，再進危險
- 拉回目標：爬升比下墜慢，必須維持功率，不能「衝一下就安全」
- 一秒級功率抖動被 `smoothRatio` 削弱，高度不會每幀狂跳

畫面 Y：飛行器在安全帶偏上、危險帶貼近地面／海面線。可用

```
t = (altitude - minAlt) / (maxAlt - minAlt)
y = groundY - t * (groundY - skyY)
```

飛行器俯仰：`pitch = -pitchMaxDeg * (1 - t)`（低空機頭下俯）。具體像素待場景實作時再定，不寫死在狀態機。

---

## 5. 模擬模式

未連線 BLE 時走模擬，**HUD 必須顯示「模擬」**，不可靜默餵假功率。

建議波形（可調，對齊原專案精神）：大多貼近目標，偶爾掉下去／衝一下，才能看到高度帶切換與威脅相位。

```ts
const drift = Math.sin(t * 0.35) * 0.12 + Math.sin(t * 0.11) * 0.06
const noise = (Math.random() - 0.5) * 0.08
const simRatio = Math.max(0.55, Math.min(1.35, 1 + drift + noise))
currentPower = Math.max(0, Math.round(targetWatts * simRatio))
```

`simMode === true` 時功率來源標為模擬；連上 FTMS 後必須把 `simMode` 設為 false，並更新連線文案。

---

## 6. 原型路線

時間驅動。`targetWatts` 寫在路段上，不寫在 Era。

### `coastal-loop`（正式原型，約 20 分鐘）

| 段 | id | 名稱 | 地形 | 時長 | 目標功率 |
|----|----|------|------|------|----------|
| 1 | `river-takeoff` | 河岸起飛 | land | 300 s | 110 W |
| 2 | `near-shore` | 近海 | sea | 300 s | 130 W |
| 3 | `cape` | 海岬 | land | 300 s | 150 W |
| 4 | `outer-return` | 外海折返 | sea | 300 s | 110 W |

### `debug-loop`（除錯，約 2 分鐘）

四段地形與上面相同，每段 30 秒，目標功率同正式路線。方便測路段切換與威脅更換。

路段切換時：

- 更新 `targetPower`
- 依新地形重解析威脅
- HUD 提示路段名稱（用當前 Era 的 `landSegment` / `seaSegment` 文案風格）
- 高度不重置，避免切段瞬間「彈回巡航」

全程結束（本階段無結算畫面要求）：可停在最後高度並顯示完成提示，細節確認後再定。
