import { test, expect } from '@playwright/test';
import { APIHelper, PRACTICAL2_BOOKING } from '../../utils/APIHelper';

/**
 * Q1: Negative API tests + secure authentication handling.
 */
test.describe('Q1 - Negative API tests', () => {
  test('auth with wrong password returns "Bad credentials" and no token', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.createToken('admin', 'wrong-password');

    // restful-booker answers 200 with a reason instead of 401 - the body is what proves rejection
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.reason).toBe('Bad credentials');
    expect(body.token).toBeUndefined();
  });

  test('DELETE without a token is rejected with 403 Forbidden', async ({ request }) => {
    const api = new APIHelper(request);
    const created = await (await api.createBooking(PRACTICAL2_BOOKING)).json();

    const res = await api.deleteBooking(created.bookingid); // no Cookie header
    expect(res.status()).toBe(403);
    expect(res.statusText()).toBe('Forbidden');

    // booking must still exist
    expect((await api.getBookingById(created.bookingid)).status()).toBe(200);

    // clean up with a valid token
    const token = await api.getAuthToken();
    expect((await api.deleteBooking(created.bookingid, token)).status()).toBe(201);
  });

  test('DELETE with an invalid token is rejected with 403', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.deleteBooking(1, 'invalid-token-123');
    expect(res.status()).toBe(403);
  });

  test('GET a non-existent booking ID returns 404', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.getBookingById(999999999);
    expect(res.status()).toBe(404);
    expect(res.statusText()).toBe('Not Found');
  });

  test('GET with query params that match nobody returns an empty array', async ({ request }) => {
    const api = new APIHelper(request);
    const res = await api.getBookingIdsByName('NoSuchFirst', 'NoSuchLast');
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([]);
  });
});
