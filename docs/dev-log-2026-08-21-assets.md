# 開發歷程 — 2026-08-21（flugtag 素材）

**狀態：** 0.1.x 補強：純側視 canonical、6 幀循環打包、去整格旋轉、modern 攻擊 6 幀、個別 fps。

---

## 0.1.0 初版

- 四張 canonical、PIL 整格旋轉假裝動畫（已由 0.1.x 取代）

## 0.1.x 補強（本輪）

- 新生純側視 master（綠幕）；紙箱水平翻轉朝右
- 循環幀：香蕉旗／翼條擺動 6；紙箱螺旋槳 0°／60°／120° 重複成 6；狗跑 6；鯊魚游 6；攻擊列 6
- `tools/pack_cycles.py`：綠幕去背、1px 侵蝕、統一縮放、底邊中央錨點、**禁止 rotate**
- `eras/sheets.ts`：modern attack 裁切 3→6
- `flight-scene.ts`：`spriteFps`（紙箱 12、狗 omen 10、其餘 8）

未改：`flight-state.ts`、`route.ts`、`threats.ts`

## 仍標註的限制

- 影片管線仍不可用，幀為關鍵姿勢而非擷幀
- 香蕉俯衝列：側視合格的俯衝姿勢重複 6 次（翼擺在巡航列；俯衝翼擺回潮成 3/4 故捨棄）
- 紙箱槳循環為 3 個獨特角 ×2（雙葉槳 180° 即一週期）
- 狗部分幀仍略偏 3/4 臉；攻擊無輪胎
- 背景 strip 接縫未納入本輪
- retro 仍為縮小量化

## 播放／裁切

見 `docs/asset-spec.md` §3.4。
