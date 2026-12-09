import { test, expect } from '@playwright/test';
import { APIHelper, PRACTICAL2_BOOKING, getCredentials } from '../../utils/APIHelper';

/**
 * Practical 2: API Request Chaining - Create -> Read -> Auth -> Delete -> Verify delete.
 * bookingId and token are extracted from one response and reused in the next request.
 */
test.describe.serial('Practical 2 - Booking request chaining', () => {
  let bookingId: number;
  let token: string;

  test('Task 1 - Create a booking (POST /booking)', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.createBooking(PRACTICAL2_BOOKING);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.bookingid).toBeTruthy();
    expect(body.booking).toMatchObject(PRACTICAL2_BOOKING);

    bookingId = body.bookingid;
    console.log(`Generated booking ID: ${bookingId}`);
  });

  test('Task 2 - Retrieve booking details (GET /booking/{id})', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.getBookingById(bookingId);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.firstname).toBe('Script');
    expect(body.lastname).toBe('Execute');
    expect(body.totalprice).toBe(1200);
    expect(body.bookingdates.checkin).toBe('2026-01-10');
  });

  test('Task 3 - Generate auth token (POST /auth)', async ({ request }) => {
    const api = new APIHelper(request);
    const { username, password } = getCredentials(); // from .env / CI secrets
    const res = await api.createToken(username, password);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toBeTruthy();
    token = body.token;
    console.log('Auth token generated (value hidden for security)');
  });

  test('Task 4 - Delete the booking (DELETE /booking/{id} with Cookie token)', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.deleteBooking(bookingId, token);

    // restful-booker returns 201 Created for a successful delete (documented API behaviour)
    expect(res.status()).toBe(201);
    expect(await res.text()).toBe('Created');
  });

  test('Task 5 - Verify deletion (GET returns 404)', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.getBookingById(bookingId);
    expect(res.status()).toBe(404);
    console.log(`Booking ${bookingId} confirmed deleted (404 Not Found)`);
  });
});
