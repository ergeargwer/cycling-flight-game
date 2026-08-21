# 開發歷程 — 2026-08-21（骨架）

**專案：** cycling-flight-game  
**狀態：** 專案骨架可跑；Graphics 占位；尚未生成美術

---

## 確認結果落地

使用者定案：

| 項目 | 定案 |
|------|------|
| Era id | `era-wright` / `era-flugtag` / `era-modern` |
| 高度帶 | `0/10/25/40/80` |
| sinkBoost | 兩檔可調：`normal` 1.35、`steep` 1.6 |
| 飛行器 | 香蕉滑翔翼、紙箱雙翼 |
| 視角 | 側視橫向捲動 |
| 路線 | 20 分鐘正式 + 2 分鐘除錯 |

其餘草案維持。

---

## 本階段完成

1. Electron + Vite + TypeScript 骨架（port **5174**，避開追逐專案 5173）
2. 型別定稿：`types.ts`、Era／飛行器／路線 registry
3. `sinkBoost` 為 session 設定，不是常數；飛行中按 `1` / `2` 可切檔比較
4. `docs/asset-spec.md` 升為 v1.0
5. 高度狀態機、路段切換、威脅 omen／attack 相位（Graphics 占位）
6. BLE FTMS 橋接 + **模擬橫幅**（未連線必定顯示）
7. wright／modern 占位資料登錄，`placeholder: true`，開場丟錯

未做：Grok Build 產圖。下一階段才生成 flugtag modern + retro。

---

## 關鍵檔案

| 路徑 | 職責 |
|------|------|
| `src/renderer/game/altitude.ts` | 公式、`SINK_BOOST_PRESETS` |
| `src/renderer/game/flight-state.ts` | 高度／路段／模擬旗標 |
| `src/renderer/game/flight-scene.ts` | Graphics 占位場景 |
| `src/renderer/game/eras/` | 三 Era 資料 |
| `src/renderer/game/vehicles/` | 四台飛行器（兩台占位） |
| `src/renderer/game/threats.ts` | Era + 地形 → 威脅 |
| `tools/check-core.ts` | 公式與 registry 檢查 |

---

## 驗證

- `npm test`：高度曲線、兩檔 sinkBoost、占位 Era 報錯、狗／鯊魚解析
- `npm run typecheck`
- 網頁：`npm run dev:web` → http://127.0.0.1:5174
- 除錯 URL：`?screen=flight&route=debug-loop&sink=steep`
