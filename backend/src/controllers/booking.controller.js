import * as bookingService from '../services/booking.service.js';

// lấy danh sách tất cả đơn đặt chuyến đi
function getBookings(req, res) {
    const bookings = bookingService.findAllBookings();

    res.json({
        success: true,
        data: bookings
    });
}

// lấy thông tin đơn đặt chuyến đi theo ID
function getBookingById(req, res) {
    const id = req.params.id;

    const booking = bookingService.findBookingById(id);

    res.json({
        success: true,
        data: booking
    });
}

// tạo đơn đặt chuyến đi mới
function createBooking(req, res) {
    const bookingData = req.body;

    const booking = bookingService.createBooking(bookingData);

    res.status(201).json({
        success: true,
        data: booking
    });
}

// hủy đơn đặt chuyến đi theo ID
function cancelBooking(req, res) {
    const id = req.params.id;

    const booking = bookingService.cancelBooking(id);

    res.json({
        success: true,
        data: booking
    });
}

export {
    getBookings,
    getBookingById,
    createBooking,
    cancelBooking
};