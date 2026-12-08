// File có nhiệm vụ quản lý, truy xuất và cập nhật dữ liệu chuyến đi
// và đơn đặt vé trong bộ nhớ (RAM)

import initialTrips from './trips.js';
import initialBookings from './bookings.js';

const store = {
    trips: structuredClone(initialTrips),
    bookings: structuredClone(initialBookings)
};


function getTrips() {
    return structuredClone(store.trips);
}


function getTripById(tripId) {

    for (const trip of store.trips) {

        if (trip.id === tripId) {
            return structuredClone(trip);
        }
    }

    return undefined;
}


function getBookings() {
    return structuredClone(store.bookings);
}


function getBookingById(bookingId) {

    for (const booking of store.bookings) {

        if (booking.id === bookingId) {
            return structuredClone(booking);
        }
    }

    return undefined;
}

// quản lí dữ liệu chuyến đi thay cho database
function updateStore(newData) {

    const newTrips = structuredClone(newData.trips);
    const newBookings = structuredClone(newData.bookings);

    store.trips = newTrips;
    store.bookings = newBookings;
}

export {
    getTrips,
    getTripById,
    getBookings,
    getBookingById,
    updateStore
};