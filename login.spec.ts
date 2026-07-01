import { expect, test } from '@playwright/test';
import { LoginPage } from './LoginPage';
import { DashboardPage } from './DashboardPage';

test('user can log in and see create new post button', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);

  await loginPage.Maps();
  await loginPage.submitLogin('test@example.com', 'password123');

  await expect(dashboardPage.createNewPostButton).toBeVisible();
});
