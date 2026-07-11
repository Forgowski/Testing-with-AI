import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { InventoryPage } from '../src/pages/InventoryPage';
import { USERS, PASSWORD } from '../src/fixtures/users';

test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(USERS.standard, PASSWORD);
  });

  test('adding a product increases the cart counter', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addProductToCartByName('Sauce Labs Backpack');
    await inventory.expectCartCount(1);
  });

  test('adding several products sums up correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addProductToCartByName('Sauce Labs Backpack');
    await inventory.addProductToCartByName('Sauce Labs Bike Light');
    await inventory.expectCartCount(2);
  });

  test('removing a product decreases the cart counter', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addProductToCartByName('Sauce Labs Backpack');
    await inventory.removeProductFromCartByName('Sauce Labs Backpack');
    await inventory.expectCartCount(0);
  });

  test('sorting from lowest to highest price works correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('lohi');
    const prices = await inventory.getAllPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorting from highest to lowest price works correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('hilo');
    const prices = await inventory.getAllPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  });
});

test.describe('Cart - problem_user (deliberately demonstrates a real bug)', () => {
  /**
   * This test is deliberately failing - that's intentional.
   * Manually verified quirk of the "problem_user" account: after adding a
   * product to the cart from the product list, clicking "Remove" on that
   * same list does not actually remove it from the cart (the cart counter
   * doesn't change). Left in as demonstration material for the
   * ai-helpers/analyzeFailures.ts module - it shows how the AI
   * distinguishes a real product bug from a flaky test or environment issue.
   */
  test('removing a product via the Remove button does not work for problem_user', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);

    await login.goto();
    await login.login(USERS.problem, PASSWORD);

    await inventory.addProductToCartByName('Sauce Labs Backpack');
    await inventory.expectCartCount(1);

    await inventory.removeProductFromCartByName('Sauce Labs Backpack');
    await inventory.expectCartCount(0);
  });
});
