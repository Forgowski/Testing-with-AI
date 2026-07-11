import { test } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { USERS, PASSWORD } from '../src/fixtures/users';

test.describe('Login', () => {
  test('standard user logs in successfully', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(USERS.standard, PASSWORD);
    await login.expectLoggedIn();
  });

  test('locked out user sees an error message', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(USERS.lockedOut, PASSWORD);
    await login.expectLoginError('Sorry, this user has been locked out');
  });

  test('empty login fields return a validation error', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.loginButton.click();
    await login.expectLoginError('Username is required');
  });

  test('wrong password returns an error', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(USERS.standard, 'wrong_password_123');
    await login.expectLoginError('do not match any user');
  });
});
