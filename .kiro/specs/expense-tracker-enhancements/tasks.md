# Implementation Plan: Expense Tracker Enhancements

## Overview

Incrementally add sort, spending limit highlight, and dark/light mode to the existing vanilla JS expense tracker. All changes are confined to `index.html`, `css/styles.css`, and `js/app.js`.

## Tasks

- [x] 1. Migrate CSS colours to custom properties and add dark theme tokens
  - Replace all hard-coded colour values in `css/styles.css` with CSS custom properties defined on `:root`
  - Add a `[data-theme="dark"]` block with dark-mode overrides for every token
  - Add `.tx-over-limit` highlight class using a custom property token
  - _Requirements: 3.2, 3.6, 5.1, 5.2_

- [x] 2. Add HTML controls for sort, spending limit, and theme toggle
  - [x] 2.1 Add `#theme-toggle` button to the `<header>` in `index.html`
    - Button must carry an accessible label indicating the theme that will be applied on click
    - _Requirements: 3.1, 3.7_
  - [x] 2.2 Add `.list-controls` wrapper with `#sort-control` `<select>` above `#transaction-list` in `index.html`
    - Options: Default, Amount (low → high), Amount (high → low), Category (A–Z)
    - _Requirements: 1.1, 1.4_
  - [x] 2.3 Add `#limit-section` `<section>` with `#limit-input` and `#error-limit` to `<main>` in `index.html`
    - _Requirements: 2.1_

- [x] 3. Implement state variables, storage keys, and preference helpers in `js/app.js`
  - [x] 3.1 Add module-level state variables `sortOrder`, `spendingLimit`, `theme` with their defaults
    - _Requirements: 1.4, 2.1, 3.4, 4.1_
  - [x] 3.2 Implement `savePreferences()` — writes all three preference keys to localStorage
    - _Requirements: 4.1_
  - [x] 3.3 Implement `loadPreferences()` — reads all three keys, falls back to defaults on missing/malformed data
    - _Requirements: 4.2, 4.3_
  - [ ]* 3.4 Write property test for preference round-trip (Property 10)
    - **Property 10: Preference round-trip**
    - **Validates: Requirements 4.4, 3.3, 2.8, 4.1, 4.2**
  - [ ]* 3.5 Write property test for preference fallback on bad storage data (Property 9)
    - **Property 9: Preference fallback to defaults on bad storage data**
    - **Validates: Requirements 4.3**

- [x] 4. Implement theme toggle
  - [x] 4.1 Implement `applyTheme(t)` — sets/removes `data-theme="dark"` on `<html>` and updates `#theme-toggle` label
    - _Requirements: 3.2, 3.7_
  - [x] 4.2 Implement `toggleTheme()` — flips `theme`, calls `applyTheme` and `savePreferences`
    - Wire `#theme-toggle` click event in `init()`
    - _Requirements: 3.1, 3.2, 3.3_
  - [ ]* 4.3 Write property test for theme toggle flips theme (Property 7)
    - **Property 7: Theme toggle flips theme**
    - **Validates: Requirements 3.2**
  - [ ]* 4.4 Write property test for toggle button label reflects opposite theme (Property 8)
    - **Property 8: Theme toggle button label reflects opposite theme**
    - **Validates: Requirements 3.7**

- [ ] 5. Checkpoint — Ensure theme switching works end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement sort control
  - [x] 6.1 Implement `getSortedTransactions()` — returns a sorted shallow copy of `transactions` based on `sortOrder`; never mutates the original array
    - _Requirements: 1.2, 1.5, 1.6, 1.7_
  - [x] 6.2 Wire `#sort-control` change event in `init()` to update `sortOrder`, call `savePreferences`, and call `render()`
    - _Requirements: 1.2, 1.3_
  - [x] 6.3 Restore `#sort-control` selected value from `sortOrder` during `init()`
    - _Requirements: 1.4, 4.2_
  - [ ]* 6.4 Write property test for sort correctness (Property 1)
    - **Property 1: Sort correctness**
    - **Validates: Requirements 1.2, 1.5, 1.6, 1.7**
  - [ ]* 6.5 Write property test for sort order persists through mutations (Property 2)
    - **Property 2: Sort order persists through mutations**
    - **Validates: Requirements 1.3**

- [x] 7. Implement spending limit
  - [x] 7.1 Implement `validateLimit(value)` — returns `{ valid, error }` for the limit input
    - _Requirements: 2.3_
  - [x] 7.2 Implement `computeHighlights(sorted)` — walks sorted array accumulating running total; returns a `Set` of ids to highlight
    - _Requirements: 2.4, 2.5_
  - [x] 7.3 Implement `setSpendingLimit(value)` and `clearSpendingLimit()` — parse, validate, store, re-render; show `#error-limit` on invalid input
    - _Requirements: 2.2, 2.3, 2.6_
  - [x] 7.4 Wire `#limit-input` change/input event in `init()`; restore `#limit-input` value from `spendingLimit` during `init()`
    - _Requirements: 2.7, 2.8_
  - [ ]* 7.5 Write property test for spending limit storage round-trip (Property 3)
    - **Property 3: Spending limit storage round-trip**
    - **Validates: Requirements 2.2**
  - [ ]* 7.6 Write property test for invalid limit rejected (Property 4)
    - **Property 4: Invalid limit is rejected**
    - **Validates: Requirements 2.3**
  - [ ]* 7.7 Write property test for highlight correctness (Property 5)
    - **Property 5: Highlight correctness**
    - **Validates: Requirements 2.4, 2.5**
  - [ ]* 7.8 Write property test for clearing the limit removes all highlights (Property 6)
    - **Property 6: Clearing the limit removes all highlights**
    - **Validates: Requirements 2.6**

- [x] 8. Update `renderList()` to use sorted and highlighted data
  - Modify `renderList()` to call `getSortedTransactions()` and `computeHighlights()`, applying `tx-over-limit` class to highlighted items
  - _Requirements: 1.2, 2.4, 2.5, 2.7_

- [x] 9. Update `init()` to load and apply all preferences before first render
  - Call `loadPreferences()` then `applyTheme(theme)` before the first `render()` call
  - _Requirements: 3.5, 4.2, 4.3_

- [-] 10. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use [fast-check](https://github.com/dubzzz/fast-check) with a minimum of 100 iterations each
- `getSortedTransactions()` must never mutate the `transactions` array — only operate on a shallow copy
