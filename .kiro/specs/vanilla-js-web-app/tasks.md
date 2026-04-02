# Implementation Plan: Vanilla JS Expense Tracker

## Overview

Implement the expense tracker as three files (`index.html`, `css/styles.css`, `js/app.js`) using vanilla JavaScript, HTML, and CSS. All logic lives in `app.js`, Chart.js is loaded via CDN, and data is persisted to Local Storage.

## Tasks

- [x] 1. Create `index.html` with page structure and CDN scripts
  - Add `<header>` with balance display element
  - Add `<main>` with `#form-section`, `#list-section`, and `#chart-section`
  - Include Chart.js CDN `<script>` tag
  - Include `<link>` to `css/styles.css` and `<script>` to `js/app.js`
  - _Requirements: 1.1, 3.1, 4.1, 6.1, 6.2, 6.3_

- [x] 2. Create `css/styles.css` with responsive layout and visual design
  - Style header, form, transaction list, and chart sections
  - Make transaction list scrollable
  - Apply responsive layout (320px–1920px), base font ≥ 14px
  - _Requirements: 2.1, 7.1, 7.3_

- [x] 3. Implement core data and storage functions in `js/app.js`
  - [x] 3.1 Implement `loadFromStorage` and `saveToStorage`
    - `saveToStorage`: `JSON.stringify` → `localStorage.setItem`
    - `loadFromStorage`: `localStorage.getItem` → `JSON.parse`, catch errors, return `[]` and show warning banner on failure
    - _Requirements: 5.1, 5.2, 5.3_

  - [ ]* 3.2 Write property test for serialization round-trip (Property 8)
    - **Property 8: Serialization round-trip**
    - **Validates: Requirements 5.4**

- [x] 4. Implement form validation and transaction mutation
  - [x] 4.1 Implement `validateForm(name, amount, category)`
    - Return `{ valid, errors }` — reject empty name, non-positive/non-numeric amount, invalid category
    - _Requirements: 1.3, 1.4_

  - [ ]* 4.2 Write property test for invalid input rejection (Property 2)
    - **Property 2: Invalid input is rejected**
    - **Validates: Requirements 1.3, 1.4**

  - [x] 4.3 Implement `addTransaction(name, amount, category)`
    - Generate id via `Date.now().toString()`, push to `transactions`, call `saveToStorage`, call `render`, clear form fields
    - _Requirements: 1.2, 1.5, 5.1_

  - [ ]* 4.4 Write property test for valid transaction add round-trip (Property 1)
    - **Property 1: Valid transaction add round-trip**
    - **Validates: Requirements 1.2, 5.1**

  - [ ]* 4.5 Write property test for form cleared after submission (Property 3)
    - **Property 3: Form is cleared after successful submission**
    - **Validates: Requirements 1.5**

  - [x] 4.6 Implement `deleteTransaction(id)`
    - Filter `transactions` by id, call `saveToStorage`, call `render`
    - _Requirements: 2.2, 5.1_

  - [ ]* 4.7 Write property test for delete removes transaction (Property 5)
    - **Property 5: Delete removes transaction from storage**
    - **Validates: Requirements 2.2**

- [x] 5. Checkpoint — Ensure storage and mutation logic is correct
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement render functions
  - [x] 6.1 Implement `renderBalance()`
    - Sum all `transactions[].amount`, update balance DOM element
    - _Requirements: 3.1, 3.2_

  - [ ]* 6.2 Write property test for balance equals sum of amounts (Property 6)
    - **Property 6: Balance equals sum of amounts**
    - **Validates: Requirements 3.1, 3.2**

  - [x] 6.3 Implement `renderList()`
    - Clear and rebuild transaction list; show empty-state message when array is empty
    - Each entry shows name, amount, category, and a delete button wired to `deleteTransaction`
    - _Requirements: 2.1, 2.2, 2.3_

  - [ ]* 6.4 Write property test for list renders all transactions (Property 4)
    - **Property 4: List renders all transactions**
    - **Validates: Requirements 2.1**

  - [x] 6.5 Implement `renderChart()`
    - Aggregate amounts per category (Food, Transport, Fun)
    - Destroy existing Chart.js instance if present, create new `Chart` of type `pie`
    - If `window.Chart` is absent, show fallback message in chart container
    - Show empty-state message when no transactions exist
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ]* 6.6 Write property test for chart data equals category totals (Property 7)
    - **Property 7: Chart data equals category totals**
    - **Validates: Requirements 4.1, 4.2**

- [x] 7. Implement `init()` and wire form submit handler
  - Call `loadFromStorage` to populate `transactions`, call `render`
  - Attach `submit` event listener to form: call `validateForm`, show errors or call `addTransaction`
  - Call `init()` at the bottom of `app.js`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 5.2_

- [ ] 8. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties across randomly generated inputs
- The app must work by opening `index.html` directly in a browser with no build step
