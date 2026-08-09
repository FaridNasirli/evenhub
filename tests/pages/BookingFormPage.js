export class BookingFormPage {
  constructor(page) {
    this.page = page;
    this.nameInput = page.getByLabel('Full Name');
    this.emailInput = page.locator('#customer-email');
    this.phoneInput = page.getByPlaceholder('+91 98765 43210');
    this.confirmBtn = page.locator('.confirm-booking-btn');
    this.bookingRef = page.locator('.booking-ref').first();
  }

  async fillAndSubmit({ name, email, phone }) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.phoneInput.fill(phone);
    await this.confirmBtn.click();
  }

  async confirmedRef() {
    await this.bookingRef.waitFor({ state: 'visible' });
    return (await this.bookingRef.textContent())?.trim() ?? '';
  }
}
