export class BookingsPage {
  constructor(page) {
    this.page = page;
    this.bookingCards = page.getByTestId('booking-card');
    this.clearAllBtn = page.getByRole('button', { name: /clear all bookings/i });
    this.emptyStateText = page.getByText('No bookings yet');
  }

  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/bookings`);
  }

  cardWithRef(ref) {
    return this.bookingCards.filter({ hasText: ref });
  }

  /** Clears all bookings for the current user. Safe to call when already empty. */
  async clearAll() {
    const alreadyEmpty = await this.emptyStateText.isVisible().catch(() => false);
    if (alreadyEmpty) return;

    this.page.once('dialog', (dialog) => dialog.accept());
    await this.clearAllBtn.click();
    await this.emptyStateText.waitFor({ state: 'visible' });
  }
}
