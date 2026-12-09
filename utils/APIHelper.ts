import { faker } from '@faker-js/faker';
import { APIRequestContext, APIResponse } from '@playwright/test';

/** Shape of a booking accepted by restful-booker POST /booking */
export type BookingPayload = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;  // YYYY-MM-DD
    checkout: string; // YYYY-MM-DD
  };
  additionalneeds: string;
};

/** Fixed booking used in Practical 2 (values from the assignment sheet) */
export const PRACTICAL2_BOOKING: BookingPayload = {
  firstname: 'Script',
  lastname: 'Execute',
  totalprice: 1200,
  depositpaid: true,
  bookingdates: { checkin: '2026-01-10', checkout: '2026-01-15' },
  additionalneeds: 'Breakfast',
};

/** Formats a Date as YYYY-MM-DD (the format restful-booker stores) */
function toIsoDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Practical 4 - Task 1: dynamic test data with Faker.
 * Name = random first/last, price = 1000..10000, deposit = true,
 * check-in = a future date, check-out = check-in + 1..10 days.
 */
export function generateBookingData(): BookingPayload {
  const checkin = faker.date.soon({ days: 60 });
  const checkout = new Date(checkin);
  checkout.setDate(checkout.getDate() + faker.number.int({ min: 1, max: 10 }));

  return {
    // alpha-only names avoid special characters (e.g. O'Neil) in query params
    firstname: faker.person.firstName().replace(/[^A-Za-z]/g, ''),
    lastname: faker.person.lastName().replace(/[^A-Za-z]/g, ''),
    totalprice: faker.number.int({ min: 1000, max: 10000 }),
    depositpaid: true,
    bookingdates: { checkin: toIsoDate(checkin), checkout: toIsoDate(checkout) },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Lunch', 'Dinner', 'Airport pickup']),
  };
}

/** Reads auth credentials from environment variables - never hard-coded */
export function getCredentials(): { username: string; password: string } {
  const username = process.env.API_USERNAME;
  const password = process.env.API_PASSWORD;
  if (!username || !password) {
    throw new Error('API_USERNAME / API_PASSWORD are not set. Copy .env.example to .env or set CI secrets.');
  }
  return { username, password };
}

/** Reusable API wrapper for restful-booker */
export class APIHelper {
  constructor(private readonly request: APIRequestContext) {}

  createBooking(body: BookingPayload): Promise<APIResponse> {
    return this.request.post('/booking', { data: body });
  }

  getBookingById(bookingId: number): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`);
  }

  getBookingIdsByName(firstname: string, lastname: string): Promise<APIResponse> {
    return this.request.get('/booking', { params: { firstname, lastname } });
  }

  createToken(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', { data: { username, password } });
  }

  /** restful-booker expects the token in a Cookie header: token=<value> */
  deleteBooking(bookingId: number, token?: string): Promise<APIResponse> {
    const headers: Record<string, string> = {};
    if (token) headers['Cookie'] = `token=${token}`;
    return this.request.delete(`/booking/${bookingId}`, { headers });
  }

  /** Convenience: create a token using env credentials and return the token string */
  async getAuthToken(): Promise<string> {
    const { username, password } = getCredentials();
    const res = await this.createToken(username, password);
    const body = await res.json();
    if (!body.token) throw new Error(`Auth failed: ${JSON.stringify(body)}`);
    return body.token as string;
  }
}
