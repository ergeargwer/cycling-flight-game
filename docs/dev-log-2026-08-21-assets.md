# 開發歷程 — 2026-08-21（flugtag 素材）

**狀態：** modern + retro sheet 已接入飛行場景。影片管線不可用，改走 canonical + 關鍵幀 + PIL 打包。

---

## 完成

- 四張 canonical 側視（香蕉、紙箱、狗、鯊），去字、洋紅底
- 俯衝／攻擊關鍵幀各 1
- `tools/pack_assets.py` 打包 1320×400 modern sheet、288×96 retro sheet、1024×192 背景 strip、特效
- `flight-scene.ts` 載入 sheet／TilingSprite；缺檔警告後 Graphics 回落，不換 Era
- 路段切換會重載地形與威脅 sprite

## 已知缺陷（標註，非默默略過）

- `image_to_video` 因 Zero Data Retention 回 400，無法走影片擷幀。巡航／奔跑幀目前是同一姿勢加小幅旋轉，不是真正步態循環。
- 香蕉、紙箱仍偏 3/4 視角，不是完全純側視。
- 狗攻擊幀帶輪胎，與「不要多餘物件」不完全相符。
- 背景 strip 2×2 仍見接縫；草地帶有天際線殘邊。
- retro 由 modern 縮小 + 量化，不是手繪 48px。
- 去背偶有洋紅毛邊。

## 未做

- wright / modern Era 美術（占位不變）
- 真跑步循環／螺旋槳旋轉循環（待影片管線可用後補）
