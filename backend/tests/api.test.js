import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';
import initialTrips from '../src/data/trips.js';
import { getTrips, getBookings, updateStore } from '../src/data/store.js';
import { validateBooking } from '../src/utils/bookingValidation.js';
import errorHandler from '../src/middlewares/errorHandler.js';

let server;
let baseUrl;
const validBooking = { tripId: 'R01', customerName: 'Nguyễn Văn An', quantity: 2 };

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(() => updateStore({ trips: initialTrips, bookings: [] }));
after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));

async function request(path, { method = 'GET', body, raw, headers = {} } = {}) {
    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: raw ?? (body === undefined ? undefined : JSON.stringify(body))
    });
    const json = await response.json();
    assert.equal(typeof json.success, 'boolean');
    if (!response.ok) {
        assert.equal(json.success, false);
        assert.equal(typeof json.message, 'string');
        assert.equal('stack' in json, false);
    }
    return { status: response.status, json, headers: response.headers };
}

test('health check và endpoint gốc', async () => {
    for (const path of ['/api/health', '/']) {
        const { status, json } = await request(path);
        assert.equal(status, 200);
        assert.equal(json.data.status, 'ok');
    }
});

test('GET toàn bộ chuyến', async () => {
    const { status, json } = await request('/api/trips');
    assert.equal(status, 200);
    assert.deepEqual(json.data, initialTrips);
});

for (const [keyword, ids] of [
    ['R01', ['R01']], ['r01', ['R01']], ['HẢI PHÒNG', ['R01']],
    ['Hải Phòng', ['R01']], ['hai phong', ['R01']], ['nam dinh', ['R04']],
    ['  HAI   PHONG  ', ['R01']], ['khongco', []], ['', initialTrips.map((trip) => trip.id)],
    ['   ', initialTrips.map((trip) => trip.id)], ['x'.repeat(100), []]
]) {
    test(`tìm kiếm ${JSON.stringify(keyword)}`, async () => {
        const { status, json } = await request(`/api/trips?${new URLSearchParams({ keyword })}`);
        assert.equal(status, 200);
        assert.deepEqual(json.data.map((trip) => trip.id), ids);
    });
}

for (const query of ['keyword=R01&keyword=R02', 'keyword[]=R01', 'keyword[name]=R01', `keyword=${'a'.repeat(101)}`]) {
    test(`query sai: ${query.slice(0, 50)}`, async () => {
        assert.equal((await request(`/api/trips?${query}`)).status, 400);
    });
}

test('GET chuyến theo ID chuẩn hóa và ID không tồn tại', async () => {
    assert.equal((await request('/api/trips/%20r01%20')).json.data.id, 'R01');
    assert.equal((await request('/api/trips/missing')).status, 404);
});

test('GET danh sách đơn rỗng và đơn không tồn tại', async () => {
    assert.deepEqual((await request('/api/bookings')).json.data, []);
    assert.equal((await request('/api/bookings/missing')).status, 404);
});

test('POST tạo đơn: UUID, thời gian, trim, tổng tiền server và giảm đúng ghế', async () => {
    const { status, json } = await request('/api/bookings', {
        method: 'POST', body: { ...validBooking, tripId: ' r01 ', customerName: ' Nguyễn Văn An ', totalPrice: 1, price: 1, tripName: 'Giả' }
    });
    assert.equal(status, 201);
    assert.match(json.data.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.equal(json.data.customerName, 'Nguyễn Văn An');
    assert.equal(json.data.totalPrice, 300000);
    assert.equal(json.data.tripName, initialTrips[0].name);
    assert.ok(Number.isFinite(Date.parse(json.data.createdAt)));
    assert.deepEqual((await request(`/api/bookings/${json.data.id}`)).json.data, json.data);
    assert.deepEqual((await request('/api/bookings')).json.data, [json.data]);
    const trips = (await request('/api/trips')).json.data;
    assert.equal(trips[0].availableSeats, 1);
    assert.deepEqual(trips.slice(1), initialTrips.slice(1));
});

const invalidInputs = [
    ['thiếu họ tên', { ...validBooking, customerName: undefined }],
    ['tên rỗng', { ...validBooking, customerName: '   ' }],
    ['tên sai kiểu', { ...validBooking, customerName: 23 }],
    ['tên một ký tự', { ...validBooking, customerName: 'A' }],
    ['tên quá dài', { ...validBooking, customerName: 'A'.repeat(101) }],
    ['tên chứa số', { ...validBooking, customerName: 'An 123' }],
    ['tên chứa ký tự đặc biệt', { ...validBooking, customerName: 'An<script>' }],
    ['thiếu tripId', { ...validBooking, tripId: undefined }],
    ['tripId rỗng', { ...validBooking, tripId: ' ' }],
    ['tripId sai kiểu', { ...validBooking, tripId: ['R01'] }],
    ['thiếu quantity', { ...validBooking, quantity: undefined }],
    ...[0, -1, 1.5, '2', true, false, [], {}, null, 5, Number.MAX_SAFE_INTEGER + 1].map((quantity) => [
        `quantity ${JSON.stringify(quantity)}`, { ...validBooking, quantity }
    ]),
    ['body rỗng', {}], ['body Array', []]
];

for (const [label, body] of invalidInputs) {
    test(`POST từ chối ${label}, không thay đổi store`, async () => {
        assert.equal((await request('/api/bookings', { method: 'POST', body })).status, 400);
        assert.deepEqual(getTrips(), initialTrips);
        assert.deepEqual(getBookings(), []);
    });
}

test('quantity NaN/Infinity không vượt qua kiểm tra trực tiếp', () => {
    for (const quantity of [NaN, Infinity, -Infinity]) {
        assert.throws(() => validateBooking({ ...validBooking, quantity }), { statusCode: 400 });
    }
});

test('ranh giới tên 2/100 ký tự và quantity 1/4', async () => {
    for (const [name, quantity] of [['An', 1], ['A'.repeat(100), 4]]) {
        assert.equal((await request('/api/bookings', { method: 'POST', body: { tripId: 'R04', customerName: name, quantity } })).status, 201);
    }
    const ids = getBookings().map((booking) => booking.id);
    assert.equal(new Set(ids).size, 2);
});

for (const [tripId, quantity, expectedStatus] of [['missing', 1, 404], ['R03', 1, 409], ['R01', 4, 409]]) {
    test(`nghiệp vụ ${tripId}/${quantity} trả ${expectedStatus}`, async () => {
        assert.equal((await request('/api/bookings', { method: 'POST', body: { ...validBooking, tripId, quantity } })).status, expectedStatus);
        assert.deepEqual(getTrips(), initialTrips);
        assert.deepEqual(getBookings(), []);
    });
}

for (const raw of ['{broken', 'null', 'true', '"abc"', '']) {
    test(`body JSON lỗi ${JSON.stringify(raw)}`, async () => {
        assert.equal((await request('/api/bookings', { method: 'POST', raw })).status, 400);
    });
}

test('body quá lớn và Content-Type không phải JSON', async () => {
    assert.equal((await request('/api/bookings', { method: 'POST', body: { ...validBooking, customerName: 'a'.repeat(11000) } })).status, 400);
    assert.equal((await request('/api/bookings', { method: 'POST', body: validBooking, headers: { 'Content-Type': 'text/plain' } })).status, 400);
});

test('DELETE hoàn ghế, đơn biến mất, hủy lần hai trả 404 và không hoàn thêm', async () => {
    const { json } = await request('/api/bookings', { method: 'POST', body: validBooking });
    const path = `/api/bookings/${json.data.id}`;
    const canceled = await request(path, { method: 'DELETE' });
    assert.equal(canceled.status, 200);
    assert.deepEqual(canceled.json.data, json.data);
    assert.deepEqual(getTrips(), initialTrips);
    assert.deepEqual(getBookings(), []);
    assert.equal((await request(path)).status, 404);
    assert.equal((await request(path, { method: 'DELETE' })).status, 404);
    assert.deepEqual(getTrips(), initialTrips);
});

test('DELETE đơn không tồn tại', async () => {
    assert.equal((await request('/api/bookings/missing', { method: 'DELETE' })).status, 404);
    assert.deepEqual(getTrips(), initialTrips);
});

test('hủy đơn bị mất trip trả 409 và không làm mất đơn', async () => {
    const { json } = await request('/api/bookings', { method: 'POST', body: validBooking });
    updateStore({ trips: [], bookings: [json.data] });
    assert.equal((await request(`/api/bookings/${json.data.id}`, { method: 'DELETE' })).status, 409);
    assert.deepEqual(getBookings(), [json.data]);
});

test('nhiều request tranh 2 ghế cuối: đúng hai thành công, không ghế âm', async () => {
    const results = await Promise.all(Array.from({ length: 6 }, () => request('/api/bookings', {
        method: 'POST', body: { ...validBooking, tripId: 'R05', quantity: 1 }
    })));
    assert.equal(results.filter((result) => result.status === 201).length, 2);
    assert.equal(results.filter((result) => result.status === 409).length, 4);
    assert.equal(getTrips().find((trip) => trip.id === 'R05').availableSeats, 0);
    assert.equal(getBookings().length, 2);
});

test('nhiều request hủy cùng đơn chỉ hoàn ghế một lần', async () => {
    const { json } = await request('/api/bookings', { method: 'POST', body: validBooking });
    const results = await Promise.all([1, 2, 3].map(() => request(`/api/bookings/${json.data.id}`, { method: 'DELETE' })));
    assert.deepEqual(results.map((result) => result.status).sort(), [200, 404, 404]);
    assert.deepEqual(getTrips(), initialTrips);
});

test('store trả bản sao và update thất bại không cập nhật một nửa', () => {
    const trips = getTrips();
    trips[0].availableSeats = 100;
    assert.deepEqual(getTrips(), initialTrips);
    assert.throws(() => updateStore({ trips, bookings: [() => {}] }));
    assert.deepEqual(getTrips(), initialTrips);
    assert.deepEqual(getBookings(), []);
});

test('API không tồn tại trả 404 JSON', async () => {
    assert.equal((await request('/api/missing')).status, 404);
});

test('CORS trả origin Frontend và preflight DELETE', async () => {
    const origin = process.env.CLIENT_URL || 'http://localhost:5173';
    assert.equal((await request('/api/trips', { headers: { Origin: origin } })).headers.get('access-control-allow-origin'), origin);
    const response = await fetch(`${baseUrl}/api/bookings/test`, {
        method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'DELETE' }
    });
    assert.equal(response.status, 204);
    assert.match(response.headers.get('access-control-allow-methods'), /DELETE/);
});

test('error handler: 500 che thông tin và headersSent chuyển next', (context) => {
    const log = context.mock.method(console, 'error', () => {});
    let status;
    let json;
    const res = { headersSent: false, status(code) { status = code; return this; }, json(body) { json = body; } };
    const error = new Error('Tên khách hàng bí mật');
    errorHandler(error, { method: 'POST' }, res, () => assert.fail('Không được next'));
    assert.equal(status, 500);
    assert.equal(json.message.includes('bí mật'), false);
    assert.equal('stack' in json, false);
    assert.equal(log.mock.calls[0].arguments[0].includes('bí mật'), false);
    let forwarded;
    errorHandler(error, {}, { headersSent: true }, (value) => { forwarded = value; });
    assert.equal(forwarded, error);
});
