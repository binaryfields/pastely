# Screen-reader checklist

A manual check that complements the automated axe suite (`e2e/a11y.spec.ts`). axe verifies roles, names, contrast and structure. It can't verify what a screen reader actually announces, or whether a control is usable without sight. Run this checklist before a release, and always after changing a control listed here.

The **language picker** is the gate from the decision record (PRD §7.1.2, safeguard 1). If it fails on two or more of the setups below, replace only that control with React Aria's `ComboBox` inside `shared/ui`.

## Setups

Run each section on at least the first two setups. The third covers mobile.

| #   | Screen reader | Browser           | Platform                        |
| --- | ------------- | ----------------- | ------------------------------- |
| 1   | VoiceOver     | Safari            | macOS                           |
| 2   | NVDA          | Firefox or Chrome | Windows                         |
| 3   | VoiceOver     | Safari            | iOS (phone width, below 640 px) |

Use the seeded data or any snippet. Sign in as a user who owns at least one snippet.

## 1. Language picker (`/new`, C-2) — the gate

| Step                             | Expected                                                                                                        | VO/Safari | NVDA | iOS |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------- | ---- | --- |
| Tab to the picker                | Announced as a collapsed combo box (or pop-up button) labeled "Language", with the current value ("Plain text") |           |      |     |
| Press Enter or Space             | Expands; focus moves into the search field; the list is announced with its item count                           |           |      |     |
| Type "type"                      | The filtered options are announced, or announced on arrow; "TypeScript" is reachable                            |           |      |     |
| Arrow Down and Up                | Each option is announced by name; the selected option says "selected"                                           |           |      |     |
| Press Enter on "TypeScript"      | The list closes; focus returns to the picker; the new value "TypeScript" is announced                           |           |      |     |
| Press Esc while open             | The list closes without changing the value; focus returns to the picker                                         |           |      |     |
| Type a word that matches nothing | "No language found." is announced                                                                               |           |      |     |

**Pass:** every row behaves as expected, or the deviation is cosmetic (for example, wording differs but name, state, and value are all conveyed).

## 2. Expiry choice (`/new`, C-15)

| Step               | Expected                                                                                            | VO/Safari | NVDA | iOS |
| ------------------ | --------------------------------------------------------------------------------------------------- | --------- | ---- | --- |
| Tab into the group | Announced as a radio group "Expires after", then "1 week, radio button, checked, 2 of 5"            |           |      |     |
| Arrow Right        | Moves to and selects "1 month"; the publish panel's expiry date updates (not necessarily announced) |           |      |     |
| Tab                | Leaves the group in one step (one tab stop for the whole group)                                     |           |      |     |

## 3. Editor and publishing (`/new`, C-4, C-8a)

| Step                             | Expected                                                                         | VO/Safari | NVDA | iOS |
| -------------------------------- | -------------------------------------------------------------------------------- | --------- | ---- | --- |
| Focus the content field          | Label "Content" and the hint "Tab indents · Esc, then Tab, leaves" are announced |           |      |     |
| Press Tab inside the field       | Inserts spaces; focus stays in the field                                         |           |      |     |
| Press Esc, then Tab              | Focus leaves the field                                                           |           |      |     |
| Submit an empty form             | Each field error is announced and associated with its field                      |           |      |     |
| Leave the page with text entered | A confirmation dialog appears and is announced                                   |           |      |     |

## 4. Snippet page (`/s/:id`, R-6, R-7, R-9, R-14)

| Step                  | Expected                                                                                                              | VO/Safari | NVDA | iOS |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- | --------- | ---- | --- |
| Like button           | "Like 3 likes, toggle button, not pressed"; after activating: "Liked 4 likes, pressed"                                |           |      |     |
| Copy                  | A "Copied" message is announced (toast live region)                                                                   |           |      |     |
| Code block            | Code is read without line numbers in between                                                                          |           |      |     |
| Delete (owner)        | An alert dialog opens with the title and description announced; focus is trapped; Cancel returns focus to the trigger |           |      |     |
| Mobile "More actions" | The menu opens; items are announced as menu items; Esc closes it                                                      |           |      |     |

## 5. Explore (`/`, D-2, D-12, D-13)

| Step          | Expected                                                                                              | VO/Safari | NVDA | iOS |
| ------------- | ----------------------------------------------------------------------------------------------------- | --------- | ---- | --- |
| Sort buttons  | Announced as toggle buttons with pressed state ("Newest, pressed")                                    |           |      |     |
| Reverse order | Desktop: a switch with its state. Mobile: a toggle button whose name explains the reversed order      |           |      |     |
| Day headings  | "Today", "Yesterday" are navigable as headings, followed by the count ("5 snippets")                  |           |      |     |
| Peek          | "Peek at <title>, button, collapsed"; after activating, "expanded", and the preview is reachable next |           |      |     |
| Change page   | Focus moves to the "Explore" heading                                                                  |           |      |     |

## 6. Accounts and global (A-2, A-3, A-10, A-12, G-7)

| Step                                   | Expected                                                                             | VO/Safari | NVDA | iOS |
| -------------------------------------- | ------------------------------------------------------------------------------------ | --------- | ---- | --- |
| Sign in with a wrong password          | "Incorrect email or password." is announced as an alert                              |           |      |     |
| Register with a taken email            | The email error and the "Sign in instead" link are announced                         |           |      |     |
| Type a short password                  | The live hint ("Use at least 8 characters (5 so far).") is announced politely        |           |      |     |
| Arrive at `/login?next=/new`           | The context notice ("Sign in to publish…") is read before the heading                |           |      |     |
| Go offline (devtools or airplane mode) | The offline banner is announced as a status message                                  |           |      |     |
| Skip link                              | The first Tab shows "Skip to content"; activating it moves focus to the main content |           |      |     |

## Recording results

Copy the tables into the pull request or release notes, and mark each cell **pass**, **fail**, or **cosmetic**, with a short note for anything that isn't a pass. Open an issue for every failure. A language-picker failure on two setups triggers the React Aria swap described above.
