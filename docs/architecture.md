# Era 與飛行器資料結構草案

**狀態：** v1.0（2026-08-21 確認）  
**日期：** 2026-08-21  
**對應 Prompt：** 執行建議第 1 項

核心原則：**Era、飛行器、路線三層分離**。新增 Era 只加資料與素材，不改高度公式、路段切換、威脅觸發。

`VisualStyle`（`modern | retro`）與 Era 正交。Era 的現代空力主題一律用 id `era-modern`，避免和視覺風格撞名。

---

## 1. 識別與列舉

```ts
/** 視覺風格：進場前選擇，場中不熱切換 */
export type VisualStyle = 'modern' | 'retro'

/** Era 識別。字串值一律 era- 前綴，避免與 VisualStyle.modern 混淆 */
export type EraId = 'era-wright' | 'era-flugtag' | 'era-modern'

export type TerrainType = 'land' | 'sea'
export type AltitudeBand = 'safe' | 'caution' | 'danger'
export type ThreatPhase = 'idle' | 'omen' | 'attack'

/** 掉高手感兩檔。實際數值在 altitude.ts，禁止在公式裡寫死。 */
export type SinkBoostPresetId = 'normal' | 'steep'
```

---

## 2. 素材參照

```ts
export interface FrameRect {
  x: number
  y: number
  w: number
  h: number
}

export interface SpriteSheetRef {
  src: string
  alias: string
  frames: FrameRect[]
  /** 畫面顯示高度（px） */
  displayHeight: number
}

/** 同一素材在兩套視覺風格各有一份路徑 */
export interface StyledSheets {
  modern: SpriteSheetRef
  retro: SpriteSheetRef
}
```

載入時依 `session.visualStyle` 取 `StyledSheets[style]`。缺檔必須明確報錯，不可靜默改走另一套風格或占位圖。

---

## 3. 飛行器（與 Era 分離）

```ts
/** 巡航／俯衝可共用同一張 sheet、不同幀列（對齊 asset-spec 6×2） */
export interface VehicleAssets {
  cruise: StyledSheets
  dive: StyledSheets
}

export interface VehicleDef {
  id: string
  name: string
  description: string
  /** 建議 Era，不強制綁死 */
  suggestedEraId: EraId
  assets: VehicleAssets
  /** 高度變化時的俯仰上限（度） */
  pitchMaxDeg: number
  /** 巡航飄動幅度（px）／週期（秒） */
  bobAmplitude: number
  bobPeriodSec: number
}
```

原型兩台（皆建議 `era-flugtag`）：

| id | 名稱 | 造型方向 |
|----|------|----------|
| `banana-glider` | 香蕉滑翔翼 | 過飽和黃、膠帶、飲料箱起落架 |
| `cardboard-biplane` | 紙箱雙翼 | 瓦楞紙、束帶、手繪星星 |

飛行器資料放 `src/renderer/game/vehicles/`，不內嵌在 Era 檔裡。

---

## 4. 威脅（Era + 地形）

```ts
export interface ThreatDef {
  id: string
  name: string
  terrain: TerrainType
  omen: StyledSheets
  attack: StyledSheets
  shakeMul: number
  copyOmen: string
  copyAttack: string
}
```

`threats.ts` 只做：

```ts
resolveThreat(era: EraDef, terrain: TerrainType): ThreatDef | null
```

找不到時：該地形無威脅則回傳 `null` 並在 log 記錄；資料損壞（例如 flugtag + land 缺少 dog）必須報錯，不可默默換成別的 Era 的威脅。

原型：

| Era | land | sea |
|-----|------|-----|
| `era-flugtag` | `dog` 追咬起落架 | `shark` 躍出咬機腹 |
| `era-wright` | 占位（家畜／農場動物） | 占位（可為空陣列） |
| `era-modern` | 占位（無人機／鳥群） | 占位（海洋生物／風暴徵兆） |

相位由高度帶驅動，見 [altitude.md](./altitude.md)：`safe → idle`、`caution → omen`、`danger → attack`。

---

## 5. Era

```ts
export interface AltitudeConfig {
  minAlt: number
  maxAlt: number
  cruiseAlt: number
  dangerCeiling: number
  cautionCeiling: number
  approachRate: number
  sinkBoost: number
  climbDamp: number
  ratioFloor: number
  ratioCeil: number
}

export interface EraCopy {
  menuTitle: string
  menuSubtitle: string
  altitudeSafe: string
  altitudeCaution: string
  altitudeDanger: string
  landSegment: string
  seaSegment: string
  simModeBanner: string
  bleConnected: string
  bleDisconnected: string
}

export interface EraBackground {
  land: { sky: string; far: string; mid: string; ground: string }
  sea:  { sky: string; far: string; mid: string; water: string }
}

export interface EraDef {
  id: EraId
  label: string
  description: string
  defaultVehicleId: string
  allowedVehicleIds: string[]
  altitude: AltitudeConfig
  threats: ThreatDef[]
  background: EraBackground
  copy: EraCopy
  audio?: { music?: string; cautionSfx?: string; dangerSfx?: string }
  /**
   * true = 僅資料占位，美術未齊。
   * 選單必須標示尚未開放；載入時不可靜默回退成其他 Era。
   */
  placeholder: boolean
}
```

文案風格（寫進各 Era 的 `copy`，不寫死在 HUD）：

- `era-wright`：樸素復古
- `era-flugtag`：誇張趣味
- `era-modern`：簡潔科技

背景路徑字串為相對 `assets/<eraId>/<visualStyle>/bg/` 的檔名；實際解析在 visual-style／loader 層，Era 資料本身不 `switch (visualStyle)` 畫場景。

---

## 6. 路線（與 Era 分離）

```ts
export interface RouteSegment {
  id: string
  name: string
  terrain: TerrainType
  durationSec: number
  targetWatts: number
}

export interface FlightRoute {
  id: string
  name: string
  segments: RouteSegment[]
}

export interface SessionConfig {
  eraId: EraId
  vehicleId: string
  visualStyle: VisualStyle
  routeId: string
  sinkBoostPreset: SinkBoostPresetId
}
```

同一條路線可套不同 Era 的美術與威脅。路段切換為時間驅動（`segElapsedSec >= durationSec`），對齊原專案訓練計畫分段。

原型路線見 [altitude.md](./altitude.md#原型路線)。

---

## 7. 登錄與擴充驗收

建議 registry（名稱可調）：

```ts
export const ERAS: Record<EraId, EraDef>
export const VEHICLES: Record<string, VehicleDef>
export const ROUTES: Record<string, FlightRoute>

export function getEra(id: string): EraDef
export function getVehicle(id: string): VehicleDef
export function getRoute(id: string): FlightRoute
```

解析失敗必須丟錯或顯示錯誤畫面，並寫明未知 id，不可默默改回 `era-flugtag`。

新增一個 Era 的檢查清單：

1. 新增 `eras/era-xxx.ts` 與 `assets/era-xxx/`
2. 在 `ERAS` 登錄
3. 可選：新增飛行器到 `vehicles/` 並列入 `allowedVehicleIds`
4. **不**修改 `flight-state.ts`、`route.ts`、威脅觸發判定

---

## 8. 與原專案主題系統的對照

| 追逐模式 | 飛行模式 |
|----------|----------|
| `ChaseTheme`（角色 + 背景開關扁平綁在一起） | `EraDef` + `VehicleDef` 組合 |
| `themeId`（shiba、bear…） | `eraId` + `vehicleId` |
| 路面／追逐距離 | 陸地／海面 + 高度 |
| 單一追逐者攻擊 | 依地形解析的威脅 |
| `getTheme(id, style)` 改寫 sprite 路徑 | `StyledSheets[visualStyle]` |
