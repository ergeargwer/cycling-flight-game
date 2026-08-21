# 智慧騎行 · 飛行威脅模式

以遊戲化方式進行室內騎行功率訓練。功率驅動人力飛行器爬升／下降；沿固定路線在陸地與海面上空交替飛行。功率不足、高度掉到低空時，會觸發該時代主題（Era）的威脅生物。威脅不做失敗判定，沒有操控閃避——維持目標功率是唯一避險手段。

**平台：** Electron 桌面應用（Raspberry Pi 5 ARM64 / Windows x64）＋ **瀏覽器網頁版（GitHub Pages）**  
**版本：** 0.1.0（原型）  
**狀態：** 骨架可跑；`era-flugtag` 的 modern／retro 初版素材已接入

<p align="center">
  <img src="docs/screenshots/05-flight-banana.png" alt="飛行日：香蕉滑翔翼在看台上空" width="900" />
</p>

### 線上試玩（GitHub Pages）

> **https://ergeargwer.github.io/cycling-flight-game/**

- 線上為**模擬功率模式**（不需騎行台；瀏覽器無法使用 Electron BLE）
- **流程：** 主選單 → 視覺風格（現代／復古）→ 設定航程（Era／飛行器／掉高／路線）→ 飛行
- 除錯範例：  
  [`?screen=flight&route=debug-loop`](https://ergeargwer.github.io/cycling-flight-game/?screen=flight&route=debug-loop) ·  
  [`?style=retro&screen=flight&route=debug-loop`](https://ergeargwer.github.io/cycling-flight-game/?style=retro&screen=flight&route=debug-loop) ·  
  [`?vehicle=cardboard-biplane&screen=flight&route=debug-loop`](https://ergeargwer.github.io/cycling-flight-game/?vehicle=cardboard-biplane&screen=flight&route=debug-loop)
- 素材規格：[docs/asset-spec.md](docs/asset-spec.md)
- 進度存檔：[docs/progress-2026-08-21.md](docs/progress-2026-08-21.md)
- 部署：`scripts/publish-pages.sh` 推 `gh-pages` 分支。Actions 工作流程備份：[docs/github-deploy-pages.yml](docs/github-deploy-pages.yml)

全新獨立專案，不是 [cycling-chase-game](https://github.com/ergeargwer/cycling-chase-game) 的分支。技術棧與 BLE FTMS、現代／復古風格切換沿用該專案慣例；內容層改為可擴充的 **Era**。

本機僅開網頁版：

```bash
npm install
npm run dev:web
# 開啟 http://127.0.0.1:5174
```

---

## 遊戲畫面

### 主選單

可直接以模擬模式開始，或先掃描 FTMS 騎行台。未連線時全程標示模擬功率。

![主選單](docs/screenshots/00-menu.png)

### 設定航程

選擇時代主題、飛行器、掉高手感與路線。尚未開放的 Era 會鎖定，不會默默換成其他主題。

![設定航程](docs/screenshots/02-setup.png)

### 飛行（現代）

香蕉滑翔翼、嘉年華看台。功率不足則高度下降，低空觸發狗／鯊魚。

![香蕉滑翔翼飛行](docs/screenshots/05-flight-banana.png)

### 飛行（復古）

同一套玩法，像素硬邊素材。

![復古視覺風格](docs/screenshots/07-flight-retro.png)

飛行中：`空白` 暫停、`Esc` 離開、`1` 標準掉高 1.35、`2` 陡降 1.6。

---

## 目前進度（0.1.0）

| 項 | 狀態 |
|----|------|
| Era 抽象層 + 飛行器分離 | 完成 |
| 功率→高度三級帶（0／10／25／40／80） | 完成 |
| sinkBoost 兩檔可調 | 完成 |
| 海岸迴路 20 分鐘 + 除錯 2 分鐘 | 完成 |
| flugtag 狗／鯊魚 omen／attack | 完成（初版 sheet） |
| BLE FTMS + 模擬橫幅 | 完成 |
| wright／modern Era | 僅資料占位，選單標尚未開放 |
| 失敗／墜機判定、閃避 | 不做（本原型） |

已知素材限制（姿勢微幅而非完整循環、接縫、3/4 視角）見 [docs/dev-log-2026-08-21-assets.md](docs/dev-log-2026-08-21-assets.md)。

---

## 本機 Electron（含 BLE）

```bash
npm install
npm run dev
```

檢查：

```bash
npm test
npm run typecheck
```

重打包美術：`python3 tools/pack_assets.py`

---

## 文件

| 文件 | 說明 |
|------|------|
| [docs/progress-2026-08-21.md](docs/progress-2026-08-21.md) | 進度存檔／還原點 |
| [docs/plan.md](docs/plan.md) | 原型計畫 |
| [docs/architecture.md](docs/architecture.md) | 資料結構 |
| [docs/altitude.md](docs/altitude.md) | 高度公式 |
| [docs/asset-spec.md](docs/asset-spec.md) | 素材規格 |
| [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) | 開發歷程 |
