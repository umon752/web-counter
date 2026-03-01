/**
 * Web Counter Component Events Detail Interface
 */
interface IWebCounterEventDetail {
  element: WebCounter;
  value: number;
}

// 為 Custom Elements 擴充全域型別定義
declare global {
  interface HTMLElementTagNameMap {
    'web-counter': WebCounter;
    'web-counter-decrement': WebCounterDecrement;
    'web-counter-increment': WebCounterIncrement;
    'web-counter-value': WebCounterValue;
  }

  interface HTMLElementEventMap {
    'web-counter:decrement': CustomEvent<IWebCounterEventDetail>;
    'web-counter:increment': CustomEvent<IWebCounterEventDetail>;
    'web-counter:input': CustomEvent<IWebCounterEventDetail>;
    'web-counter:change': CustomEvent<IWebCounterEventDetail>;
  }
}

/**
 * Counter Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounter extends HTMLElement {
  public min: number = 0;
  public max: number = 0;
  public value: number = 0;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  /**
   * 定義觀察的屬性
   * 當這些屬性變更時會觸發 attributeChangedCallback
   */
  static get observedAttributes(): string[] {
    return ['counter-min', 'counter-max', 'counter-value'];
  }

  /**
   * 元件連接到 DOM 時的回調
   */
  connectedCallback() {
    this._createShadowDom();

    // 初始化屬性
    this.min = parseInt(this.getAttribute('counter-min') ?? '0', 10) || 0;
    this.max = parseInt(this.getAttribute('counter-max') ?? '0', 10) || 0;

    this._init();
  }

  /**
   * 屬性變更時的回調
   */
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue) return;

    switch (name) {
      case 'counter-min':
        this._updateMin(newValue);
        break;
      case 'counter-max':
        this._updateMax(newValue);
        break;
      case 'counter-value':
        this._updateValue(newValue);
        break;
    }
  }

  /**
   * 建立 shadow dom
   */
  private _createShadowDom() {
    // <template>
    //   <style>
    //     :host {
    //       --counter-gap: 8px;
    //       --counter-button-width: 24px;
    //       --counter-button-height: 24px;
    //       --counter-disabled-opacity: .5;

    //       display: flex;
    //       align-items: center;
    //       gap: var(--counter-gap);
    //     }
    //   </style>
    //   <slot></slot>
    // </template>
    
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      :host {
        --counter-gap: 8px;
        --counter-button-width: 24px;
        --counter-button-height: 24px;
        --counter-disabled-opacity: .5;

        display: flex;
        align-items: center;
        gap: var(--counter-gap);
      }
    `);

    this.shadowRoot!.adoptedStyleSheets = [sheet];

    const slot = document.createElement('slot');
    this.shadowRoot!.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  private _init() {
    try {
      // 更新按鈕狀態
      this._updateButtonStates();
    } catch (error) {
      console.error('Counter initialization error:', error);
    }
  }

  /**
   * 更新 min 屬性
   */
  private _updateMin(newMin: string | null) {
    this.min = parseInt(newMin ?? '0', 10);
    this._updateButtonStates();
  }

  /**
   * 更新 max 屬性
   */
  private _updateMax(newMax: string | null) {
    this.max = parseInt(newMax ?? '0', 10);
    this._updateButtonStates();
  }

  /**
   * 更新 value 屬性
   */
  private _updateValue(newValue: string | null) {
    this.value = parseInt(newValue ?? '0', 10);
    this.setAttribute('counter-value', this.value.toString());
    this._updateCounterValueDisplay();
    this._updateButtonStates();
  }

  /**
   * 更新按鈕狀態
   */
  private _updateButtonStates() {
    const decrementBtn = this.querySelector('web-counter-decrement');
    const incrementBtn = this.querySelector('web-counter-increment');

    if (decrementBtn) {
      if (this.value <= this.min) {
        decrementBtn.setAttribute('disabled', '');
      } else {
        decrementBtn.removeAttribute('disabled');
      }
    }

    if (incrementBtn) {
      if (this.value >= this.max) {
        incrementBtn.setAttribute('disabled', '');
      } else {
        incrementBtn.removeAttribute('disabled');
      }
    }
  }

  /**
   * 更新 counter-value 的顯示
   */
  private _updateCounterValueDisplay() {
    const valueElement = this.querySelector('web-counter-value') as WebCounterValue | null;
    if (valueElement && typeof valueElement._updateDisplay === 'function') {
      valueElement._updateDisplay(this.value);
    }
  }

  /**
   * -1
   */
  public decrement() {
    if (this.value <= this.min) return;
    this.value--;
    this.setAttribute('counter-value', this.value.toString());
    this._updateCounterValueDisplay();

    const decrementEvent = new CustomEvent<IWebCounterEventDetail>('web-counter:decrement', {
      detail: {
        element: this,
        value: this.value,
      },
      bubbles: true,
      cancelable: true,
    });
    this.dispatchEvent(decrementEvent);

    // 更新按鈕狀態
    this._updateButtonStates();
  }

  /**
   * +1
   */
  public increment() {
    if (this.value >= this.max) return;
    this.value++;
    this.setAttribute('counter-value', this.value.toString());
    this._updateCounterValueDisplay();

    const incrementEvent = new CustomEvent<IWebCounterEventDetail>('web-counter:increment', {
      detail: {
        element: this,
        value: this.value,
      },
      bubbles: true,
      cancelable: true,
    });
    this.dispatchEvent(incrementEvent);

    // 更新按鈕狀態
    this._updateButtonStates();
  }
}

// 檢查是否已註冊
if (typeof window === 'undefined' || !window.customElements) {
  console.warn('Web Components are not supported in this environment.');
  throw new Error('Web Components are not supported in this environment.');
} else if (!window.customElements.get('web-counter')) {
  customElements.define('web-counter', WebCounter);
}

/**
 * Counter Decrement Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounterDecrement extends HTMLElement {
  private clickHandler: (() => void) | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  /**
   * 元件連接到 DOM 時的回調
   */
  connectedCallback() {
    this._createShadowDom();
    this._init();
  }

  /**
   * 元件從 DOM 移除時的回調
   */
  disconnectedCallback() {
    this._cleanup();
  }

  /**
   * 建立 shadow dom
   */
  private _createShadowDom() {
    // <template>
    //   <style>
    //     :host {
    //       width: var(--counter-button-width);
    //       height: var(--counter-button-height);
    //       display: flex;
    //       justify-content: center;
    //       align-items: center;
    //       cursor: pointer;
    //     }

    //     :host([disabled]) {
    //       opacity: var(--counter-disabled-opacity);
    //       pointer-events: none;
    //     }
    //   </style>
    //   <slot></slot>
    // </template>

    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      :host {
        width: var(--counter-button-width);
        height: var(--counter-button-height);
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
      }

      :host([disabled]) {
        opacity: var(--counter-disabled-opacity);
        pointer-events: none;
      }
    `);

    this.shadowRoot!.adoptedStyleSheets = [sheet];

    const slot = document.createElement('slot');
    this.shadowRoot!.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  private _init() {
    try {
      this.setAttribute('role', 'button');
      // 綁定事件
      this._bindEvents();
    } catch (error) {
      console.error('Counter decrement initialization error:', error);
    }
  }

  /**
   * 綁定事件監聽器
   */
  private _bindEvents() {
    this.clickHandler = () => {
      const counter = this.closest('web-counter') as WebCounter | null;
      if (counter) {
        counter.decrement();
      } else {
        console.warn('No parent web-counter found');
      }
    };
    this.addEventListener('click', this.clickHandler);
  }

  /**
   * 清理資源
   */
  private _cleanup() {
    if (this.clickHandler) {
      this.removeEventListener('click', this.clickHandler);
    }
  }
}

if (!window.customElements.get('web-counter-decrement')) {
  customElements.define('web-counter-decrement', WebCounterDecrement);
}

/**
 * Counter Increment Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounterIncrement extends HTMLElement {
  private clickHandler: (() => void) | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  /**
   * 元件連接到 DOM 時的回調
   */
  connectedCallback() {
    this._createShadowDom();
    this._init();
  }

  /**
   * 元件從 DOM 移除時的回調
   */
  disconnectedCallback() {
    this._cleanup();
  }

  /**
   * 建立 shadow dom
   */
  private _createShadowDom() {
    // <template>
    //   <style>
    //     :host {
    //       width: var(--counter-button-width);
    //       height: var(--counter-button-height);
    //       display: flex;
    //       justify-content: center;
    //       align-items: center;
    //       cursor: pointer;
    //     }

    //     :host([disabled]) {
    //       opacity: var(--counter-disabled-opacity);
    //       pointer-events: none;
    //     }
    //   </style>
    //   <slot></slot>
    // </template>

    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      :host {
        width: var(--counter-button-width);
        height: var(--counter-button-height);
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
      }

      :host([disabled]) {
        opacity: var(--counter-disabled-opacity);
        pointer-events: none;
      }
    `);

    this.shadowRoot!.adoptedStyleSheets = [sheet];

    const slot = document.createElement('slot');
    this.shadowRoot!.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  private _init() {
    try {
      this.setAttribute('role', 'button');

      // 綁定事件
      this._bindEvents();
    } catch (error) {
      console.error('Counter increment initialization error:', error);
    }
  }

  /**
   * 綁定事件監聽器
   */
  private _bindEvents() {
    this.clickHandler = () => {
      const counter = this.closest('web-counter') as WebCounter | null;
      if (counter) {
        counter.increment();
      } else {
        console.warn('No parent web-counter found');
      }
    };
    this.addEventListener('click', this.clickHandler);
  }

  /**
   * 清理資源
   */
  private _cleanup() {
    if (this.clickHandler) {
      this.removeEventListener('click', this.clickHandler);
    }
  }
}

if (!window.customElements.get('web-counter-increment')) {
  customElements.define('web-counter-increment', WebCounterIncrement);
}

/**
 * Counter Value Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounterValue extends HTMLElement {
  private inputElement: HTMLInputElement | null = null;
  private inputHandler: ((e: Event) => void) | null = null;
  private changeHandler: ((e: Event) => void) | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  /**
   * 元件連接到 DOM 時的回調
   */
  connectedCallback() {
    this._createShadowDom();
    this._init();
  }

  /**
   * 元件從 DOM 移除時的回調
   */
  disconnectedCallback() {
    this._cleanup();
  }

  /**
   * 建立 shadow dom
   */
  private _createShadowDom() {
    // <template>
    //   <style>
    //     :host([disabled]) {
    //       opacity: var(--counter-disabled-opacity);
    //       pointer-events: none;
    //     }
    //   </style>
    //   <slot></slot>
    // </template>

    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      :host([disabled]) {
        opacity: var(--counter-disabled-opacity);
        pointer-events: none;
      }
    `);

    this.shadowRoot!.adoptedStyleSheets = [sheet];

    const slot = document.createElement('slot');
    this.shadowRoot!.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  private _init() {
    try {
      // 檢查內部是否有 input 元素
      this.inputElement = this.querySelector('input');

      const counter = this.closest('web-counter') as WebCounter | null;
      if (!counter) {
        console.warn('No parent web-counter found');
        return;
      }

      // 初始化顯示值
      const initialValue = counter.getAttribute('counter-value') ?? this._getInitialValue();
      if (initialValue) {
        this._updateDisplay(parseInt(initialValue, 10));
        // counter 設定 value 初始值
        counter.value = parseInt(initialValue, 10);
        counter['_updateButtonStates']();
      }

      // 如果有 input，綁定 input 事件來更新 counter
      if (this.inputElement) {
        this._bindInputEvents(counter);
      }
    } catch (error) {
      console.error('Counter value initialization error:', error);
    }
  }

  /**
   * 獲取初始值
   */
  private _getInitialValue(): string {
    if (this.inputElement) {
      return this.inputElement.value;
    }
    return this.textContent?.trim() ?? '0';
  }

  /**
   * 綁定 input 事件
   */
  private _bindInputEvents(counter: WebCounter) {
    if (!this.inputElement) return;

    this.inputHandler = (e: Event) => {
      const target = e.target as HTMLInputElement;
      let newValue = parseInt(target.value, 10);
      if (!isNaN(newValue)) {
        // 限制在 min 和 max 範圍內
        const min = counter.min ?? -Infinity;
        const max = counter.max ?? Infinity;
        newValue = Math.max(min, Math.min(max, newValue));

        counter.value = newValue;
        counter.setAttribute('counter-value', newValue.toString());
        this.inputElement!.value = newValue.toString();
        counter['_updateButtonStates']();

        // 觸發自定義事件
        const changeEvent = new CustomEvent<IWebCounterEventDetail>('web-counter:input', {
          detail: {
            element: counter,
            value: newValue,
          },
          bubbles: true,
          cancelable: true,
        });
        counter.dispatchEvent(changeEvent);
      }
    };
    this.inputElement.addEventListener('input', this.inputHandler);

    this.changeHandler = (e: Event) => {
      const target = e.target as HTMLInputElement;
      let newValue = parseInt(target.value, 10);
      if (!isNaN(newValue)) {
        // 限制在 min 和 max 範圍內
        const min = counter.min ?? -Infinity;
        const max = counter.max ?? Infinity;
        newValue = Math.max(min, Math.min(max, newValue));

        counter.value = newValue;
        counter.setAttribute('counter-value', newValue.toString());
        this.inputElement!.value = newValue.toString();
        counter['_updateButtonStates']();

        // 觸發自定義事件
        const changeEvent = new CustomEvent<IWebCounterEventDetail>('web-counter:change', {
          detail: {
            element: counter,
            value: newValue,
          },
          bubbles: true,
          cancelable: true,
        });
        counter.dispatchEvent(changeEvent);
      }
    };
    this.inputElement.addEventListener('change', this.changeHandler);
  }

  /**
   * 清理資源
   */
  private _cleanup() {
    if (this.inputElement && this.inputHandler) {
      this.inputElement.removeEventListener('input', this.inputHandler);
    }
    if (this.inputElement && this.changeHandler) {
      this.inputElement.removeEventListener('change', this.changeHandler);
    }
  }

  /**
   * 更新顯示值
   */
  public _updateDisplay(value: number) {
    if (this.inputElement) {
      // 如果是 input，更新 value
      this.inputElement.value = value.toString();
    } else {
      // 如果是普通元素，更新 textContent
      this.textContent = value.toString();
    }
  }
}

if (!window.customElements.get('web-counter-value')) {
  customElements.define('web-counter-value', WebCounterValue);
}

// 匯出型別定義供使用者使用
export type { IWebCounterEventDetail };
// 匯出類別供外部使用
export { WebCounter, WebCounterDecrement, WebCounterIncrement, WebCounterValue };
