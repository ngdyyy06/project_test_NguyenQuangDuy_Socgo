import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest, ApiError } from '../src/services/apiClient.js';
import { getTrips, getTripById } from '../src/services/tripService.js';
import { getBookings, getBookingById, createBooking, cancelBooking } from '../src/services/bookingService.js';
import validateBooking from '../src/utils/bookingValidation.js';

test('API client serialize JSON, method, headers và signal', async (context) => {
    const controller = new AbortController();
    const mocked = context.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, data: { id: 'server-id' } }, { status: 201 }));
    assert.deepEqual(await createBooking({ tripId: 'R01', quantity: 1, customerName: 'An' }, { signal: controller.signal }), { id: 'server-id' });
    const [url, options] = mocked.mock.calls[0].arguments;
    assert.match(url, /\/api\/bookings$/);
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.equal(JSON.parse(options.body).quantity, 1);
    assert.equal(options.signal, controller.signal);
});

test('tất cả service dùng đúng endpoint, encode query/path', async (context) => {
    const mocked = context.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, data: [] }));
    await getTrips('Hải Phòng & R01');
    await getTripById('R/01');
    await getBookings();
    await getBookingById('a/b');
    await cancelBooking('a/b');
    const calls = mocked.mock.calls.map((call) => call.arguments);
    assert.equal(new URL(calls[0][0]).searchParams.get('keyword'), 'Hải Phòng & R01');
    assert.match(calls[1][0], /\/trips\/R%2F01$/);
    assert.match(calls[2][0], /\/bookings$/);
    assert.match(calls[3][0], /\/bookings\/a%2Fb$/);
    assert.equal(calls[4][1].method, 'DELETE');
});

test('HTTP 409 giữ message và status để UI đồng bộ ghế', async (context) => {
    context.mock.method(globalThis, 'fetch', async () => Response.json({ success: false, message: 'Không đủ ghế' }, { status: 409 }));
    await assert.rejects(apiRequest('/bookings'), { name: 'ApiError', status: 409, message: 'Không đủ ghế' });
});

test('network error được chuyển thành thông báo dễ hiểu', async (context) => {
    context.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
    await assert.rejects(apiRequest('/trips'), (error) => error instanceof ApiError && error.status === 0 && error.message.includes('Backend'));
});

test('AbortError được giữ nguyên, không biến thành lỗi kết nối', async (context) => {
    const error = new DOMException('Aborted', 'AbortError');
    context.mock.method(globalThis, 'fetch', async () => { throw error; });
    await assert.rejects(apiRequest('/trips'), (result) => result === error);
});

test('response không JSON và contract không hợp lệ', async (context) => {
    const mocked = context.mock.method(globalThis, 'fetch', async () => new Response('<html>Error</html>', { status: 502 }));
    await assert.rejects(apiRequest('/trips'), { status: 502 });
    mocked.mock.mockImplementation(async () => Response.json({ success: true }));
    await assert.rejects(apiRequest('/trips'), { name: 'ApiError', status: 200 });
});

const trip = { id: 'R04', availableSeats: 8 };
test('frontend validation giữ quy tắc tối đa 4, tên Việt và số nguyên', () => {
    const form = { tripId: 'R04', customerName: ' Nguyễn Văn An ', quantity: '4' };
    assert.deepEqual(validateBooking(form, trip), {});
    for (const quantity of ['', '0', '-1', '1.5', '5', 'Infinity', '9007199254740992']) {
        assert.ok(validateBooking({ ...form, quantity }, trip).quantity);
    }
    for (const customerName of ['', ' ', 'A', 'An1', 'An@', 'A'.repeat(101)]) {
        assert.ok(validateBooking({ ...form, customerName }, trip).customerName);
    }
    assert.ok(validateBooking(form, { ...trip, availableSeats: 2 }).quantity);
    assert.ok(validateBooking(form, { ...trip, availableSeats: 0 }).tripId);
    assert.ok(validateBooking(form, undefined).tripId);
});
