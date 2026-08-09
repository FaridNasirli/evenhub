import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { EventsPage } from './pages/EventsPage';
import { BookingFormPage } from './pages/BookingFormPage';
import { BookingsPage } from './pages/BookingsPage';
import { BookingDetailPage } from './pages/BookingDetailPage';

const BASE_URL = 'https://eventhub.rahulshettyacademy.com';
const USER_EMAIL = 'rahulshetty1@gmail.com';
const USER_PASSWORD = 'Magiclife1!';
const CUSTOMER = { name: 'Test User', email: 'testuser@example.com', phone: '9876543210' };

/**
 * Logs in, clears any existing bookings, and books the first available event.
 * Returns { eventTitle, bookingRef } read from the live confirmation card.
 */
async function loginAndBookOneEvent(page) {
  const loginPage = new LoginPage(page);
  await loginPage.goto(BASE_URL);
  await loginPage.login(USER_EMAIL, USER_PASSWORD);
  await expect(page.getByRole('link', { name: /Browse Events/i }).first()).toBeVisible();

  const bookingsPage = new BookingsPage(page);
  await bookingsPage.goto(BASE_URL);
  await bookingsPage.clearAll();

  const eventsPage = new EventsPage(page);
  await eventsPage.goto(BASE_URL);
  const eventTitle = await eventsPage.bookFirstAvailable();
  await expect(page).toHaveURL(/\/events\/\d+/);

  const bookingForm = new BookingFormPage(page);
  await bookingForm.fillAndSubmit(CUSTOMER);
  const bookingRef = await bookingForm.confirmedRef();

  return { eventTitle, bookingRef };
}

test.describe('Booking Flow — Core E2E (docs/test-strategy.md: TC-001, TC-002, TC-003)', () => {

  // TC-001 ─────────────────────────────────────────────────────────────────────
  test('TC-001: booking card appears on the bookings list with correct data', async ({ page }) => {
    // -- Step 1: Login, reset state, book one event --
    const { eventTitle, bookingRef } = await loginAndBookOneEvent(page);

    // -- Step 2: Navigate to /bookings --
    const bookingsPage = new BookingsPage(page);
    await bookingsPage.goto(BASE_URL);

    // -- Step 3: Assert the booking card shows event title, ref, and status --
    const card = bookingsPage.cardWithRef(bookingRef);
    await expect(card).toBeVisible();
    await expect(card).toContainText(eventTitle);
    await expect(card).toContainText('confirmed');
  });

  // TC-002 ─────────────────────────────────────────────────────────────────────
  test('TC-002: booking detail page renders event, customer, and payment sections', async ({ page }) => {
    // -- Step 1: Login, reset state, book one event --
    const { eventTitle, bookingRef } = await loginAndBookOneEvent(page);

    // -- Step 2: Go to bookings list and open detail view --
    const bookingsPage = new BookingsPage(page);
    await bookingsPage.goto(BASE_URL);
    await bookingsPage.cardWithRef(bookingRef).getByRole('link', { name: 'View Details' }).click();
    await expect(page).toHaveURL(/\/bookings\/\d+/);

    // -- Step 3: Assert breadcrumb ref, and each detail section --
    const detailPage = new BookingDetailPage(page);
    await expect(detailPage.breadcrumbRef).toContainText(bookingRef);

    await expect(page.getByText('Event Details')).toBeVisible();
    await expect(page.getByText(eventTitle).first()).toBeVisible();

    await expect(page.getByText('Customer Details')).toBeVisible();
    await expect(page.getByText(CUSTOMER.name)).toBeVisible();

    await expect(page.getByText('Payment Summary')).toBeVisible();
    await expect(page.getByText('Total Paid')).toBeVisible();

    await expect(detailPage.checkRefundBtn).toBeVisible();
  });

  // TC-003 ─────────────────────────────────────────────────────────────────────
  test('TC-003: cancelling a booking shows confirmation, toast, and removes it from the list', async ({ page }) => {
    // -- Step 1: Login, reset state, book one event --
    const { bookingRef } = await loginAndBookOneEvent(page);

    // -- Step 2: Navigate to the booking's detail page --
    const bookingsPage = new BookingsPage(page);
    await bookingsPage.goto(BASE_URL);
    await bookingsPage.cardWithRef(bookingRef).getByRole('link', { name: 'View Details' }).click();
    await expect(page).toHaveURL(/\/bookings\/\d+/);

    // -- Step 3: Cancel via the confirmation dialog --
    const detailPage = new BookingDetailPage(page);
    await detailPage.cancel();

    // -- Step 4: Assert redirect, success toast, and empty list --
    await expect(page).toHaveURL(`${BASE_URL}/bookings`);
    await expect(page.getByText('Booking cancelled successfully')).toBeVisible();
    await expect(page.getByText('No bookings yet')).toBeVisible();
  });

});
