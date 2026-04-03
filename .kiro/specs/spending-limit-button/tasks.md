# Implementation Plan: Spending Limit Button

## Overview

Add a "Set Limit" button to `#limit-section`, wire it with an Enter-key shortcut, remove the existing `change` listener, and style the input+button row — all within `index.html`, `css/styles.css`, and `js/app.js`.

## Tasks

- [x] 1. Update `index.html` — add the Set Limit button
  - Inside `#limit-section > .form-group`, wrap `#limit-input` and the new `<button id="set-limit-btn">` in a `<div class="limit-input-row">`
  - Button must have `type="button"`, `id="set-limit-btn"`, `aria-label="Apply spending limit"`, and visible text "Set Limit"
  - Keep `<span class="error-msg" id="error-limit">` outside the wrapper row, directly under it
  - _Requirements: 1.1, 1.3, 6.1_

- [x] 2. Update `css/styles.css` — style the input+button row
  - Add `.limit-input-row` flex rule (`display:flex; gap:0.5rem; align-items:center`)
  - Add `min-width:0` on `.limit-input-row input` to prevent flex overflow
  - Add `#set-limit-btn` styles reusing `--color-btn-primary`, `--color-btn-primary-hover`, and `--color-btn-primary-text` custom properties
  - Add `:hover` and `:active` states matching the existing submit button pattern
  - _Requirements: 1.2, 6.1_

  - [ ]* 2.1 Verify button renders correctly at 320 px and 1920 px viewport widths
    - Confirm no overflow or wrapping issues at narrow viewport
    - _Requirements: 1.2_

- [x] 3. Update `js/app.js` — wire button and Enter key, remove `change` listener
  - Add `applyLimitFromInput()` function that reads `limitInput.value.trim()`, calls `clearSpendingLimit()` on empty, or `setSpendingLimit(val)` otherwise
  - Attach `click` listener on `#set-limit-btn` → `applyLimitFromInput`
  - Attach `keydown` listener on `#limit-input` → call `applyLimitFromInput()` when `e.key === 'Enter'` (with `e.preventDefault()`)
  - Remove the existing `change` listener on `#limit-input` inside `init()`
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 4.1, 4.2_

  - [ ]* 3.1 Write property test — Property 1: Valid limit click stores value and clears error
    - Use `fc.float({ min: 0.01, max: 1e6 })` to generate valid positive values
    - Assert `localStorage` contains the value under `expense-tracker-spending-limit` and `#error-limit` is empty
    - **Property 1: Valid limit click stores value and clears error**
    - **Validates: Requirements 2.1, 2.2**

  - [ ]* 3.2 Write property test — Property 2: Invalid input shows error and preserves previous limit
    - Use `fc.oneof(fc.constant('0'), fc.constant('-5'), fc.string())` filtered to non-positive/non-numeric values
    - Assert `#error-limit` is non-empty and `localStorage` value is unchanged
    - **Property 2: Invalid input shows error and preserves previous limit**
    - **Validates: Requirements 2.3**

  - [ ]* 3.3 Write property test — Property 3: Enter key is equivalent to button click
    - For arbitrary input values, assert that pressing Enter produces the same `localStorage` state and `#error-limit` content as clicking the button
    - **Property 3: Enter key is equivalent to button click**
    - **Validates: Requirements 3.1**

  - [ ]* 3.4 Write property test — Property 4: `change`/`input` events do not trigger save or validation
    - Use `fc.string()` to generate arbitrary values, fire `change` and `input` events without confirming
    - Assert `localStorage` is unchanged and `#error-limit` is empty
    - **Property 4: change and input events do not trigger save or validation**
    - **Validates: Requirements 4.1, 4.2**

- [ ] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Verify persistence and restore behaviour
  - Confirm `init()` still populates `#limit-input` from `localStorage` on load and applies highlight state
  - _Requirements: 5.1_

  - [ ]* 5.1 Write property test — Property 5: Init restores stored limit to input
    - Use `fc.float({ min: 0.01 })` to seed `localStorage` before calling `init()`
    - Assert `#limit-input` value matches the seeded value after `init()` completes
    - **Property 5: Init restores stored limit to input**
    - **Validates: Requirements 5.1**

  - [ ]* 5.2 Write property test — Property 6: Round-trip persistence
    - Use `fc.float({ min: 0.01 })` → set via button → re-run `init()` → assert `#limit-input` value matches
    - **Property 6: Round-trip persistence**
    - **Validates: Requirements 5.2**

- [ ] 6. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests require `fast-check`: `npm install --save-dev fast-check`
- Each property test should set up a fresh jsdom DOM in `beforeEach` and reset module state between runs (use Vitest module mocking or re-invoke `init()` on a clean DOM)
- All changes are confined to `index.html`, `css/styles.css`, and `js/app.js` — no new files or dependencies beyond the test library
