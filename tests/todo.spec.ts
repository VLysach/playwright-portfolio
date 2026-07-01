import { expect, test } from '@playwright/test';
import { TodoPage } from '../TodoPage';

const todoNames = [
  'Create test plan',
  'Write Playwright tests',
  'Review report',
  'Fix flaky test',
  'Push changes',
];

async function createTodos(todoPage: TodoPage, names: string[]): Promise<void> {
  for (const todoName of names) {
    await todoPage.addTodo(todoName);
  }
}

test.afterEach(async ({ page }, testInfo) => {
  await testInfo.attach('test-final-state', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
});

test('should create a todo with correct name', async ({ page }) => {
  const todoPage = new TodoPage(page);
  const todoName = 'Buy milk';

  await page.goto('');
  await todoPage.addTodo(todoName);

  await expect(todoPage.todoItems.first()).toHaveText(todoName);
});

test('should create multiple todos', async ({ page }) => {
  const todoPage = new TodoPage(page);

  await page.goto('');
  await createTodos(todoPage, todoNames);

  const createdTodosCount = await todoPage.todoItems.count();
  console.log(`Expected to create 5 todos. Actual todos count: ${createdTodosCount}`);

  await expect(todoPage.todoItems, 'Expected exactly 5 todos to be created').toHaveCount(5);
  await expect(todoPage.todoItems).toHaveText(todoNames);
});

test('should delete a todo', async ({ page }) => {
  const todoPage = new TodoPage(page);

  await page.goto('');
  await createTodos(todoPage, todoNames);

  const createdTodosCount = await todoPage.todoItems.count();
  console.log(`Delete test setup: expected 5 todos. Actual todos count: ${createdTodosCount}`);
  await expect.soft(todoPage.todoItems, 'Delete test setup should create 5 todos').toHaveCount(5);

  await todoPage.deleteTodo(2);

  await expect(todoPage.todoItems).toHaveCount(4);
  await expect(todoPage.todoItems).toHaveText([
    'Create test plan',
    'Write Playwright tests',
    'Fix flaky test',
    'Push changes',
  ]);
});

test('should return completed todo to active', async ({ page }) => {
  const todoPage = new TodoPage(page);

  await page.goto('');
  await createTodos(todoPage, ['Create test plan', 'Write Playwright tests', 'Review report']);

  await todoPage.markTodoAsCompleted(0);

  await todoPage.filterTodos('Completed');
  await expect(todoPage.todoItems).toHaveText(['Create test plan']);

  await todoPage.markTodoAsActive(0);

  await todoPage.filterTodos('Active');
  await expect(todoPage.todoItems).toHaveText([
    'Create test plan',
    'Write Playwright tests',
    'Review report',
  ]);

  await todoPage.filterTodos('Completed');
  await expect(todoPage.todoItems).toHaveCount(0);
});

test('should persist edited todo name after page reload', async ({ page }) => {
  const todoPage = new TodoPage(page);
  const originalFirstTodoName = 'Create draft';
  const originalSecondTodoName = 'Review draft';
  const editedFirstTodoName = 'Create final draft';

  await page.goto('');
  await createTodos(todoPage, [originalFirstTodoName, originalSecondTodoName]);

  await todoPage.editTodo(0, editedFirstTodoName);
  await page.reload();

  await expect(todoPage.todoItems).toHaveText([
    editedFirstTodoName,
    originalSecondTodoName,
  ]);
});

test('should delete todo when user removes all characters from its name', async ({ page }) => {
  const todoPage = new TodoPage(page);
  const todoName = 'Task to clear';

  await page.goto('');
  await todoPage.addTodo(todoName);

  await expect(todoPage.todoItems).toHaveCount(1);

  await todoPage.editTodo(0, '');

  await expect(todoPage.todoItems).toHaveCount(0);
});

test('should keep a long todo name inside todo item boundaries', async ({ page }) => {
  const todoPage = new TodoPage(page);
  const longTodoName = [
    'Prepare a detailed regression checklist for the TodoMVC migration',
    'including creation editing deletion filtering completion persistence',
    'and visual layout validation across supported desktop browsers',
  ].join(' ');

  await page.goto('');
  await todoPage.addTodo(longTodoName);

  await expect(todoPage.todoItems.first()).toHaveText(longTodoName);

  const todoItemBox = await todoPage.todoItems.first().boundingBox();
  const todoTextBox = await todoPage.getTodoText(0).boundingBox();

  expect(todoItemBox, 'Todo item boundary should be visible').not.toBeNull();
  expect(todoTextBox, 'Todo text boundary should be visible').not.toBeNull();

  const allowedLayoutTolerance = 1;

  expect(
    todoTextBox!.x,
    'Long todo text should not overflow past the left boundary',
  ).toBeGreaterThanOrEqual(todoItemBox!.x - allowedLayoutTolerance);
  expect(
    todoTextBox!.x + todoTextBox!.width,
    'Long todo text should not overflow past the right boundary',
  ).toBeLessThanOrEqual(todoItemBox!.x + todoItemBox!.width + allowedLayoutTolerance);
});
