# 智慧騎行 · 飛行威脅模式

**路徑：** `/home/sweet/.gemini/antigravity/scratch/cycling-flight-game`  
**版本：** 0.1.0（骨架）  
**狀態：** 骨架可跑；flugtag modern／retro 初版素材已接入（部分幀為姿勢微幅，非完整循環）

全新獨立專案，不是 `cycling-chase-game` 的分支。功率驅動人力飛行器高度，陸地／海面交替；低空觸發 Era 專屬威脅。威脅不做失敗判定。

---

## 執行

網頁預覽（模擬功率，無 BLE）：

```bash
npm install
npm run dev:web
# http://127.0.0.1:5174
```

Electron（含 FTMS）：

```bash
npm run dev
```

檢查公式與 registry：

```bash
npm test
npm run typecheck
```

除錯 URL 範例：

- `?screen=flight&route=debug-loop`
- `?screen=flight&route=debug-loop&sink=steep&vehicle=cardboard-biplane`
- `?style=retro&screen=setup`

飛行中：`空白` 暫停、`Esc` 離開、`1` 標準掉高 1.35、`2` 陡降 1.6。

未連線時 HUD 頂部金條顯示「模擬功率」，不會靜默使用假資料。

---

## 本階段範圍

**已做：** Era 抽象層、飛行器分離、高度三級帶、兩檔 sinkBoost、四段路線、狗／鯊魚相位、BLE 橋接、wright／modern 占位（選單鎖定）。

**未做：** flugtag sprite／背景產圖、失敗判定、閃避。

---

## 文件

| 文件 | 說明 |
|------|------|
| [docs/plan.md](./docs/plan.md) | 計畫與進度 |
| [docs/architecture.md](./docs/architecture.md) | 資料結構 |
| [docs/altitude.md](./docs/altitude.md) | 高度公式 |
| [docs/asset-spec.md](./docs/asset-spec.md) | 素材規格 v1.0 |
| [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md) | 開發歷程 |
