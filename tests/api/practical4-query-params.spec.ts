import { test, expect } from '@playwright/test';
import { APIHelper, BookingPayload, generateBookingData } from '../../utils/APIHelper';

/**
 * Practical 4: Create a booking with Faker data, then find it again with
 * GET /booking?firstname=..&lastname=.. and confirm the IDs match.
 */
test.describe.serial('Practical 4 - Create and retrieve booking IDs via query params', () => {
  const bookingData: BookingPayload = generateBookingData(); // Task 1
  let createdBookingId: number;

  test('Task 2 - Create booking (POST /booking)', async ({ request }) => {
    const api = new APIHelper(request);
    console.log('Request body:', JSON.stringify(bookingData, null, 2));

    const res = await api.createBooking(bookingData);

    expect(res.status()).toBe(200);
    expect(res.statusText()).toBe('OK');
    expect(res.headers()['content-type']).toContain('application/json');

    const body = await res.json();
    console.log('POST response:', JSON.stringify(body, null, 2));

    expect(typeof body.bookingid).toBe('number');
    expect(body.booking.firstname).toBe(bookingData.firstname);
    expect(body.booking.lastname).toBe(bookingData.lastname);
    expect(body.booking.bookingdates).toEqual(bookingData.bookingdates);

    createdBookingId = body.bookingid;
    console.log(`Created booking ID: ${createdBookingId}`);
  });

  test('Task 3 & 4 - Retrieve IDs by name and validate the created ID', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.getBookingIdsByName(bookingData.firstname, bookingData.lastname);

    expect(res.status()).toBe(200);
    expect(res.statusText()).toBe('OK');

    const body: { bookingid: number }[] = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);

    const ids = body.map((b) => b.bookingid);
    console.log(`Booking IDs for ${bookingData.firstname} ${bookingData.lastname}:`, ids);

    expect(ids).toContain(createdBookingId);
    console.log(`Match confirmed: GET result contains POST booking ID ${createdBookingId}`);
  });
});
