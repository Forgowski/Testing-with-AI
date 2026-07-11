import { test } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { InventoryPage } from '../src/pages/InventoryPage';
import { CartPage, CheckoutPage } from '../src/pages/CheckoutPage';
import { USERS, PASSWORD } from '../src/fixtures/users';

test.describe('Checkout - happy path', () => {
  test('full purchase flow completes successfully', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await login.goto();
    await login.login(USERS.standard, PASSWORD);

    await inventory.addProductToCartByName('Sauce Labs Backpack');
    await inventory.goToCart();

    await cart.expectItemCount(1);
    await cart.goToCheckout();

    await checkout.fillInfo('John', 'Doe', '00-001');
    await checkout.finishOrder();
    await checkout.expectOrderComplete();
  });

  test('missing checkout form data returns a validation error', async ({ page }) => {
    const login = new LoginPage(page);
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await login.goto();
    await login.login(USERS.standard, PASSWORD);
    await inventory.addProductToCartByName('Sauce Labs Backpack');
    await inventory.goToCart();
    await cart.goToCheckout();

    await checkout.continueButton.click();
    await checkout.expectValidationError('First Name is required');
  });
});
