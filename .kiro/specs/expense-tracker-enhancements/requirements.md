# Requirements Document

## Introduction

Three enhancements to the existing vanilla JavaScript expense tracker web app:

1. **Sort transactions** — users can sort the transaction list by amount (ascending/descending) or by category (alphabetical).
2. **Spending limit highlight** — users can set a total spending limit; transactions that push the running total over that limit are visually highlighted.
3. **Dark/light mode toggle** — users can switch between a dark and a light colour scheme; the preference is persisted across sessions.

All enhancements must remain within the existing single-file constraint: one HTML file, one CSS file (`css/styles.css`), one JS file (`js/app.js`). No build tools, no frameworks, no backend.

## Glossary

- **App**: The vanilla JavaScript expense tracker web application
- **Transaction**: A single spending record consisting of a name, amount, and category
- **Transaction_List**: The scrollable UI component that displays all saved transactions
- **Sort_Control**: The UI control (select or button group) that lets the user choose a sort order for the Transaction_List
- **Sort_Order**: The currently active sort criterion — one of: `default` (insertion order), `amount-asc`, `amount-desc`, `category-asc`
- **Spending_Limit**: A user-defined positive numeric threshold for total spending
- **Limit_Input**: The UI control where the user enters the Spending_Limit value
- **Over_Limit**: The state where the running total Balance exceeds the Spending_Limit
- **Highlight**: A distinct visual treatment (e.g. red border or background tint) applied to transaction list items that contribute to an Over_Limit state
- **Theme**: The active colour scheme — either `light` or `dark`
- **Theme_Toggle**: The UI control (button) that switches between light and dark Theme
- **Storage**: The browser's Local Storage API used to persist all data client-side
- **Balance**: The sum of all transaction amounts currently stored

---

## Requirements

### Requirement 1: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount or category, so that I can quickly find and compare entries.

#### Acceptance Criteria

1. THE App SHALL provide a Sort_Control that offers the following Sort_Order options: default (insertion order), amount ascending, amount descending, and category A–Z.
2. WHEN the user changes the Sort_Control, THE App SHALL re-render the Transaction_List in the selected Sort_Order without modifying the underlying stored transaction data.
3. WHILE a Sort_Order other than `default` is active, THE App SHALL maintain that Sort_Order when new transactions are added or existing transactions are deleted.
4. THE App SHALL default the Sort_Control to `default` (insertion order) on first load.
5. WHEN the Transaction_List is sorted by amount ascending, THE App SHALL display the transaction with the lowest amount first.
6. WHEN the Transaction_List is sorted by amount descending, THE App SHALL display the transaction with the highest amount first.
7. WHEN the Transaction_List is sorted by category A–Z, THE App SHALL display transactions ordered alphabetically by category name.

---

### Requirement 2: Spending Limit Highlight

**User Story:** As a user, I want to set a spending limit and see which transactions push me over it, so that I can identify where I am overspending.

#### Acceptance Criteria

1. THE App SHALL provide a Limit_Input field where the user can enter a positive numeric Spending_Limit.
2. WHEN the user enters a valid positive numeric value in the Limit_Input, THE App SHALL store the Spending_Limit in Storage and re-render the Transaction_List.
3. IF the user enters a non-positive or non-numeric value in the Limit_Input, THEN THE App SHALL display an inline validation error and leave the previous Spending_Limit unchanged.
4. WHILE a Spending_Limit is set and the Balance exceeds the Spending_Limit, THE App SHALL apply the Highlight style to every transaction list item whose cumulative running total (summed in the current Sort_Order from first to last) first causes the Balance to exceed the Spending_Limit, and to all subsequent items.
5. WHILE a Spending_Limit is set and the Balance does not exceed the Spending_Limit, THE App SHALL display no Highlight on any transaction list item.
6. WHEN the Spending_Limit is cleared (input emptied), THE App SHALL remove all Highlight styles and remove the Spending_Limit from Storage.
7. WHEN a transaction is added or deleted, THE App SHALL recalculate and re-apply the Highlight state based on the current Spending_Limit and Sort_Order.
8. WHEN the App initializes, THE App SHALL read the Spending_Limit from Storage and restore the Limit_Input value and Highlight state.

---

### Requirement 3: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light mode, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a Theme_Toggle button in the header that switches the Theme between `light` and `dark`.
2. WHEN the user activates the Theme_Toggle, THE App SHALL apply the selected Theme to the entire page immediately without a page reload.
3. THE App SHALL persist the user's Theme preference in Storage so that the same Theme is applied on the next page load.
4. WHEN the App initializes and no Theme preference is stored, THE App SHALL apply the `light` Theme by default.
5. WHEN the App initializes and a Theme preference is stored, THE App SHALL apply the stored Theme before the page is rendered to avoid a flash of the wrong Theme.
6. THE App SHALL ensure that all text, background, border, and interactive element colours in both Themes meet a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text (WCAG AA).
7. THE Theme_Toggle button SHALL display a visible label or icon that indicates the Theme that will be applied when clicked (i.e. shows "dark mode" icon when currently in light mode, and vice versa).

---

### Requirement 4: Persistence of Enhancement State

**User Story:** As a developer, I want all new UI state (sort order, spending limit, theme) to be persisted in Local Storage, so that the user's preferences survive page reloads.

#### Acceptance Criteria

1. THE App SHALL store the active Sort_Order, Spending_Limit, and Theme preference as separate keys in Storage.
2. WHEN the App initializes, THE App SHALL read all three preference values from Storage and restore the UI to the last saved state.
3. IF Storage is unavailable or returns malformed preference data, THEN THE App SHALL fall back to default values: Sort_Order `default`, no Spending_Limit, Theme `light`.
4. FOR ALL valid combinations of Sort_Order, Spending_Limit, and Theme, serializing then deserializing the preference values SHALL produce equivalent values (round-trip property).

---

### Requirement 5: Technical Constraints

**User Story:** As a developer, I want all enhancements to stay within the existing single-file architecture, so that the project remains simple to run and maintain.

#### Acceptance Criteria

1. THE App SHALL continue to be implemented using only vanilla JavaScript, HTML, and CSS with no JavaScript frameworks or backend services.
2. THE App SHALL continue to use exactly one CSS file (`css/styles.css`) and exactly one JavaScript file (`js/app.js`).
3. THE App SHALL remain functional in current stable versions of Chrome, Firefox, Edge, and Safari.
4. THE App SHALL remain usable at viewport widths from 320px to 1920px after all enhancements are applied.
