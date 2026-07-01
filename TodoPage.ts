import { type Locator, type Page } from '@playwright/test';

type TodoFilterStatus = 'All' | 'Active' | 'Completed';

export class TodoPage {
  readonly page: Page;
  readonly todoInput: Locator;
  readonly todoItems: Locator;
  readonly toggleCompleteCheckbox: Locator;
  readonly deleteButton: Locator;
  readonly allFilterLink: Locator;
  readonly activeFilterLink: Locator;
  readonly completedFilterLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.todoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.toggleCompleteCheckbox = page.getByLabel('Toggle Todo');
    this.deleteButton = page.getByLabel('Delete');
    this.allFilterLink = page.getByRole('link', { name: 'All' });
    this.activeFilterLink = page.getByRole('link', { name: 'Active' });
    this.completedFilterLink = page.getByRole('link', { name: 'Completed' });
  }

  async addTodo(text: string): Promise<void> {
    await this.todoInput.fill(text);
    await this.todoInput.press('Enter');
  }

  async markTodoAsCompleted(index: number): Promise<void> {
    await this.toggleCompleteCheckbox.nth(index).check();
  }

  async markTodoAsActive(index: number): Promise<void> {
    await this.toggleCompleteCheckbox.nth(index).click();
  }

  async deleteTodo(index: number): Promise<void> {
    const todoItem = this.todoItems.nth(index);

    await todoItem.hover();
    await todoItem.getByLabel('Delete').click();
  }

  async editTodo(index: number, text: string): Promise<void> {
    const todoItem = this.todoItems.nth(index);

    await todoItem.getByText(/.+/).dblclick();
    await todoItem.getByRole('textbox').fill(text);
    await todoItem.getByRole('textbox').press('Enter');
  }

  getTodoText(index: number): Locator {
    return this.todoItems.nth(index).locator('label');
  }

  async filterTodos(status: TodoFilterStatus): Promise<void> {
    const filters: Record<TodoFilterStatus, Locator> = {
      All: this.allFilterLink,
      Active: this.activeFilterLink,
      Completed: this.completedFilterLink,
    };

    await filters[status].click();
  }
}
