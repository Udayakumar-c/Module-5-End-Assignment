import { test, expect } from '@playwright/test';
import { APIHelper } from '../../utils/APIHelper';

/**
 * Practical 3 (Playwright mirror of the Postman request in /postman):
 * GET /booking?firstname=Mary&lastname=Ericssson
 * Note: restful-booker resets its data every ~10 minutes, so the array may be empty.
 * The test validates the response contract and that every returned booking matches the name.
 */
test('Practical 3 - GET /booking with firstname & lastname query params', async ({ request }) => {
  const api = new APIHelper(request);
  const firstname = 'Mary';
  const lastname = 'Ericssson'; // spelling exactly as given in the assignment sheet

  const res = await api.getBookingIdsByName(firstname, lastname);
  expect(res.status()).toBe(200);
  expect(res.url()).toContain(`firstname=${firstname}`);
  expect(res.url()).toContain(`lastname=${lastname}`);

  const ids: { bookingid: number }[] = await res.json();
  expect(Array.isArray(ids)).toBe(true);
  console.log(`Booking IDs for ${firstname} ${lastname}:`, ids.map((b) => b.bookingid));

  for (const { bookingid } of ids) {
    const detail = await (await api.getBookingById(bookingid)).json();
    expect(detail.firstname).toBe(firstname);
    expect(detail.lastname).toBe(lastname);
  }
});
