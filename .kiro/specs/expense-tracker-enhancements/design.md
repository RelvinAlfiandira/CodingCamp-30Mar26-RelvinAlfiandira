# Design Document: Expense Tracker Enhancements

## Overview

Three incremental enhancements to the existing vanilla JavaScript expense tracker:

1. **Sort transactions** — a `<select>` control lets users re-order the transaction list by insertion order, amount (asc/desc), or category (A–Z) without touching stored data.
2. **Spending limit highlight** — a numeric input lets users set a total spending threshold; list items that push the running total over that threshold are visually highlighted.
3. **Dark/light mode toggle** — a button in the header switches the colour scheme; the preference is persisted in Local Storage.

All changes stay within the existing single-file constraint: `index.html`, `css/styles.css`, `js/app.js`. No build tools, no frameworks, no backend.

## Architecture

The existing app already follows a unidirectional data flow:

```
User Action → State Mutation → Storage Write → Re-render UI
```

The enhancements extend this pattern by adding three new pieces of UI state alongside the existing `transactions` array:

```
sortOrder      — string, one of: "default" | "amount-asc" | "amount-desc" | "category-asc"
spendingLimit  — number | null
theme          — "light" | "dark"
```

Each piece of state has its own Storage key and is restored on `init()`. The top-level `render()` function is extended to consume all three values.

```mermaid
flowchart TD
    A[Page Load / init] --> B[loadFromStorage — transactions]
    A --> C[loadPreferences — sortOrder, spendingLimit, theme]
    B --> D[applyTheme]
    C --> D
    D --> E[render]
    E --> F[renderBalance]
    E --> G[renderList — sorted + highlighted]
    E --> H[renderChart]

    I[Sort_Control change] --> J[setSortOrder]
    J --> K[savePreferences]
    K --> E

    L[Limit_Input change] --> M{validateLimit}
    M -- invalid --> N[show inline error]
    M -- valid --> O[setSpendingLimit]
    O --> K

    P[Theme_Toggle click] --> Q[toggleTheme]
    Q --> K
    Q --> D

    R[Form Submit] --> S[addTransaction — existing]
    S --> E

    T[Delete Click] --> U[deleteTransaction — existing]
    U --> E
```

## Components and Interfaces

### HTML Additions

```
index.html
├── <header>
│   ├── <h1>Expense Tracker</h1>
│   ├── #balance-display          (existing)
│   └── #theme-toggle             (NEW — button)
├── <main>
│   ├── #form-section             (existing)
│   ├── #list-section
│   │   ├── <h2>Transactions</h2>
│   │   ├── .list-controls        (NEW — wrapper div)
│   │   │   └── #sort-control     (NEW — <select>)
│   │   └── #transaction-list     (existing)
│   ├── #limit-section            (NEW — <section>)
│   │   ├── <h2>Spending Limit</h2>
│   │   ├── #limit-input          (NEW — <input type="number">)
│   │   └── #error-limit          (NEW — inline error span)
│   └── #chart-section            (existing)
```

### JavaScript Functions (additions/changes to app.js)

New module-level state variables:

```js
var sortOrder     = 'default';   // persisted
var spendingLimit = null;        // persisted, null = not set
var theme         = 'light';     // persisted
```

New storage keys:

| Key | Value |
|---|---|
| `expense-tracker-sort-order` | `"default"` \| `"amount-asc"` \| `"amount-desc"` \| `"category-asc"` |
| `expense-tracker-spending-limit` | Numeric string or absent |
| `expense-tracker-theme` | `"light"` \| `"dark"` |

New and modified functions:

| Function | Responsibility |
|---|---|
| `savePreferences()` | Writes sortOrder, spendingLimit, theme to their Storage keys |
| `loadPreferences()` | Reads all three preference keys; falls back to defaults on error/absence |
| `applyTheme(t)` | Adds/removes `data-theme="dark"` on `<html>`; updates toggle button label/icon |
| `toggleTheme()` | Flips theme, calls applyTheme + savePreferences |
| `getSortedTransactions()` | Returns a sorted copy of `transactions` based on `sortOrder`; never mutates the array |
| `computeHighlights(sorted)` | Given a sorted transaction array and `spendingLimit`, returns a `Set` of ids that should be highlighted |
| `renderList()` | **Modified** — calls `getSortedTransactions()`, then `computeHighlights()`, applies highlight class |
| `validateLimit(value)` | Returns `{ valid, error }` for the limit input |
| `setSpendingLimit(value)` | Parses, validates, stores, re-renders |
| `clearSpendingLimit()` | Sets `spendingLimit = null`, removes Storage key, re-renders |
| `init()` | **Modified** — also calls `loadPreferences()` and `applyTheme()` before first render |

### Theme Implementation

Dark mode is implemented via a `data-theme="dark"` attribute on `<html>`. CSS custom properties (variables) are defined for both themes under `:root` and `[data-theme="dark"]`. All colour values in `styles.css` are migrated to use these variables.

```css
:root {
  --color-bg: #f3f4f6;
  --color-surface: #ffffff;
  --color-text: #1f2937;
  --color-header-bg: #1f2937;
  --color-header-text: #ffffff;
  /* ... etc */
}

[data-theme="dark"] {
  --color-bg: #111827;
  --color-surface: #1f2937;
  --color-text: #f9fafb;
  --color-header-bg: #0f172a;
  --color-header-text: #f9fafb;
  /* ... etc */
}
```

Applying the theme is a single DOM attribute write — no class toggling on individual elements.

### Sort Control

The `<select id="sort-control">` is placed inside a `.list-controls` wrapper above the transaction list. Its `change` event calls `setSortOrder(value)` which updates the module variable, saves preferences, and calls `render()`.

`getSortedTransactions()` returns a shallow copy sorted with `Array.prototype.sort`:

```js
function getSortedTransactions() {
  var copy = transactions.slice();
  if (sortOrder === 'amount-asc')    copy.sort(function(a,b){ return a.amount - b.amount; });
  if (sortOrder === 'amount-desc')   copy.sort(function(a,b){ return b.amount - a.amount; });
  if (sortOrder === 'category-asc')  copy.sort(function(a,b){ return a.category.localeCompare(b.category); });
  return copy; // 'default' returns insertion-order copy
}
```

The underlying `transactions` array is never reordered — only the render-time copy is sorted.

### Spending Limit Highlight

`computeHighlights(sorted)` walks the sorted array accumulating a running total. Once the running total exceeds `spendingLimit`, that item and all subsequent items are added to a `Set` of highlighted ids:

```js
function computeHighlights(sorted) {
  var highlighted = new Set();
  if (spendingLimit === null || spendingLimit <= 0) return highlighted;
  var running = 0;
  var over = false;
  sorted.forEach(function(t) {
    running += t.amount;
    if (!over && running > spendingLimit) over = true;
    if (over) highlighted.add(t.id);
  });
  return highlighted;
}
```

`renderList()` passes each `<li>` the class `tx-over-limit` when its id is in the highlighted set.

## Data Models

### Existing Transaction Object (unchanged)

```js
{
  id: string,        // Date.now().toString()
  name: string,      // non-empty
  amount: number,    // positive
  category: string   // "Food" | "Transport" | "Fun"
}
```

### New Preference Storage Keys

| Storage Key | Type | Default | Notes |
|---|---|---|---|
| `expense-tracker-sort-order` | string | `"default"` | One of the four valid sort values |
| `expense-tracker-spending-limit` | string (numeric) | absent | Stored as string, parsed to float on read; absent = no limit |
| `expense-tracker-theme` | string | `"light"` | `"light"` or `"dark"` |

### Validation Rules (new)

| Field | Rule |
|---|---|
| spendingLimit | Parseable as a number AND > 0, OR empty string (clears limit) |
| sortOrder | Must be one of: `"default"`, `"amount-asc"`, `"amount-desc"`, `"category-asc"` |
| theme | Must be `"light"` or `"dark"` |

### CSS Custom Properties (new)

All colour tokens are defined as CSS custom properties on `:root` (light) and `[data-theme="dark"]` (dark). The full token set covers: background, surface, text, border, header, balance accent, category badge colours, highlight, button, and form element colours.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Sort correctness

*For any* array of transactions and any valid sort order (`default`, `amount-asc`, `amount-desc`, `category-asc`), `getSortedTransactions()` should return a copy of the array ordered according to that sort order, and the original `transactions` array should remain in its original insertion order.

**Validates: Requirements 1.2, 1.5, 1.6, 1.7**

### Property 2: Sort order persists through mutations

*For any* non-default sort order, after adding or deleting any transaction, the `sortOrder` state variable should remain equal to the sort order that was active before the mutation.

**Validates: Requirements 1.3**

### Property 3: Spending limit storage round-trip

*For any* valid positive numeric spending limit, calling `setSpendingLimit(value)` followed by `loadPreferences()` should restore a `spendingLimit` equal to the original value.

**Validates: Requirements 2.2**

### Property 4: Invalid limit is rejected

*For any* non-positive or non-numeric input string, `validateLimit(value)` should return `{ valid: false }` and the `spendingLimit` state variable should remain unchanged.

**Validates: Requirements 2.3**

### Property 5: Highlight correctness

*For any* array of transactions and any positive spending limit, `computeHighlights(sorted)` should return a set that is empty when the total of all amounts is ≤ the limit, and should contain exactly the items from the first item that causes the running total to exceed the limit onward when the total exceeds the limit.

**Validates: Requirements 2.4, 2.5**

### Property 6: Clearing the limit removes all highlights

*For any* state where a spending limit is set, calling `clearSpendingLimit()` should result in `spendingLimit` being `null`, the spending limit Storage key being absent, and `computeHighlights` returning an empty set.

**Validates: Requirements 2.6**

### Property 7: Theme toggle flips theme

*For any* current theme value (`"light"` or `"dark"`), calling `toggleTheme()` should result in the theme being set to the opposite value and the `data-theme` attribute on `<html>` reflecting that new value.

**Validates: Requirements 3.2**

### Property 8: Theme toggle button label reflects opposite theme

*For any* current theme, the `#theme-toggle` button's accessible label (text content or `aria-label`) should indicate the theme that will be applied on the next click (i.e. the opposite of the current theme).

**Validates: Requirements 3.7**

### Property 9: Preference fallback to defaults on bad storage data

*For any* malformed, missing, or out-of-range preference data in Storage, `loadPreferences()` should return `sortOrder = "default"`, `spendingLimit = null`, and `theme = "light"`.

**Validates: Requirements 4.3**

### Property 10: Preference round-trip

*For any* valid combination of `sortOrder`, `spendingLimit`, and `theme`, calling `savePreferences()` followed by `loadPreferences()` should produce values deeply equal to the originals.

**Validates: Requirements 4.4, 3.3, 2.8, 4.1, 4.2**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| Invalid spending limit input (non-positive, non-numeric) | `validateLimit` returns `{ valid: false }`; inline error shown in `#error-limit`; `spendingLimit` unchanged |
| Spending limit input cleared (empty string) | `clearSpendingLimit()` called; limit removed from Storage; all highlights removed |
| Malformed sort order in Storage | `loadPreferences` catches invalid value; falls back to `"default"` |
| Malformed theme in Storage | `loadPreferences` catches invalid value; falls back to `"light"` |
| Malformed spending limit in Storage | `loadPreferences` catches NaN/non-positive; falls back to `null` |
| Storage unavailable when saving preferences | `savePreferences` wraps writes in try/catch; logs warning; UI state still reflects in-memory values |
| `getSortedTransactions` called with unknown sort order | Falls through to default case; returns insertion-order copy |

All new error paths follow the same defensive pattern as the existing app: no uncaught exceptions, graceful fallback to defaults.

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. Unit tests cover specific examples and edge cases; property tests verify universal correctness across randomly generated inputs. Together they provide comprehensive coverage.

### Unit Tests

Focus on specific examples, integration points, and edge cases:

- `getSortedTransactions()` with an empty array returns `[]`
- `getSortedTransactions()` with a single item returns that item regardless of sort order
- `computeHighlights([])` returns an empty set
- `computeHighlights(sorted)` with `spendingLimit = null` returns an empty set
- `validateLimit("")` returns `{ valid: false }` (empty = clear, handled separately)
- `validateLimit("0")` returns `{ valid: false }`
- `validateLimit("-5")` returns `{ valid: false }`
- `validateLimit("abc")` returns `{ valid: false }`
- `validateLimit("50")` returns `{ valid: true }`
- `loadPreferences()` with no Storage keys returns all defaults
- `loadPreferences()` with `expense-tracker-theme = "dark"` returns `theme = "dark"`
- `applyTheme("dark")` sets `data-theme="dark"` on `<html>`
- `applyTheme("light")` removes `data-theme` attribute from `<html>`

### Property-Based Tests

Uses [fast-check](https://github.com/dubzzz/fast-check). Each test runs a minimum of 100 iterations. Each test is tagged with a comment in the format:
`// Feature: expense-tracker-enhancements, Property N: <property text>`

| Property | Generator | Assertion |
|---|---|---|
| P1: Sort correctness | Random transaction arrays + random sort order | `getSortedTransactions()` output matches `[...arr].sort(comparator)` for that order; original array unchanged |
| P2: Sort order persists through mutations | Random non-default sort order + random transaction to add or id to delete | `sortOrder` equals pre-mutation value after `addTransaction` / `deleteTransaction` |
| P3: Spending limit round-trip | Random positive float | `setSpendingLimit(v)` then `loadPreferences()` → `spendingLimit === v` |
| P4: Invalid limit rejected | Random non-positive numbers and non-numeric strings | `validateLimit(v)` returns `{ valid: false }` and `spendingLimit` is unchanged |
| P5: Highlight correctness | Random transaction arrays + random positive limit | `computeHighlights` returns empty set when total ≤ limit; returns correct suffix set when total > limit |
| P6: Clear limit removes highlights | Random transaction arrays + random positive limit | After `clearSpendingLimit()`, `spendingLimit === null`, storage key absent, `computeHighlights` returns empty set |
| P7: Theme toggle flips theme | Random starting theme | `toggleTheme()` results in opposite theme on `<html>` and in `theme` variable |
| P8: Toggle button label reflects opposite theme | Random theme | Button label/aria-label contains reference to the opposite theme |
| P9: Preference fallback | Random malformed strings for each preference key | `loadPreferences()` returns all three defaults |
| P10: Preference round-trip | Random valid preference triples | `savePreferences()` then `loadPreferences()` returns deeply equal values |

### Coverage Goals

- All `validateLimit` branches: unit + P4
- `getSortedTransactions` all four sort modes: unit + P1
- `computeHighlights` over/under/at-limit cases: unit + P5
- `loadPreferences` error paths: unit + P9
- Theme toggle and persistence: unit + P7, P10
- Spending limit persistence: P3, P10
- Sort order persistence through mutations: P2
