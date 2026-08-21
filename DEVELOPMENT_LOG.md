# 智慧騎行 · 飛行威脅模式 — 開發歷程

| 項目 | 內容 |
|------|------|
| 專案路徑 | `/home/sweet/.gemini/antigravity/scratch/cycling-flight-game` |
| 暫名 | cycling-flight-game |
| 技術棧（預定） | TypeScript · PixiJS v8 · Electron · Vite · BLE FTMS（`@abandonware/noble`） |
| 記錄日期 | 2026-08-21 起 |
| 狀態 | 骨架可跑 · flugtag 0.1.x 側視循環 sheet · 已發布 GitHub／Pages |
| GitHub | https://github.com/ergeargwer/cycling-flight-game |
| 線上試玩 | https://ergeargwer.github.io/cycling-flight-game/ |
| 需求來源 | [cycling-flight-game-prompt.md](./cycling-flight-game-prompt.md) |
| 對照專案 | `/home/sweet/.gemini/antigravity/scratch/cycling-chase-game` |

分日詳記放在 `docs/dev-log-YYYY-MM-DD.md`。本文是滾動總覽。

---

## 1. 專案目標

室內訓練台功率驅動人力飛行器，沿固定路線在陸地與海面上空交替飛行。功率不足則高度下降，低空觸發該 Era × 地形的威脅生物。威脅不做失敗判定，沒有操控閃避。

架構核心是可擴充的 **Era（時代主題）**：每個 Era 帶自己的背景、威脅、文案與可選音效；飛行器資料分開，與 Era 組合搭配。視覺風格 `modern | retro` 與 Era 正交。

原型只完整做 `era-flugtag`（狗、鯊魚、兩台荒誕飛行器）。`era-wright` 與 `era-modern` 僅資料占位。

---

## 2. 階段摘要

### 階段 0：規劃落盤（2026-08-21，完成）

詳記：[docs/dev-log-2026-08-21.md](./docs/dev-log-2026-08-21.md)

### 階段 1：專案骨架（2026-08-21，完成）

Electron + Vite + TypeScript、型別與 registry、兩檔 sinkBoost、高度狀態機、路段切換、威脅相位、BLE + 模擬橫幅、占位 Era。場景以 Graphics 代替尚未生成的 sheet。

詳記：[docs/dev-log-2026-08-21-skeleton.md](./docs/dev-log-2026-08-21-skeleton.md)

### 階段 2：flugtag 素材（2026-08-21，完成初版；同日 0.1.x 補強）

初版：canonical + 整格旋轉假裝動畫。  
0.1.x：純側視循環幀、`pack_cycles.py` 對齊錨點、modern 攻擊 6 幀、個別 fps。詳見 [docs/dev-log-2026-08-21-assets.md](./docs/dev-log-2026-08-21-assets.md)。

---

## 3. 明確不做（本原型）

- wright、modern 完整美術與威脅
- 玩家操控閃避
- 失敗／墜機判定與結算
- 訓練計畫式多套路線
- 從追逐專案複製角色 sheet 或主題清單

---

## 4. 文件地圖

| 文件 | 用途 |
|------|------|
| [README.md](./README.md) | 專案入口 |
| [docs/plan.md](./docs/plan.md) | 原型計畫與待確認 |
| [docs/architecture.md](./docs/architecture.md) | 型別草案 |
| [docs/altitude.md](./docs/altitude.md) | 高度公式 |
| [docs/asset-spec.md](./docs/asset-spec.md) | 素材規格草案 |
| [docs/progress-2026-08-21.md](./docs/progress-2026-08-21.md) | 進度存檔／還原點 |
| [docs/dev-log-2026-08-21.md](./docs/dev-log-2026-08-21.md) | 當日歷程 |
