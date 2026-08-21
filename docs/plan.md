# 原型計畫（草案 v0.1）

**專案：** cycling-flight-game（智慧騎行 · 飛行威脅模式）  
**日期：** 2026-08-21  
**狀態：** 已確認（2026-08-21）。骨架已落地；美術尚未生成  
**需求來源：** [cycling-flight-game-prompt.md](../cycling-flight-game-prompt.md)

Prompt 要求先提出三份草案再動工：

1. Era 與飛行器的資料結構 — 見 [architecture.md](./architecture.md)
2. 高度收斂公式與三級區間 — 見 [altitude.md](./altitude.md)
3. `docs/asset-spec.md` 草稿大綱 — 見 [asset-spec.md](./asset-spec.md)

本文彙整範圍、已採決策與下一步。三份設計正文見 architecture / altitude / asset-spec。

---

## 1. 定位

全新獨立專案，路徑：

```
/home/sweet/.gemini/antigravity/scratch/cycling-flight-game
```

不是 `cycling-chase-game` 的分支。沿用其技術棧與成功慣例：

- Electron + PixiJS v8 + TypeScript + Vite
- BLE FTMS 功率／踏頻；未連線走模擬模式，且必須明確標示
- `visualStyle: modern | retro`，進場前選擇，場中不熱切換
- 距離收斂改寫為高度區間版本

最大差異：以 **Era（時代主題）** 取代扁平追逐者清單。每個 Era 決定飛行器氛圍、陸地／海面背景、威脅生物、文案與可選音效。新增 Era 只加資料與素材，不改核心邏輯。

---

## 2. 已採決策（寫進草案、仍可改）

| 項目 | 草案取值 | 理由 |
|------|----------|------|
| Era id | `era-wright` / `era-flugtag` / `era-modern` | 避免與 `VisualStyle.modern` 撞名 |
| 視覺風格 | `visualStyle: modern \| retro`，與 Era 正交 | 延續原專案；可組 `era-wright` + retro |
| 飛行器 | 與 Era 分離，以 `SessionConfig` 組合 | Prompt 要求可自由搭配 |
| 完整實作 | 僅 `era-flugtag` | 原型範圍 |
| 占位 Era | `era-wright`、`era-modern` 設 `placeholder: true` | 驗證擴充性；選單需標尚未開放，不可靜默回退 |
| 飛行器 ×2 | `banana-glider`、`cardboard-biplane` | flugtag 嘉年華拼裝感，造型可辨識 |
| 威脅 | land：`dog`；sea：`shark` | Prompt 指定原型組 |
| 路線 | 單一路線 `coastal-loop` 四段交替；另附 `debug-loop` | Prompt 固定單一路線 |
| 畫面 | 純側視橫向捲動，高度對應 Y | 對齊原專案構圖，威脅從下方進入 |
| 失敗判定 | 本階段不做 | Prompt 排除 |
| 文案 | 繁體中文；不使用 emoji | Prompt 強制 |

核心驗收：新增第四個 Era 時，`flight-state.ts` / `route.ts` / `threats.ts` 不應出現 `switch (eraId)`。

---

## 3. 原型內容對照

| 層 | 原型內容 |
|----|----------|
| Era | `era-flugtag` 完整；另兩個僅資料占位 |
| 飛行器 | 香蕉滑翔翼、紙箱雙翼 |
| 威脅 | 狗（追咬起落架）、鯊魚（躍出咬機腹） |
| 路線 | `coastal-loop`：河岸起飛（land 5 min 110 W）→ 近海（sea 5 min 130 W）→ 海岬（land 5 min 150 W）→ 外海折返（sea 5 min 110 W） |
| 除錯路線 | `debug-loop`：四段各 30 秒，方便測切換與威脅 |
| 高度帶 | safe `h > 25`／caution `10 < h ≤ 25`／danger `h ≤ 10`；開場 40；夾在 `[0, 80]` |

---

## 4. 建議模組（實作時檔名可調整）

```
src/renderer/game/
  flight-state.ts     高度、路段進度、當前地形、模擬旗標
  flight-scene.ts     背景、飛行器姿態、威脅動畫；依 Era + visualStyle 載入
  eras/               各 Era 資料定義
  vehicles/           飛行器造型，與 Era 分離
  route.ts            路線（與 Era 分離）
  threats.ts          依「當前 Era + 當前地形」取出威脅並驅動相位
```

進場流程（草案，對齊原專案 StyleSelect）：

```
主選單
  -> 視覺風格（modern | retro，場中不熱切換）
  -> Era 選擇（占位 Era 標尚未開放）
  -> 飛行器選擇（該 Era 的 allowedVehicleIds）
  -> 飛行場景
```

本階段無多套訓練計畫，路線固定；除錯可用 URL 參數覆寫（待實作時再定）。

---

## 5. 待確認事項 — 已定案（2026-08-21）

| 項目 | 定案 |
|------|------|
| Era id | `era-wright` / `era-flugtag` / `era-modern` |
| 高度帶數值 | `0/10/25/40/80` 沿用 |
| sinkBoost | 兩檔可調：`normal` 1.35、`steep` 1.6（session 設定，非寫死常數） |
| flugtag 飛行器 | 香蕉滑翔翼、紙箱雙翼 |
| 畫面視角 | 側視橫向捲動 |
| 路線長度 | 20 分鐘正式（4×5 min）+ 2 分鐘除錯 loop |

其餘設計維持草案原樣。

---

## 6. 執行進度

| 步驟 | 狀態 |
|------|------|
| 1. 專案骨架 Electron + Vite + TypeScript | 完成 |
| 2. 型別檔 + `docs/asset-spec.md` 定稿；sinkBoost 可設定 | 完成 |
| 3. 生成 flugtag 美術 modern + retro | 完成（影片管線不可用，改 PIL 打包；缺陷見 dev-log-assets） |
| 4. 高度狀態機、路段切換、威脅 omen／attack | 完成（sheet 已接入；缺檔才 Graphics 回落） |
| 5. BLE FTMS + 模擬模式橫幅 | 完成（未連線必顯模擬） |
| 6. wright／modern 占位資料登錄 | 完成 |

飛行中按 `1` 切標準掉高、`2` 切陡降，方便比較手感。
