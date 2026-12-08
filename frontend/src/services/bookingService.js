import { apiRequest } from './apiClient.js';

// định nghĩa các hàm gọi API

function getBookings(options = {}) {
    return apiRequest('/bookings', options);
}

function getBookingById(bookingId, options = {}) {
    return apiRequest(`/bookings/${encodeURIComponent(bookingId)}`, options);
}

function createBooking(data, options = {}) {
    return apiRequest('/bookings', { ...options, method: 'POST', body: data });
}

function cancelBooking(bookingId, options = {}) {
    return apiRequest(`/bookings/${encodeURIComponent(bookingId)}`, { ...options, method: 'DELETE' });
}

export { getBookings, getBookingById, createBooking, cancelBooking };