# Requirements Document

## Introduction

Add a "Set Limit" button to the Spending Limit section of the expense tracker. Currently the section contains only a number input (`#limit-input`) whose value is saved on the `change` event (i.e. when focus leaves the field). This creates a poor user experience because there is no explicit confirmation action. The new button gives users a clear, intentional way to apply or clear the spending limit.

All changes must remain within the existing single-file architecture: `index.html`, `css/styles.css`, and `js/app.js`.

## Glossary

- **App**: The vanilla JavaScript expense tracker web application
- **Spending_Limit**: A user-defined positive numeric threshold for total spending
- **Limit_Input**: The existing `<input type="number" id="limit-input">` where the user types a spending limit value
- **Set_Limit_Button**: The new `<button id="set-limit-btn">` that the user clicks to confirm and apply the value in Limit_Input
- **Storage**: The browser's Local Storage API used to persist data client-side
- **Highlight**: The visual treatment (red border / background tint via `.tx-over-limit`) applied to transaction list items that push the running total over the Spending_Limit
- **Error_Message**: The inline validation feedback shown in `#error-limit` beneath the Limit_Input

---

## Requirements

### Requirement 1: Set Limit Button Presence

**User Story:** As a user, I want a clearly labelled button next to the spending limit input, so that I know how to confirm and save my limit.

#### Acceptance Criteria

1. THE App SHALL render a Set_Limit_Button labelled "Set Limit" adjacent to the Limit_Input inside the `#limit-section`.
2. THE Set_Limit_Button SHALL be visible and interactive at all viewport widths from 320 px to 1920 px.
3. THE Set_Limit_Button SHALL have an accessible label that communicates its purpose to assistive technologies.

---

### Requirement 2: Applying a Spending Limit via the Button

**User Story:** As a user, I want to click "Set Limit" to save my spending limit, so that I have explicit control over when the limit is applied.

#### Acceptance Criteria

1. WHEN the user clicks the Set_Limit_Button and the Limit_Input contains a valid positive numeric value, THE App SHALL store the Spending_Limit in Storage and re-render the transaction list with updated Highlight state.
2. WHEN the user clicks the Set_Limit_Button and the Limit_Input contains a valid positive numeric value, THE App SHALL clear any existing Error_Message.
3. IF the user clicks the Set_Limit_Button and the Limit_Input contains a non-positive or non-numeric value, THEN THE App SHALL display an inline Error_Message in `#error-limit` and leave the previous Spending_Limit unchanged.
4. WHEN the user clicks the Set_Limit_Button and the Limit_Input is empty, THE App SHALL clear the Spending_Limit from Storage, remove all Highlight styles, and clear any existing Error_Message.

---

### Requirement 3: Keyboard Accessibility

**User Story:** As a user, I want to confirm my spending limit by pressing Enter in the input field, so that I can use the feature without a mouse.

#### Acceptance Criteria

1. WHEN the user presses the Enter key while the Limit_Input is focused, THE App SHALL behave identically to clicking the Set_Limit_Button.

---

### Requirement 4: Input Field Behaviour Change

**User Story:** As a developer, I want the limit to be saved only on explicit confirmation, so that partially typed values do not trigger premature saves or validation errors.

#### Acceptance Criteria

1. THE App SHALL NOT save or validate the Spending_Limit on the `change` or `input` events of the Limit_Input; saving and validation SHALL occur only when the Set_Limit_Button is activated or Enter is pressed in the Limit_Input.
2. WHILE the user is typing in the Limit_Input without having confirmed, THE App SHALL display no Error_Message and SHALL NOT modify the stored Spending_Limit.

---

### Requirement 5: Persistence and Restore

**User Story:** As a user, I want my spending limit to be restored when I reload the page, so that I do not have to re-enter it every session.

#### Acceptance Criteria

1. WHEN the App initializes and a Spending_Limit is stored in Storage, THE App SHALL populate the Limit_Input with the stored value and apply the corresponding Highlight state.
2. FOR ALL valid positive numeric Spending_Limit values, clicking Set_Limit_Button then reloading the page SHALL restore the Limit_Input to that same value (round-trip property).

---

### Requirement 6: Technical Constraints

**User Story:** As a developer, I want the button to be implemented within the existing architecture, so that no new dependencies or files are introduced.

#### Acceptance Criteria

1. THE App SHALL implement the Set_Limit_Button using only vanilla JavaScript, HTML, and CSS with no additional libraries or frameworks.
2. THE App SHALL continue to use exactly one CSS file (`css/styles.css`) and exactly one JavaScript file (`js/app.js`).
3. THE App SHALL remain functional in current stable versions of Chrome, Firefox, Edge, and Safari after the button is added.
