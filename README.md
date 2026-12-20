# 🐟 青魚驗證系統 Qene Fish CAPTCHA

輕量、零依賴的圖片式人機驗證元件。一個 `<div>` 加一個 `<script>`，就能嵌進任何網頁。

- **單一檔案**：只有 `qene.js`，不需要框架、不需要打包、不需要外部圖片
- **8 種驗證題型**：選圖、找不同、依序點選、數數量、轉正圖片、滑動拼圖、圖形驗證碼、算式
- **Shadow DOM 隔離**：不會被你網頁原本的 CSS 影響，也不會污染你的頁面
- **表單友善**：放在 `<form>` 裡會自動擋下未驗證的送出，並附上隱藏的憑證欄位
- **亮色／暗色模式**：可跟隨系統，或手動指定
- **支援鍵盤操作**，並尊重「減少動態效果」的系統設定

## 完整範例（複製即可用）

把下面的內容存成 `example.html`，和 `qene.js` 放在同一個資料夾，用瀏覽器打開就能試玩：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <title>Qene Fish 嵌入範例</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:0 16px">
  <h1>嵌入範例</h1>

  <form id="f">
    <p><input name="user" placeholder="帳號"></p>

    <!-- 就是這一行 -->
    <div data-qene></div>

    <p><button type="submit">送出</button></p>
  </form>

  <script src="qene.js"></script>
  <script>
    document.getElementById('f').addEventListener('submit', function (e) {
      if (e.defaultPrevented) return;   // 尚未通過驗證，元件已擋下送出
      e.preventDefault();
      alert('送出成功，憑證：' + this['qene-token'].value);
    });
  </script>
</body>
</html>
```

沒通過驗證時按「送出」，會被擋下並自動彈出驗證題目。

## 快速開始

### 1. 引入 script

```html
<script src="qene.js"></script>
```

放在 `</body>` 前面即可。

### 2. 放上驗證框

在你想要出現驗證框的位置加入：

```html
<div data-qene></div>
```

完成。使用者勾選「我不是機器人」後，會跳出驗證題目。

### 搭配表單的寫法

```html
<form id="login">
  <input name="user" placeholder="帳號">
  <input name="pw" type="password" placeholder="密碼">

  <div data-qene></div>

  <button type="submit">登入</button>
</form>

<script src="qene.js"></script>
<script>
  document.getElementById('login').addEventListener('submit', function (e) {
    if (e.defaultPrevented) return;   // 尚未通過驗證，元件已擋下
    e.preventDefault();
    console.log('憑證：', this['qene-token'].value);
  });
</script>
```

> 自己的 submit 監聽器要寫在 `qene.js` **之後**，並先檢查 `e.defaultPrevented`。

### 穿插在文章中間

驗證框不一定要放在表單裡，可以放在任何兩段內容之間，不會吃到頁面原本的樣式：

```html
<p>這是一段普通的文字。</p>

<div data-qene data-theme="light" data-methods="slider,odd"></div>

<p>驗證框下面接著原本的內容。</p>
```

### 不想多一個檔案？

直接把 `qene.js` 的全部內容貼進頁面的 `<script>` 標籤裡，效果完全一樣：

```html
<script>
  /* 把 qene.js 的內容整段貼在這裡 */
</script>
```

## 題型

| 代碼 | 題型 | 玩法 |
| --- | --- | --- |
| `grid` | 選圖九宮格 | 選出所有符合主題的圖片 |
| `odd` | 找不同 | 九張圖中找出唯一不一樣的 |
| `order` | 依序點選 | 依題目給的順序點選三張圖 |
| `count` | 數數量 | 數出圖中某個圖案的數量 |
| `rotate` | 轉正圖片 | 點擊圖片旋轉，讓全部朝上 |
| `slider` | 滑動拼圖 | 拖曳滑桿，把圖案移進缺口 |
| `code` | 圖形驗證碼 | 輸入畫布上扭曲的 5 個字元 |
| `math` | 算式驗證 | 算出畫布上扭曲的算式 |

預設每次**隨機**出題，且不會連續出同一種題型。題目使用 emoji 與 Canvas 繪製，因此不需要載入任何外部圖片。

## 設定

用 `data-*` 屬性設定：

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `data-methods` | 全部題型 | 限制要使用的題型，以逗號分隔，例如 `"slider,code"` |
| `data-theme` | `auto` | `auto`（跟隨系統）、`light`、`dark` |
| `data-name` | `qene-token` | 通過後寫入表單的隱藏欄位名稱 |
| `data-callback` | 無 | 通過後呼叫的全域函式名稱，會收到憑證字串 |

```html
<div data-qene
     data-methods="grid,slider,code"
     data-theme="dark"
     data-name="captcha"
     data-callback="onPassed"></div>

<script>
  function onPassed(token) { console.log('通過驗證：', token); }
</script>
```

## 事件

通過驗證時，元件會在該元素上觸發 `qene:success`（會往上冒泡）：

```js
document.addEventListener('qene:success', function (e) {
  console.log(e.detail.token);
});
```

## JavaScript API

`el` 是帶有 `data-qene` 的 DOM 元素。

| 方法 | 說明 |
| --- | --- |
| `Qene.isVerified(el)` | 是否已通過驗證，回傳 `true` / `false` |
| `Qene.getToken(el)` | 取得通過後的憑證字串，未通過時為空字串 |
| `Qene.reset(el)` | 將驗證框重設為未驗證狀態 |
| `Qene.mount(el, opts?)` | 手動掛載到指定元素，`opts` 可傳 `methods`、`theme`、`name`、`callback` |
| `Qene.mountAll()` | 重新掃描頁面上所有 `[data-qene]`（動態新增元素後使用） |

頁面載入時會自動掃描並掛載，一般情況下不需要手動呼叫。

### 動態新增的範例

```js
const host = document.createElement('div');
document.body.appendChild(host);
Qene.mount(host, { methods: 'slider,odd', theme: 'light' });
```

## 運作原理與安全性

目前所有題目的產生與答案的判斷**都在瀏覽器端完成**。這代表：

- ✅ 適合：展示用途、內部工具、個人網站、降低一般自動化垃圾送出
- ❌ 不適合單獨保護高風險操作（登入、註冊、付款、發送簡訊等）

懂程式的攻擊者可以直接略過前端判斷，或自行偽造憑證。若要真正防範惡意機器人，請在**伺服器端**：

1. 由伺服器產生題目與答案，並綁定 session 或一次性 ID
2. 由伺服器檢查使用者的答案
3. 憑證設定有效期限，且只能使用一次

本專案的 `qene-token` 目前只是前端產生的隨機字串，**不具備任何密碼學上的驗證效力**。

## 專案結構

```
.
├── qene.js        # 驗證元件本體（嵌入時只需要這個檔案）
├── README.md      # 使用說明（就是這份文件）
└── LICENSE
```

## 瀏覽器支援

支援近年的主流瀏覽器（Chrome、Edge、Firefox、Safari）。需要 Shadow DOM、Canvas 與 `CustomEvent`。

## 常見問題

**驗證框放在 `<form>` 外面也能用嗎？**
可以。放在表單外時不會自動擋送出，你可以用 `Qene.isVerified(el)` 或 `qene:success` 事件自行判斷。

**可以自訂題目圖案或題型嗎？**
目前題庫（emoji 分類）與題型都寫在 `qene.js` 開頭的 `CATS`、`PAIRS`、`UPRIGHT` 與 `TYPES` 中，直接修改即可。

**同一頁可以放多個驗證框嗎？**
可以，每個驗證框的狀態彼此獨立。

**不同裝置顯示的 emoji 長得不一樣？**
是的，emoji 由使用者的系統字型決定，樣式會略有差異，但不影響答題。

## 貢獻

歡迎提出 Issue 與 Pull Request，例如：新增題型、擴充題庫、改善無障礙體驗、翻譯成其他語言。

## 授權

建議使用 [MIT License](https://opensource.org/licenses/MIT)。請在倉庫中加入 `LICENSE` 檔案，並填入你的名字與年份。
