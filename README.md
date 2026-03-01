# web-counter

一個可自訂的 Web Component 計數器元件，提供增加、減少和數值顯示功能。

## 特色

- ✅ 原生 Web Components (無需框架)
- ✅ 可自訂最小值與最大值
- ✅ 支援自訂事件監聽
- ✅ Shadow DOM 封裝
- ✅ 完整的鍵盤無障礙支援
- ✅ 輕量化且高效能

## 安裝

### 套件管理

```bash
# 使用 npm
npm install @umon752/web-counter

# 使用 pnpm
pnpm add @umon752/web-counter

# 使用 yarn
yarn add @umon752/web-counter
```

### CDN

```html
<!-- unpkg -->
<script type="module" src="https://unpkg.com/@umon752/web-counter"></script>

<!-- jsDelivr -->
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@umon752/web-counter"
></script>
```

## 使用方式

### 基本使用

```javascript
import '@umon752/web-counter';
```

```html
<web-counter counter-min="0" counter-max="10" counter-value="0">
  <web-counter-decrement>-</web-counter-decrement>
  <web-counter-value>0</web-counter-value>
  <web-counter-increment>+</web-counter-increment>
</web-counter>
```

### 使用 Input 元素

```html
<web-counter counter-min="0" counter-max="5" counter-value="0">
  <web-counter-decrement>減</web-counter-decrement>
  <web-counter-value>
    <input type="text" />
  </web-counter-value>
  <web-counter-increment>加</web-counter-increment>
</web-counter>
```

### 監聽事件

```javascript
// 監聽減少事件
document.addEventListener('web-counter:decrement', (e) => {
  console.log('減少:', e.detail.value);
});

// 監聽增加事件
document.addEventListener('web-counter:increment', (e) => {
  console.log('增加:', e.detail.value);
});

// 監聽輸入事件
document.addEventListener('web-counter:input', (e) => {
  console.log('輸入中:', e.detail.value);
});

// 監聽變更事件
document.addEventListener('web-counter:change', (e) => {
  console.log('已變更:', e.detail.value);
});
```

## API

### `<web-counter>`

主要的計數器容器元件。

#### 屬性 (Attributes)

| 屬性            | 類型   | 預設值 | 說明     |
| --------------- | ------ | ------ | -------- |
| `counter-min`   | Number | 0      | 最小值   |
| `counter-max`   | Number | 0      | 最大值   |
| `counter-value` | Number | 0      | 當前數值 |

#### 方法 (Methods)

- `decrement()` - 減少數值
- `increment()` - 增加數值

#### 自訂事件 (Custom Events)

| 事件名稱                | 說明           | detail               |
| ----------------------- | -------------- | -------------------- |
| `web-counter:decrement` | 數值減少時觸發 | `{ element, value }` |
| `web-counter:increment` | 數值增加時觸發 | `{ element, value }` |
| `web-counter:input`     | 輸入變更時觸發 | `{ element, value }` |
| `web-counter:change`    | 輸入完成時觸發 | `{ element, value }` |

### `<web-counter-decrement>`

減少按鈕元件。

#### 屬性 (Attributes)

| 屬性       | 類型    | 說明                       |
| ---------- | ------- | -------------------------- |
| `disabled` | Boolean | 當數值達到最小值時自動設定 |

### `<web-counter-increment>`

增加按鈕元件。

#### 屬性 (Attributes)

| 屬性       | 類型    | 說明                       |
| ---------- | ------- | -------------------------- |
| `disabled` | Boolean | 當數值達到最大值時自動設定 |

### `<web-counter-value>`

數值顯示元件，可包含普通文字或 input 元素。

## CSS 自訂屬性

```css
web-counter {
  --counter-gap: 8px; /* 元件間距 */
  --counter-button-width: 24px; /* 按鈕寬度 */
  --counter-button-height: 24px; /* 按鈕高度 */
  --counter-disabled-opacity: 0.5; /* 禁用時的透明度 */
}
```

## 瀏覽器支援

支援所有現代瀏覽器（Chrome、Firefox、Safari、Edge）。

## License

MIT
