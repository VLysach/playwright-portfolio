# Playwright TodoMVC QA Automation Pet Project

This is a QA Automation pet project built with **Playwright + TypeScript** for the public TodoMVC demo application:

https://demo.playwright.dev/todomvc/

The goal of the project is to demonstrate a practical end-to-end testing approach: clean Page Object Model structure, stable user-facing locators, independent test scenarios, visual evidence in reports, and CI execution through GitHub Actions.

## What Was Built

This project started as a simple login automation exercise and was then migrated to the TodoMVC application. During the migration, the old login/dashboard Page Objects were removed and replaced with a focused `TodoPage` object that models user behavior on the TodoMVC page.

Current automation covers the main TodoMVC user flows:

- Creating a single todo and validating its name.
- Creating multiple todos and validating that all expected items are present.
- Deleting a todo.
- Marking a todo as completed.
- Returning a completed todo back to active.
- Editing a todo name and verifying persistence after page reload.
- Deleting a todo by clearing all characters from its name.
- Validating that a very long todo name does not overflow outside the todo item boundaries.
- Capturing a screenshot after every test and attaching it to the Playwright report.

## Tech Stack

- **Playwright Test** for browser automation and assertions.
- **TypeScript** for type safety and maintainable test code.
- **Page Object Model** for separating page interactions from test scenarios.
- **GitHub Actions** for CI execution.
- **HTML Playwright Report** for readable test results, screenshots, and trace attachments.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── playwright.yml
├── tests/
│   └── todo.spec.ts
├── TodoPage.ts
├── playwright.config.ts
├── package.json
├── package-lock.json
└── README.md
```

## Page Object Model

The main Page Object is `TodoPage.ts`.

It contains locators for the key TodoMVC elements:

- Todo input field.
- Todo items list.
- Toggle complete checkbox.
- Delete button.
- Filter links: `All`, `Active`, `Completed`.
- Todo text label for layout validation.

It also exposes high-level methods that describe user actions:

- `addTodo(text: string)`
- `markTodoAsCompleted(index: number)`
- `markTodoAsActive(index: number)`
- `deleteTodo(index: number)`
- `editTodo(index: number, text: string)`
- `filterTodos(status: 'All' | 'Active' | 'Completed')`
- `getTodoText(index: number)`

This keeps tests readable and avoids duplicating low-level locator logic across scenarios.

## Locator Strategy

The project intentionally uses modern, user-facing Playwright locators where possible:

- `getByPlaceholder('What needs to be done?')`
- `getByTestId('todo-item')`
- `getByLabel('Toggle Todo')`
- `getByLabel('Delete')`
- `getByRole('link', { name: 'All' })`
- `getByRole('link', { name: 'Active' })`
- `getByRole('link', { name: 'Completed' })`

This makes the tests closer to real user interaction and generally more resilient than CSS/XPath selectors tied to implementation details.

## Test Design Decisions

### Independent Scenarios

Important behaviors are split into separate tests instead of being packed into one long scenario.

This is intentional. If deleting a todo fails, tests for creating multiple todos or returning a completed todo back to active can still run independently. This gives clearer failure reports and makes debugging easier.

### Explicit Setup Logging

For scenarios that depend on several created todos, the test logs the actual number of created items:

```text
Expected to create 5 todos. Actual todos count: 5
Delete test setup: expected 5 todos. Actual todos count: 5
```

This helps quickly understand whether a failure happened during setup or during the behavior under test.

### Soft Assertion in Setup

The delete test uses a soft assertion for setup validation:

```ts
await expect.soft(todoPage.todoItems, 'Delete test setup should create 5 todos').toHaveCount(5);
```

This allows the test to report the setup issue clearly while still attempting the main delete action. It is useful when diagnosing whether the primary feature or the test setup is responsible for a failure.

### Screenshots After Every Test

The test suite uses `test.afterEach()` to attach a full-page screenshot after every test:

```ts
test.afterEach(async ({ page }, testInfo) => {
  await testInfo.attach('test-final-state', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
});
```

This gives visual evidence for passed and failed scenarios directly inside the Playwright HTML report.

## Test Scenarios

### Create Todo

Creates a todo named `Buy milk` and verifies that the first item displays the same text.

### Create Multiple Todos

Creates five todos and checks both:

- The total count is `5`.
- The displayed names match the expected list.

### Delete Todo

Creates five todos, deletes one item, and verifies that:

- The list count becomes `4`.
- The remaining item names are correct.

### Return Completed Todo To Active

Creates several todos, marks one as completed, switches to the `Completed` filter, then returns it to active and verifies that:

- The item appears again under `Active`.
- No items remain under `Completed`.

### Edit Todo And Verify Persistence

Creates two todos, edits the first one using double click on the todo text, reloads the page, and verifies:

- The first todo keeps the edited name.
- The second todo remains unchanged.

### Clear Todo Name

Creates a todo, edits its name to an empty string, and verifies that the task is deleted. This covers the TodoMVC behavior where an empty edited title removes the item.

### Long Todo Name Layout

Creates a todo with a very long name and validates that the text stays within the todo item boundaries using element bounding boxes. This is a simple visual/layout validation example beyond basic functional checks.

## Playwright Configuration

The project uses `playwright.config.ts`.

Important settings:

- `testDir: './tests'`
- `baseURL: 'https://demo.playwright.dev/todomvc/'`
- `reporter: 'html'`
- `trace: 'on-first-retry'`
- Browser projects:
  - Chromium
  - Firefox
  - WebKit

Because `baseURL` is configured, tests can open the app with:

```ts
await page.goto('');
```

## How To Run Locally

Install dependencies:

```bash
npm ci
```

Install Playwright browsers:

```bash
npx playwright install
```

Run all tests:

```bash
npx playwright test
```

Run only TodoMVC tests:

```bash
npx playwright test tests/todo.spec.ts
```

Run one specific test by name:

```bash
npx playwright test tests/todo.spec.ts -g "should delete todo when user removes all characters from its name"
```

Open the HTML report:

```bash
npx playwright show-report
```

## CI/CD

GitHub Actions workflow is located at:

```text
.github/workflows/playwright.yml
```

The workflow runs automatically on every push to the `main` branch.

CI steps:

1. Checkout repository.
2. Setup Node.js.
3. Install dependencies with `npm ci`.
4. Install Playwright browsers with system dependencies.
5. Run Playwright tests.
6. Upload `playwright-report/` as a downloadable artifact.

The report upload runs with `if: always()`, so the Playwright report is available even when tests fail.

## Why This Project Is Useful For Recruiters

This repository demonstrates more than basic record-and-playback automation. It shows that the test suite was designed with maintainability and debugging in mind:

- Page Object Model is used to keep tests clean.
- Locators are user-facing and accessible where possible.
- Test cases are separated by behavior to avoid one failure blocking unrelated validation.
- Reports include screenshots after every test.
- CI is configured to run tests automatically on push.
- The suite covers both happy paths and edge cases.
- Layout validation is included for long text behavior.
- Test logs explain setup state for easier failure analysis.

## Possible Next Improvements

Potential improvements for a larger production-style framework:

- Add `npm` scripts such as `test`, `test:headed`, and `report`.
- Move test data into fixtures.
- Add custom fixtures for `TodoPage` creation.
- Add tags such as `@smoke`, `@regression`, and `@visual`.
- Configure screenshots/videos/traces differently for CI and local runs.
- Add ESLint and Prettier.
- Add a short pull request checklist for test contributions.

## Current Status

The suite has been verified locally across:

- Chromium
- Firefox
- WebKit

At the time of writing, the TodoMVC spec passes successfully across all configured browser projects.
