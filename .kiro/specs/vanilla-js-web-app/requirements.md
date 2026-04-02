# Requirements Document

## Introduction

A vanilla JavaScript expense tracker web app that lets users log transactions by name, amount, and category, view a running total balance, and visualize spending distribution through a pie chart. All data is persisted client-side using the browser's Local Storage API. The app runs as a single HTML page with no backend, no build tools, and no test setup required.

## Glossary

- **App**: The vanilla JavaScript expense tracker web application
- **Transaction**: A single spending record consisting of a name, amount, and category
- **Category**: A fixed label used to group transactions — one of: Food, Transport, Fun
- **Balance**: The sum of all transaction amounts currently stored
- **Storage**: The browser's Local Storage API used to persist all transaction data client-side
- **Chart**: A pie chart rendered using Chart.js showing spending distribution by category
- **Transaction_List**: The scrollable UI component that displays all saved transactions

---

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to fill in a form with a name, amount, and category to add a transaction, so that I can record my spending quickly.

#### Acceptance Criteria

1. THE App SHALL provide a form with three fields: Item Name (text), Amount (numeric), and Category (select with options: Food, Transport, Fun).
2. WHEN the user submits the form with all three fields filled and a valid positive numeric amount, THE App SHALL add the transaction to Storage and re-render the Transaction_List, Balance, and Chart.
3. IF the user submits the form with any field empty, THEN THE App SHALL display an inline validation error and prevent the transaction from being saved.
4. IF the user submits the form with a non-positive or non-numeric amount, THEN THE App SHALL display an inline validation error and prevent the transaction from being saved.
5. WHEN a transaction is saved successfully, THE App SHALL clear all form fields.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my transactions, so that I can review what I have recorded.

#### Acceptance Criteria

1. THE App SHALL display all saved transactions in a scrollable list showing the item name, amount, and category for each entry.
2. WHEN the user clicks the delete control on a transaction entry, THE App SHALL remove that transaction from Storage and re-render the Transaction_List, Balance, and Chart.
3. WHEN no transactions have been saved, THE App SHALL display an empty-state message in the Transaction_List.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total balance at the top of the page, so that I always know my current spending total.

#### Acceptance Criteria

1. THE App SHALL display the total Balance at the top of the page, calculated as the sum of all transaction amounts in Storage.
2. WHEN a transaction is added or deleted, THE App SHALL recalculate and re-render the Balance without requiring a page reload.

---

### Requirement 4: Visual Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand how my money is distributed.

#### Acceptance Criteria

1. THE App SHALL render a pie chart using Chart.js showing the total amount spent per category (Food, Transport, Fun).
2. WHEN a transaction is added or deleted, THE App SHALL update the Chart to reflect the current category totals.
3. WHEN no transactions exist, THE App SHALL display an empty-state message in place of the Chart.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between sessions, so that I don't lose my data when I close the browser.

#### Acceptance Criteria

1. THE App SHALL serialize all transactions to JSON and write them to Storage on every add or delete operation.
2. WHEN the App initializes, THE App SHALL read and deserialize all transactions from Storage and render the full UI state.
3. IF Storage is unavailable or returns malformed data, THEN THE App SHALL initialize with an empty transaction state and display a non-blocking warning message.
4. FOR ALL valid transaction data states, serializing then deserializing SHALL produce an equivalent data state (round-trip property).

---

### Requirement 6: Technical Constraints

**User Story:** As a developer, I want the app to use only vanilla JavaScript, HTML, and CSS with no backend, so that it is simple to run and maintain.

#### Acceptance Criteria

1. THE App SHALL be implemented using only vanilla JavaScript, HTML, and CSS with no JavaScript frameworks or backend services.
2. THE App SHALL use exactly one CSS file located inside the `css/` directory.
3. THE App SHALL use exactly one JavaScript file located inside the `js/` directory.
4. THE App SHALL function correctly in current stable versions of Chrome, Firefox, Edge, and Safari.

---

### Requirement 7: Non-Functional Requirements

**User Story:** As a user, I want the app to load fast and look clean, so that it is pleasant and easy to use.

#### Acceptance Criteria

1. THE App SHALL apply a clean, minimal visual design with a clear visual hierarchy and readable typography using a base font size no smaller than 14px.
2. WHEN the App is opened in a browser, THE App SHALL render the full UI without requiring any installation, build step, or test setup.
3. THE App SHALL apply a responsive layout that remains usable at viewport widths from 320px to 1920px.
