# Design Document: Vanilla JS Expense Tracker

## Overview

A single-page expense tracker built with vanilla JavaScript, HTML, and CSS. Users can log transactions (name, amount, category), view a running total balance, and see a Chart.js pie chart of spending by category. All data is persisted client-side via the Local Storage API. No build tools, no frameworks, no backend.

The app is structured as three files:
- `index.html` — markup and Chart.js CDN script tag
- `css/styles.css` — all styling
- `js/app.js` — all application logic

## Architecture

The app follows a simple unidirectional data flow:

```
User Action → State Mutation → Storage Write → Re-render UI
```

All state lives in a single in-memory array (`transactions`). Every mutation (add/delete) writes the full array to Local Storage as JSON, then calls a top-level `render()` function that repaints the transaction list, balance, and chart from scratch.

```mermaid
flowchart TD
    A[Page Load] --> B[loadFromStorage]
    B --> C[render]
    C --> D[renderBalance]
    C --> E[renderList]
    C --> F[renderChart]

    G[Form Submit] --> H{Validate}
    H -- invalid --> I[Show inline error]
    H -- valid --> J[addTransaction]
    J --> K[saveToStorage]
    K --> C

    L[Delete Click] --> M[deleteTransaction]
    M --> K
```

## Components and Interfaces

### HTML Structure

```
index.html
├── <header>  — Balance display
├── <main>
│   ├── #form-section  — Input form
│   ├── #list-section  — Transaction list
│   └── #chart-section — Pie chart canvas
```

### JavaScript Modules (within app.js)

All functions are module-scoped (wrapped in an IIFE or using ES module syntax is not required — plain top-level functions are fine since there is one JS file).

| Function | Responsibility |
|---|---|
| `init()` | Entry point — loads storage, calls render |
| `render()` | Calls renderBalance, renderList, renderChart |
| `renderBalance()` | Sums all amounts, updates DOM |
| `renderList()` | Clears and rebuilds the transaction list |
| `renderChart()` | Destroys and recreates the Chart.js instance |
| `addTransaction(name, amount, category)` | Validates, pushes to array, saves, renders |
| `deleteTransaction(id)` | Filters array by id, saves, renders |
| `saveToStorage()` | JSON.stringify → localStorage.setItem |
| `loadFromStorage()` | localStorage.getItem → JSON.parse, with error handling |
| `validateForm(name, amount, category)` | Returns `{ valid, errors }` |
| `showErrors(errors)` | Renders inline error messages in the form |
| `clearErrors()` | Removes all inline error messages |

### Chart.js Integration

Chart.js is loaded via CDN in `index.html`. A single `Chart` instance is stored in a module-level variable. On every render, the existing instance is destroyed (`chart.destroy()`) and a new one is created from current data. This avoids animation/state bugs from updating datasets in place.

## Data Models

### Transaction Object

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  name: string,      // item name, non-empty
  amount: number,    // positive number
  category: string   // "Food" | "Transport" | "Fun"
}
```

### Storage Schema

Key: `"expense-tracker-transactions"`  
Value: JSON array of Transaction objects

```json
[
  { "id": "1720000000000", "name": "Lunch", "amount": 12.5, "category": "Food" },
  { "id": "1720000001000", "name": "Bus", "amount": 2.0, "category": "Transport" }
]
```

### Validation Rules

| Field | Rule |
|---|---|
| name | Non-empty after trim |
| amount | Parseable as a number AND > 0 |
| category | One of: "Food", "Transport", "Fun" |

### Chart Data Shape (passed to Chart.js)

```js
{
  labels: ["Food", "Transport", "Fun"],
  datasets: [{
    data: [totalFood, totalTransport, totalFun],
    backgroundColor: ["#f97316", "#3b82f6", "#a855f7"]
  }]
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction add round-trip

*For any* valid transaction (non-empty name, positive numeric amount, valid category), adding it via `addTransaction` should result in that transaction being present in the array returned by `loadFromStorage`, with matching name, amount, and category.

**Validates: Requirements 1.2, 5.1**

### Property 2: Invalid input is rejected

*For any* form submission where at least one field is empty, or the amount is non-positive or non-numeric, `validateForm` should return `valid: false` and the transactions array should remain unchanged.

**Validates: Requirements 1.3, 1.4**

### Property 3: Form is cleared after successful submission

*For any* valid transaction submission, after `addTransaction` completes, all form input values should be empty strings.

**Validates: Requirements 1.5**

### Property 4: List renders all transactions

*For any* array of transactions in storage, the rendered transaction list DOM should contain exactly as many entries as there are transactions, each showing the correct name, amount, and category.

**Validates: Requirements 2.1**

### Property 5: Delete removes transaction from storage

*For any* non-empty transaction array, deleting any transaction by its id should result in that id no longer appearing in the array returned by `loadFromStorage`, and the list length decreasing by exactly one.

**Validates: Requirements 2.2**

### Property 6: Balance equals sum of amounts

*For any* array of transactions, the value rendered in the balance display should equal the arithmetic sum of all transaction amounts (or zero for an empty array).

**Validates: Requirements 3.1, 3.2**

### Property 7: Chart data equals category totals

*For any* array of transactions, the data array passed to Chart.js should have each category's value equal to the sum of amounts for transactions in that category.

**Validates: Requirements 4.1, 4.2**

### Property 8: Serialization round-trip

*For any* valid array of transaction objects, `JSON.parse(JSON.stringify(transactions))` should produce a deeply equal array with the same ids, names, amounts, and categories.

**Validates: Requirements 5.4**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| `localStorage` unavailable (e.g., private browsing, quota exceeded) | `loadFromStorage` catches the exception, returns `[]`, app shows a non-blocking warning banner |
| Malformed JSON in storage | `JSON.parse` throws; caught in `loadFromStorage`, returns `[]`, warning shown |
| Empty/whitespace name | `validateForm` returns error; inline message shown, no storage write |
| Non-positive or non-numeric amount | `validateForm` returns error; inline message shown, no storage write |
| Chart.js not loaded (CDN failure) | `renderChart` checks for `window.Chart`; if absent, shows a fallback message in the chart container |
| Delete on non-existent id | `filter` produces no change; storage and UI remain consistent |

All errors are handled defensively — the app never throws an uncaught exception to the user.

## Testing Strategy

Because this app has no build tooling or test setup by requirement, the testing strategy is designed to be runnable with zero configuration using a CDN-loaded test library (e.g., loading `fast-check` and a minimal assertion helper via `<script>` tags in a `test.html` file, or using a simple Node.js script if the developer chooses to run tests outside the browser).

### Unit Tests

Unit tests cover specific examples, edge cases, and error conditions in the pure logic functions (`validateForm`, `loadFromStorage` error paths, balance calculation, chart data aggregation).

Examples:
- `validateForm("", 10, "Food")` → `{ valid: false }`
- `validateForm("Lunch", -5, "Food")` → `{ valid: false }`
- `validateForm("Lunch", 10, "Food")` → `{ valid: true }`
- `loadFromStorage` with malformed JSON → returns `[]`
- Balance of empty array → `0`
- Chart data with no transactions → all zeros

### Property-Based Tests

Property tests use [fast-check](https://github.com/dubzzz/fast-check) to verify universal properties across randomly generated inputs. Each test runs a minimum of 100 iterations.

Each test is tagged with a comment in the format:
`// Feature: vanilla-js-web-app, Property N: <property text>`

| Property | Test Description |
|---|---|
| Property 1 | Generate random valid transactions, add each, verify storage contains it |
| Property 2 | Generate invalid inputs (empty fields, bad amounts), verify `validateForm` rejects all |
| Property 3 | Generate valid submissions, verify all form fields are empty string after add |
| Property 4 | Generate random transaction arrays, render list, verify DOM entry count and content |
| Property 5 | Generate non-empty arrays, delete a random entry, verify it is absent and length is n-1 |
| Property 6 | Generate random transaction arrays, verify `computeBalance` equals `array.reduce((s,t) => s + t.amount, 0)` |
| Property 7 | Generate random transaction arrays, verify `computeChartData` sums match per-category filter+sum |
| Property 8 | Generate random transaction arrays, verify `JSON.parse(JSON.stringify(arr))` deep-equals original |

### Coverage Goals

- All `validateForm` branches covered by unit + property tests
- `loadFromStorage` error path covered by unit test
- `addTransaction` / `deleteTransaction` covered by property tests 1 and 5
- Balance and chart aggregation covered by properties 6 and 7
- Serialization round-trip covered by property 8
