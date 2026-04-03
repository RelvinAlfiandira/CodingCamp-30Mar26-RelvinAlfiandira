# Design Document: Spending Limit Button

## Overview

This feature adds a "Set Limit" button to the existing `#limit-section` of the expense tracker. The current implementation saves the spending limit on the `change` event of `#limit-input`, which fires when focus leaves the field — giving no explicit confirmation signal and triggering premature validation on partial input.

The new button gives users a deliberate confirmation action. Pressing Enter in the input field is treated as equivalent to clicking the button. The `change` event listener on `#limit-input` is removed. All other app behaviour (highlights, persistence, chart, balance) remains unchanged.

All changes are confined to the three existing files: `index.html`, `css/styles.css`, and `js/app.js`.

---

## Architecture

The app is a single-page vanilla JS application with no build step. State lives in module-level variables in `js/app.js` and is persisted to `localStorage`. The DOM is the only UI layer.

```
index.html          — structure and element IDs
css/styles.css      — all visual styling via CSS custom properties
js/app.js           — all logic: state, storage, validation, rendering, event wiring
```

The feature touches all three files minimally:

- `index.html` — add `<button id="set-limit-btn">` inside `#limit-section`
- `css/styles.css` — style the button and the input+button row layout
- `js/app.js` — wire the button click and Enter keypress; remove the `change` listener

No new files, no new dependencies.

---

## Components and Interfaces

### HTML — `#limit-section`

Current structure:
```html
<section id="limit-section">
  <h2>Spending Limit</h2>
  <div class="form-group">
    <label for="limit-input">Set limit ($)</label>
    <input type="number" id="limit-input" ... />
    <span class="error-msg" id="error-limit"></span>
  </div>
</section>
```

New structure:
```html
<section id="limit-section">
  <h2>Spending Limit</h2>
  <div class="form-group">
    <label for="limit-input">Set limit ($)</label>
    <div class="limit-input-row">
      <input type="number" id="limit-input" name="limit-input"
             placeholder="e.g. 200" min="0.01" step="0.01" />
      <button type="button" id="set-limit-btn"
              aria-label="Apply spending limit">Set Limit</button>
    </div>
    <span class="error-msg" id="error-limit"></span>
  </div>
</section>
```

The wrapper `div.limit-input-row` enables a flex row layout without touching the existing `.form-group` rules.

### CSS — `.limit-input-row` and `#set-limit-btn`

```css
.limit-input-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.limit-input-row input {
  flex: 1;
  min-width: 0; /* prevents flex overflow on narrow viewports */
}

#set-limit-btn {
  padding: 0.5rem 0.875rem;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-btn-primary-text);
  background: var(--color-btn-primary);
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, transform 0.1s;
  flex-shrink: 0;
}

#set-limit-btn:hover  { background: var(--color-btn-primary-hover); }
#set-limit-btn:active { transform: scale(0.98); }
```

This reuses the existing CSS custom properties so the button automatically adapts to light/dark themes.

### JS — `init()` changes

Remove the existing `change` listener on `#limit-input` and replace with:

```js
var setLimitBtn = document.getElementById('set-limit-btn');

function applyLimitFromInput() {
  var val = limitInput.value.trim();
  var errorEl = document.getElementById('error-limit');
  if (val === '') {
    if (errorEl) errorEl.textContent = '';
    clearSpendingLimit();
  } else {
    setSpendingLimit(val);
  }
}

if (setLimitBtn) {
  setLimitBtn.addEventListener('click', applyLimitFromInput);
}

if (limitInput) {
  limitInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyLimitFromInput();
    }
  });
}
```

The existing `setSpendingLimit` and `clearSpendingLimit` functions are unchanged. `applyLimitFromInput` is a thin coordinator that reads the input value and delegates to the appropriate function.

---

## Data Models

No new data structures are introduced. The existing state variables and storage keys remain identical:

| Variable        | Type          | Storage key                        | Description                        |
|-----------------|---------------|------------------------------------|------------------------------------|
| `spendingLimit` | `number\|null` | `expense-tracker-spending-limit`   | Active limit; `null` = not set     |

The only behavioural change is *when* this value is written: on explicit button activation rather than on `change` event.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid limit click stores value and clears error

*For any* valid positive numeric string entered in `#limit-input`, clicking `#set-limit-btn` should result in `localStorage` containing that numeric value under `expense-tracker-spending-limit`, and `#error-limit` should be empty.

**Validates: Requirements 2.1, 2.2**

---

### Property 2: Invalid input shows error and preserves previous limit

*For any* non-positive or non-numeric string in `#limit-input`, clicking `#set-limit-btn` should display a non-empty error message in `#error-limit` and leave the previously stored spending limit in `localStorage` unchanged.

**Validates: Requirements 2.3**

---

### Property 3: Enter key is equivalent to button click

*For any* value in `#limit-input`, pressing Enter while the input is focused should produce the same `localStorage` state and `#error-limit` content as clicking `#set-limit-btn` with the same value.

**Validates: Requirements 3.1**

---

### Property 4: change and input events do not trigger save or validation

*For any* value typed into `#limit-input` that has not been confirmed (no button click, no Enter), firing `change` or `input` events on the field should leave `localStorage` unchanged and `#error-limit` empty.

**Validates: Requirements 4.1, 4.2**

---

### Property 5: Init restores stored limit to input

*For any* valid positive numeric spending limit stored in `localStorage` before `init()` runs, after `init()` completes `#limit-input` should display that value and the transaction list should reflect the correct highlight state.

**Validates: Requirements 5.1**

---

### Property 6: Round-trip persistence

*For any* valid positive numeric spending limit, setting it via `#set-limit-btn` and then re-running `init()` (simulating a page reload) should restore `#limit-input` to that same value.

**Validates: Requirements 5.2**

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Non-numeric input on confirm | Show "Spending limit must be a positive number." in `#error-limit`; do not modify `spendingLimit` |
| Zero or negative number on confirm | Same error as above |
| Empty input on confirm | Clear `spendingLimit`, remove `SPENDING_LIMIT_KEY` from `localStorage`, clear `#error-limit`, re-render list (removes all highlights) |
| `localStorage` unavailable | Existing `try/catch` in `savePreferences` / `loadPreferences` handles this; button behaviour is unaffected |
| `#set-limit-btn` not found in DOM | Guard with `if (setLimitBtn)` — no crash |

---

## Testing Strategy

The project uses **Vitest** with a **jsdom** environment (see `vitest.config.js`). Tests live alongside or near the source files.

### Unit tests (specific examples and edge cases)

- Button is present in the DOM with correct label and `aria-label` (Requirement 1.1, 1.3)
- Clicking button with empty input clears the limit and removes highlights (Requirement 2.4)
- Clicking button with a valid value updates the displayed highlights correctly

### Property-based tests

Use **fast-check** (the standard PBT library for JavaScript/TypeScript) for the universally-quantified properties. Each test runs a minimum of **100 iterations**.

Install: `npm install --save-dev fast-check`

Tag format used in comments: `Feature: spending-limit-button, Property N: <property text>`

| Property | Test description |
|---|---|
| P1 | `fc.float({ min: 0.01, max: 1e6 })` → set via button → assert localStorage value and empty error |
| P2 | `fc.oneof(fc.constant('0'), fc.constant('-5'), fc.string())` filtered to non-positive → click → assert error shown and localStorage unchanged |
| P3 | Same arbitrary values as P1/P2 → Enter keypress → assert same outcome as button click |
| P4 | `fc.string()` → fire `change`/`input` events → assert localStorage unchanged and error empty |
| P5 | `fc.float({ min: 0.01 })` → seed localStorage → call `init()` → assert input value matches |
| P6 | `fc.float({ min: 0.01 })` → set via button → re-run `init()` → assert input value matches (round-trip) |

Each property test file should import the relevant functions from `js/app.js` (or a testable module extracted from it) and set up a fresh jsdom DOM before each test using `beforeEach`.

> Note: Because `js/app.js` currently uses `var` globals and calls `init()` at module load time, tests will need to either reset module state between runs or extract the testable logic into exported functions. The recommended approach is to wrap the module in a function or use Vitest's module mocking to reset state.
