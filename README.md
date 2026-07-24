# IG Reels Control

一個給 **Chrome / Edge** 的瀏覽器擴充功能,讓你在 **Instagram 網頁版**觀看 Reels(或影片貼文)時,可以**鏡像翻轉畫面**與**調整播放速度** — 就像 YouTube 那些速度控制擴充一樣。

---

## ✨ 功能

- **鏡像翻轉**:一鍵水平翻轉影片畫面(只翻影片,不影響按鈕等介面)。
- **播放速度控制**:
  - 滑桿範圍 **0.25x – 2x**,以 **0.05** 為單位微調(0.5、0.55、0.6…)。
  - 常用快捷鈕:`0.25x` `0.5x` `0.75x` `0.8x` `0.9x` `1x` `1.5x`。
  - 「重設」按鈕一鍵回到 1x + 關閉鏡像。
- **設定會記憶**:關掉瀏覽器再開,設定仍在(存於 `chrome.storage.local`)。
- **即時生效**:調整 popup 不用重新整理頁面,當前影片立刻反應。
- **自動持續套用**:IG 滑到下一個 Reel、或把速度打回 1x 時,擴充會自動重新套用你的設定。

---

## 📦 安裝(載入未封裝項目)

1. 開啟擴充管理頁:
   - Chrome:網址列輸入 `chrome://extensions`
   - Edge:網址列輸入 `edge://extensions`
2. 打開右上角(Edge 在左下角)的 **開發人員模式 / Developer mode**。
3. 點 **載入未封裝項目 / Load unpacked**。
4. 選擇本專案資料夾 `ig-reels-control/`。
5. 工具列出現擴充圖示即安裝完成(目前用預設圖示)。

---

## 🎬 使用方式

1. 用瀏覽器前往 Instagram 網頁版,開啟任一 Reels 或影片貼文,例如:
   - `https://www.instagram.com/reels/`
   - `https://www.instagram.com/reel/<id>/`
   - `https://www.instagram.com/p/<id>/`(影片貼文)
2. 點工具列的 **IG Reels Control** 圖示開啟控制面板。
3. 拖動速度滑桿或點快捷鈕調速;打開「鏡像翻轉」開關翻轉畫面。
4. 設定立即套用到當前影片,並在滑動到下一支影片時持續生效。

> 只在 Reels / 影片貼文頁面作用;在首頁動態牆、個人檔案九宮格等頁面不會干擾其他影片。

---

## 🔄 修改程式後如何重新載入

若你改了 `content.js`,需讓瀏覽器重新載入才會生效:

1. 回到 `chrome://extensions`(或 `edge://extensions`)。
2. 找到 **IG Reels Control**,點卡片上的 **重新整理 / reload 圖示(🔄)**。
3. **重新整理**目前的 Instagram 分頁(F5)。

> 只改了 `popup.*`(面板 UI)時,通常重新開一次 popup 即可看到變化;但保險起見一樣建議 reload。

---

## ⚠️ 已知限制

- **只支援桌面版網頁** `instagram.com`。**手機的原生 Instagram App 無法使用**(iOS/Android 都不允許對別人的原生 App 注入擴充)。
- **速度低於 0.25x 會沒聲音**:這是瀏覽器內建行為(Chrome/Firefox 在 `playbackRate` 超出約 0.25x–4x 時會自動靜音)。本擴充把滑桿下限鎖在 0.25x 以保住聲音。
- **IG 改版風險**:Instagram 的 CSS class 名是混淆亂碼,因此程式一律鎖定 `<video>` 標籤本身、不依賴 class,較耐改版;但若 IG 大幅改動播放器結構,仍可能需要調整。
- 這是**本機自用**的未封裝擴充,未上架 Chrome Web Store(要上架需另補 icons、隱私政策等)。

---

## 🗂️ 檔案結構

```
ig-reels-control/
├── manifest.json   # Manifest V3 宣告:content script + popup + storage 權限
├── content.js      # 核心:找 <video>、套速度/鏡像、監聽 SPA 變動與 playbackRate 重設
├── popup.html      # 控制面板 UI(速度滑桿 + 快捷鈕 + 鏡像開關 + 重設)
├── popup.js        # 讀寫 chrome.storage、即時把設定送進當前分頁
├── popup.css       # popup 樣式(含深色模式)
└── README.md       # 本文件
```

### 運作原理(簡述)

- **調速**:設定 HTML5 `video.playbackRate`。
- **鏡像**:對 `<video>` 套用 `transform: scaleX(-1) !important`。
- **對抗 IG 重設速度**:每個 video 綁 `ratechange` / `play` / `loadeddata`,被打回就重套(用 `WeakSet` 避免重複綁定)。
- **對抗 SPA**:`MutationObserver` 接住滑動時新建的 video;攔 `pushState` / `replaceState` / `popstate`,離開影片頁時自動移除鏡像。
- **設定同步**:popup 變更 → 存 `chrome.storage.local` + `chrome.tabs.sendMessage` 通知當前分頁即時更新。
