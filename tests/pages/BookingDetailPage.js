export class BookingDetailPage {
  constructor(page) {
    this.page = page;
    this.breadcrumbRef = page.locator('nav span.font-mono');
    this.cancelBtn = page.getByRole('button', { name: 'Cancel Booking' });
    this.confirmDialogYes = page.locator('#confirm-dialog-yes');
    this.checkRefundBtn = page.locator('#check-refund-btn');
  }

  /** Clicks Cancel Booking and confirms in the dialog. */
  async cancel() {
    await this.cancelBtn.click();
    await this.page.getByText('Cancel this booking?').waitFor({ state: 'visible' });
    await this.confirmDialogYes.click();
  }
}
