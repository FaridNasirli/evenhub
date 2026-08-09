export class EventsPage {
  constructor(page) {
    this.page = page;
    this.eventCards = page.getByTestId('event-card');
  }

  async goto(baseUrl) {
    await this.page.goto(`${baseUrl}/events`);
  }

  bookableCard() {
    return this.eventCards.filter({ hasNotText: 'Sold Out' }).first();
  }

  /**
   * Clicks "Book Now" on the first non-sold-out event card.
   * Returns the event's title, captured before navigating away.
   */
  async bookFirstAvailable() {
    const card = this.bookableCard();
    await card.waitFor({ state: 'visible' });
    const eventTitle = (await card.locator('h3').textContent())?.trim() ?? '';
    await card.getByTestId('book-now-btn').click();
    return eventTitle;
  }
}
