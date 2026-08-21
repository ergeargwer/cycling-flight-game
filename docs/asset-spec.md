# 美術素材規格（草案 v0.1）

**專案：** 智慧騎行 · 飛行威脅模式（cycling-flight-game）  
**狀態：** v1.0（2026-08-21 確認）。素材尚未生成，目錄已建。  
**日期：** 2026-08-21  
**對應 Prompt：** 執行建議第 3 項  
**慣例來源：** `cycling-chase-game/docs/retro-asset-spec.md`（現代大圖 sheet + retro 48px 格，雙軌）

本文只定義檔名、尺寸、幀配置、風格方向與交件標準，不描述程式實作。所有美術由 Grok Build 生成，不沿用追逐專案的手繪 sheet。

---

## 1. 風格總則

三個 Era 的美術必須能一眼分開。原型只產 `era-flugtag`；另外兩個目錄留 README 占位。

| Era | 美術方向 | 原型 |
|-----|----------|------|
| `era-flugtag` | 鮮豔卡通、嘉年華、拼裝、幽默 | 完整產圖 |
| `era-wright` | 懷舊插畫、木質骨架布翼、1900 年代草原 | 不產圖 |
| `era-modern` | 寫實科技、碳纖流線、高空／海岸 | 不產圖 |

同一 Era 內還有兩套 **視覺風格**（與 Era 正交）：

| visualStyle | 處理 |
|-------------|------|
| `modern` | 較大解析度、可抗鋸齒的卡通／插畫 sheet |
| `retro` | 硬邊像素、48×48 格、nearest-neighbor 放大、有限色盤 |

### 構圖不變（兩套風格相同）

純側視，飛行器朝右。高度對應 Y。地面／海面在畫面底部。威脅從下方進入。

```
[ 天空 / 遠景 strip ]
[ 中景（嘉年華看台／海岸／草原，依 Era） ]
飛行器 ──高度── 地面或海面
威脅從下方進入（狗跳起、鯊魚躍出）
[ HUD 不佔邏輯層 ]
```

| 項目 | 規格 |
|------|------|
| 視角 | 純側視（side-view），主體朝右 |
| 透明 | PNG-32，透明背景；禁止 JPG、禁止烘焙場景或鑄地面陰影 |
| 文字 | 素材內禁止內嵌文字（遊戲在程式裡本地化） |
| 命名 | 全小寫 kebab；檔名 = `VehicleDef.id` / `ThreatDef.id` |
| 禁止檔名 | `modern.png` 這類會和 VisualStyle 混淆的名字 |

---

## 2. 目錄與命名

```
assets/
  era-flugtag/
    modern/
      vehicles/
        banana-glider.png
        cardboard-biplane.png
      threats/
        dog.png
        shark.png
      bg/
        land-sky.png
        land-far.png
        land-mid.png
        land-ground.png
        sea-sky.png
        sea-far.png
        sea-mid.png
        sea-water.png
      fx/
        omen-shadow.png
        omen-ripple.png
    retro/
      vehicles/
        banana-glider.png
        cardboard-biplane.png
      threats/
        dog.png
        shark.png
      tiles/
        land-ground.png
        sea-water.png
        sky.png
      mid/
        land-strip.png
        sea-strip.png
      fx/
        omen-shadow.png
        omen-ripple.png
  era-wright/
    README.md          # 占位：資料格式已備，美術待後續
  era-modern/
    README.md          # 占位：資料格式已備，美術待後續
  shared/
    hud/               # 兩套風格的共用 HUD 元件（本階段可後補）
```

中間稿可加後綴：`banana-glider.work.png`（勿進正式路徑）。

背景檔名在 Era 資料的 `EraBackground` 對應；`visualStyle` 只改目錄，不改檔名。

---

## 3. Sprite sheet

### 3.1 modern（大圖）

| 類型 | 畫布建議 | 格線 | 幀內容 |
|------|----------|------|--------|
| 飛行器 | 1320×400 | 6×2 | 上列巡航 6 幀循環；下列俯衝／低空 6 幀循環 |
| 威脅 | 1320×400 | 6×2 | 上列 omen 6 幀循環；下列 attack **6 幀**（可循環短弧） |
| 背景 strip | 寬 1024、高 128～256 | 單一可平鋪條 | 水平 seamless，無地標 |

錨點：飛行器機腹／起落架底 = cell 底邊中央（程式 anchor 0.5, 1）。腳輪／浮筒貼齊 cell 下緣 1～2 px 內，避免浮空。同 sheet 各幀主體位置對齊，**無格線、無分隔線**。

顯示高度（給引擎核對，可調）：

| 主體 | 建議 displayHeight |
|------|---------------------|
| 香蕉滑翔翼／紙箱雙翼 | 280～320 |
| 狗 | 160～180 |
| 鯊魚躍起 | 220～280 |

### 3.2 retro（48px 硬邊）

| 項目 | 值 |
|------|-----|
| Cell | 48×48 |
| 飛行器／威脅畫布 | 288×96（6 欄 × 2 列） |
| 上列 | 巡航 / omen 6 幀 |
| 下列 | 俯衝 6 幀；attack 左三格必填（retro 攻擊 3 幀，與追逐專案相同） |
| 色盤 | 沿用追逐專案 24 色主盤；flugtag 可換 2～4 色強調（鮮黃、桃紅、天藍） |
| 單角色 | ≤ 12 色（含透明） |
| 描邊 | 建議 1px 深色外框（`#1a1c2c` 或近黑） |
| 陰影 | 最多 1 層實心橢圓，不要柔邊高斯模糊 |
| 放大 | nearest-neighbor 整數倍 |

```
+----+----+----+----+----+----+
| C0 | C1 | C2 | C3 | C4 | C5 |  ← cruise / omen
+----+----+----+----+----+----+
| D0 | D1 | D2 |    |    |    |  ← dive / attack
+----+----+----+----+----+----+
  48   96  144  192  240  288  → x
```

### 3.3 特效

| 檔名 | 用途 | modern 建議 | retro 建議 |
|------|------|-------------|------------|
| `omen-shadow.png` | 低空警戒：地面／機腹陰影 | 2～4 幀，256×128，透明 | 48×48、2 幀橫拼 |
| `omen-ripple.png` | 海面警戒波紋 | 4 幀可平鋪 | 48×24、4 幀橫拼 |

### 3.4 播放速度（flight-scene `animationSpeed`，非玩法判定）

Pixi `animationSpeed = fps / 60`。

| 素材 | 列 | fps |
|------|----|-----|
| 香蕉滑翔翼 巡航／俯衝 | 6 | 8 |
| 紙箱雙翼 巡航／俯衝 | 6 | 12 |
| 狗 omen | 6 | 10 |
| 狗 attack | 6 modern／3 retro | 8 |
| 鯊魚 omen／attack | 6 modern／attack retro 3 | 8 |

---

## 4. flugtag 美術方向（本階段唯一完整產圖組）

生成時必須在 prompt 標明 **Red Bull Flugtag 嘉年華人力飛行器、鮮豔卡通、拼裝幽默**。不要寫實碳纖，不要 1900 年代木布機。

| 資產 | 設計重點 |
|------|----------|
| `banana-glider` | 過飽和黃香蕉機身、短布翼、膠帶、飲料箱起落架 |
| `cardboard-biplane` | 瓦楞紙雙翼、束帶、手繪星星、開孔窗戶當座艙 |
| `dog` | 看台方向衝來咬輪胎／起落架；卡通寵物，不是寫實狼犬 |
| `shark` | 卡通巨口從海面躍出咬機腹；可帶太陽眼鏡或競賽號碼牌（號碼牌是圖形，不要可讀文字） |
| land 背景 | 河岸／公園看台、彩旗、觀眾剪影、草地；可水平平鋪 |
| sea 背景 | 防波堤外的競賽水域、浮筒、遠處船影；水面可平鋪 |

wright／modern 本階段不產圖。目錄只放 README，說明「資料占位，美術待後續階段」。

---

## 5. 背景 strip 細節

### modern `bg/`

| 檔名 | 內容 | 平鋪 |
|------|------|------|
| `*-sky.png` | 天空色帶與遠雲 | 水平 seamless |
| `*-far.png` | 遠景剪影（看台／海平線／山） | 水平 seamless，無獨特地標 |
| `*-mid.png` | 中景可辨識物件，仍須能重複 | 水平 seamless 或足夠寬的循環單元 |
| `land-ground.png` | 草地／河岸地面 | 水平 seamless |
| `sea-water.png` | 海面與近岸浪 | 水平 seamless |

### retro `tiles/` + `mid/`

- `tiles/`：地面、海面、天空，小 tile，必須 2×2 拼接驗證無縫
- `mid/`：中景條（看台／海岸剪影），高度 32～64 px，寬度 48～96 的倍數

缺 tile 時程式可用 Graphics 畫底（對齊追逐專案容錯），但 flugtag 原型仍應交齊上述檔案。

---

## 6. 交件 QA

每一張圖都要過：

- [ ] 透明底，不烘焙場景，不鑄地面陰影
- [ ] 同 sheet 各幀主體位置對齊，無格線
- [ ] retro 單角色 ≤ 12 色
- [ ] 背景 strip 做過 2×2 平鋪驗證
- [ ] 素材內無文字
- [ ] 檔名與 `VehicleDef.id` / `ThreatDef.id` / `EraBackground` 一致
- [ ] flugtag 看起來是嘉年華卡通，不是 wright 懷舊或 modern 碳纖

未通過者標缺陷後重產或組合修補，不把「差不多」當過關。

---

## 7. 生成順序（確認後）

一次不要產完整圖庫。建議：

1. 飛行器 canonical 靜態側視（各 1 張）→ 再編輯出巡航／俯衝幀
2. 威脅 canonical 靜態側視 → omen／attack 幀
3. 陸地背景四層 strip
4. 海面背景四層 strip
5. 特效 omen-shadow／omen-ripple
6. 以上每項再做 retro 版本（edit 自 modern canonical，或另走像素流程）

動畫若走「先出短影片再擷幀」，另遵 `game-animation-frames` 技能；本規格仍要求最終交件為對齊的 PNG sheet。
