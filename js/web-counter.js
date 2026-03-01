// 檢查是否已註冊
if (typeof window === 'undefined' || !window.customElements) {
  console.warn('Web Components are not supported in this environment.');
  throw new Error('Web Components are not supported in this environment.');
} else if (window.customElements.get('web-counter')) {
  console.warn('web-counter is already registered.');
  throw new Error('web-counter is already registered.');
}

/**
 * Counter Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounter extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
  }

  /**
   * 定義觀察的屬性
   * 當這些屬性變更時會觸發 attributeChangedCallback
   */
  static get observedAttributes() {
    return [
      'counter-min',
      'counter-max',
      'counter-value',
    ];
  }
  
  /**
   * 元件連接到 DOM 時的回調
   */
  connectedCallback() {
    this._createShadowDom();

    // 初始化屬性
    this.min = parseInt(this.getAttribute('counter-min'), 10) || 0;
    this.max = parseInt(this.getAttribute('counter-max'), 10) || 0;

    this._init();
  }

  /**
   * 屬性變更時的回調
   */
  attributeChangedCallback(name, oldValue, newValue) {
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
  _createShadowDom() {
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

    this.shadowRoot.adoptedStyleSheets = [sheet];
    
    const slot = document.createElement('slot');
    this.shadowRoot.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  _init() {
    try {
      // console.log('Counter initialization');
      
      // 更新按鈕狀態
      this._updateButtonStates();
    } catch (error) {
      console.error('Counter initialization error:', error);
    }
  }

  /**
   * 更新 min 屬性
   */
  _updateMin(newMin) {
    this.min = parseInt(newMin, 10);
    this._updateButtonStates();
  }

  /**
   * 更新 max 屬性
   */
  _updateMax(newMax) {
    this.max = parseInt(newMax, 10);
    this._updateButtonStates();
  }

  /**
   * 更新 value 屬性
   */
  _updateValue(newValue) {
    this.value = parseInt(newValue, 10);
    this.setAttribute('counter-value', this.value);
    this._updateCounterValueDisplay();
    this._updateButtonStates();
  }

  /**
   * 更新按鈕狀態
   */
  _updateButtonStates() {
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
  _updateCounterValueDisplay() {
    const valueElement = this.querySelector('web-counter-value');
    if (valueElement && typeof valueElement._updateDisplay === 'function') {
      valueElement._updateDisplay(this.value);
    }
  }

  // --- Public ---
  /**
   * -1
   */
  decrement() {
    if(this.value <= this.min) return;
    this.value--;
    this.setAttribute('counter-value', this.value);
    this._updateCounterValueDisplay();

    const decrementEvent = new CustomEvent('web-counter:decrement', {
        detail: {
          element: this,
          value: this.value,
        },
        bubbles: true,
        cancelable: true
      });
    this.dispatchEvent(decrementEvent);
    
    // 更新按鈕狀態
    this._updateButtonStates();
  }

  /**
   * +1
   */
  increment() {
    if(this.value >= this.max) return;
    this.value++;
    this.setAttribute('counter-value', this.value);
    this._updateCounterValueDisplay();
    
    const incrementEvent = new CustomEvent('web-counter:increment', {
        detail: {
          element: this,
          value: this.value,
        },
        bubbles: true,
        cancelable: true
      });
    this.dispatchEvent(incrementEvent);
    
    // 更新按鈕狀態
    this._updateButtonStates();
  }
}

customElements.define('web-counter', WebCounter);

/**
 * Counter Decrement Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounterDecrement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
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
  _createShadowDom() {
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

    this.shadowRoot.adoptedStyleSheets = [sheet];
    
    const slot = document.createElement('slot');
    this.shadowRoot.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  _init() {
    try {
      // console.log('Counter decrement initialization');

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
  _bindEvents() {
    this.clickHandler = () => {
      const counter = this.closest('web-counter');
      if (counter) {
        counter.decrement();
      } else {
        console.warn('No parent web-counter found');
      }
    }
    this.addEventListener('click', this.clickHandler);
  }

  /**
   * 清理資源
   */
  _cleanup() {
    // 清理事件監聽器
    this.removeEventListener('click', this.clickHandler);
  }
}

customElements.define('web-counter-decrement', WebCounterDecrement);

/**
 * Counter Increment Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounterIncrement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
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
  _createShadowDom() {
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

    this.shadowRoot.adoptedStyleSheets = [sheet];
    
    const slot = document.createElement('slot');
    this.shadowRoot.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  _init() {
    try {
      // console.log('Counter increment initialization');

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
  _bindEvents() {
    this.clickHandler = () => {
      const counter = this.closest('web-counter');
      if (counter) {
        counter.increment();
      } else {
        console.warn('No parent web-counter found');
      }
    }
    this.addEventListener('click', this.clickHandler);
  }

  /**
   * 清理資源
   */
  _cleanup() {
    // 清理事件監聽器
    this.removeEventListener('click', this.clickHandler);
  }
}

customElements.define('web-counter-increment', WebCounterIncrement);

/**
 * Counter Value Web Component 類別
 * 繼承自 HTMLElement，提供標準的 Custom Element 介面
 */
class WebCounterValue extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
    this.inputElement = null;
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
  _createShadowDom() {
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

    this.shadowRoot.adoptedStyleSheets = [sheet];
    
    const slot = document.createElement('slot');
    this.shadowRoot.appendChild(slot);
  }

  /**
   * 初始化元件
   */
  _init() {
    try {
      // console.log('Counter value initialization');

      // 檢查內部是否有 input 元素
      this.inputElement = this.querySelector('input');
      
      const counter = this.closest('web-counter');
      if (!counter) return console.warn('No parent web-counter found');

      // 初始化顯示值
      const initialValue = counter.getAttribute('counter-value') || this._getInitialValue();
      if (initialValue) {
        this._updateDisplay(initialValue);
        //counter 設定 value 初始值
        counter.value = parseInt(initialValue, 10);
        counter._updateButtonStates();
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
  _getInitialValue() {
    if (this.inputElement) {
      return this.inputElement.value;
    }
    return this.textContent.trim();
  }

  /**
   * 綁定 input 事件
   */
  _bindInputEvents(counter) {
    this.inputHandler = (e) => {
      let newValue = parseInt(e.target.value, 10);
      if (!isNaN(newValue)) {
        // 限制在 min 和 max 範圍內
        const min = counter.min ?? -Infinity;
        const max = counter.max ?? Infinity;
        newValue = Math.max(min, Math.min(max, newValue));
        
        counter.value = newValue;
        counter.setAttribute('counter-value', newValue);
        this.inputElement.value = newValue;
        counter._updateButtonStates();

        // 觸發自定義事件
        const changeEvent = new CustomEvent('web-counter:input', {
          detail: {
            element: counter,
            value: newValue,
          },
          bubbles: true,
          cancelable: true
        });
        counter.dispatchEvent(changeEvent);
      }
    }
    this.inputElement.addEventListener('input', this.inputHandler);

    this.changeHandler = (e) => {
      let newValue = parseInt(e.target.value, 10);
      if (!isNaN(newValue)) {
        // 限制在 min 和 max 範圍內
        const min = counter.min ?? -Infinity;
        const max = counter.max ?? Infinity;
        newValue = Math.max(min, Math.min(max, newValue));
        
        counter.value = newValue;
        counter.setAttribute('counter-value', newValue);
        this.inputElement.value = newValue;
        counter._updateButtonStates();
        
        // 觸發自定義事件
        const changeEvent = new CustomEvent('web-counter:change', {
          detail: {
            element: counter,
            value: newValue,
          },
          bubbles: true,
          cancelable: true
        });
        counter.dispatchEvent(changeEvent);
      }
    }
    this.inputElement.addEventListener('change', this.changeHandler);
  }

  /**
   * 清理資源
   */
  _cleanup() {
    // 清理事件監聽器
    this.inputElement.removeEventListener('input', this.inputHandler);
    this.inputElement.removeEventListener('change', this.changeHandler);
  }

  /**
   * 更新顯示值
   */
  _updateDisplay(value) {
    if (this.inputElement) {
      // 如果是 input，更新 value
      this.inputElement.value = value;
    } else {
      // 如果是普通元素，更新 textContent
      this.textContent = value;
    }
  }
}

customElements.define('web-counter-value', WebCounterValue);