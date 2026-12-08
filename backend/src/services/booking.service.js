import { randomUUID } from 'node:crypto';
import { 
    getTrips, 
    getBookings, 
    getBookingById, 
    updateStore 
} from '../data/store.js';

import { validateBooking } from '../utils/bookingValidation.js';
import AppError from '../utils/AppError.js';

// lấy danh sách tất cả đơn đặt chỗ
function findAllBookings() {
    return getBookings();
}

// tìm đơn đặt chỗ theo ID
function findBookingById(bookingId) {
    const booking = getBookingById(bookingId);

    // kiểm tra đơn đặt chỗ có tồn tại không
    if (!booking) {
        throw new AppError('Không tìm thấy đơn đặt chỗ.', 404);
    }

    return booking;
}

// tạo đơn đặt chỗ mới
function createBooking(bookingData) {

    // kiểm tra dữ liệu đầu vào
    const validatedData = validateBooking(bookingData);

    const tripId = validatedData.tripId;
    const customerName = validatedData.customerName;
    const quantity = validatedData.quantity;

    // lấy danh sách chuyến đi và đơn đặt chỗ
    const trips = getTrips();
    const bookings = getBookings();

    // tìm chuyến đi theo ID
    const trip = trips.find((item) => {
        return item.id === tripId;
    });

    // kiểm tra chuyến đi có tồn tại không
    if (!trip) {
        throw new AppError('Không tìm thấy chuyến đi.', 404);
    }

    // kiểm tra số lượng ghế còn lại
    if (quantity > trip.availableSeats) {
        throw new AppError(
            'Chuyến đi không còn đủ ghế. Vui lòng kiểm tra lại.',
            409
        );
    }

    // tính tổng số tiền
    const totalPrice = trip.price * quantity;

    // tạo đơn đặt chỗ mới
    const booking = {
        id: randomUUID(),
        tripId: trip.id,
        tripName: trip.name,
        customerName: customerName,
        quantity: quantity,
        totalPrice: totalPrice,
        createdAt: new Date().toISOString()
    };

    // giảm số lượng ghế còn lại
    trip.availableSeats = trip.availableSeats - quantity;

    // thêm đơn mới vào danh sách đặt chỗ
    bookings.push(booking);

    // lưu dữ liệu đã cập nhật, không await giữa kiểm tra và cập nhật
    updateStore({
        trips: trips,
        bookings: bookings
    });

    // trả về đơn đặt chỗ vừa tạo
    return booking;
}

// hủy đơn đặt chỗ theo ID
function cancelBooking(bookingId) {

    // tìm đơn đặt chỗ cần hủy
    const booking = findBookingById(bookingId);

    // lấy danh sách chuyến đi
    const trips = getTrips();

    // tìm chuyến đi tương ứng với đơn đặt chỗ
    const trip = trips.find((item) => {
        return item.id === booking.tripId;
    });

    // kiểm tra chuyến đi có tồn tại không
    if (!trip) {
        throw new AppError(
            'Dữ liệu chuyến đi của đơn không còn tồn tại.',
            409
        );
    }

    // hoàn trả số lượng ghế đã đặt
    trip.availableSeats = trip.availableSeats + booking.quantity;

    // lấy danh sách tất cả đơn đặt chỗ
    const allBookings = getBookings();

    // loại bỏ đơn đặt chỗ cần hủy khỏi danh sách
    const bookings = allBookings.filter((item) => {
        return item.id !== bookingId;
    });

    // lưu dữ liệu đã cập nhật
    updateStore({
        trips: trips,
        bookings: bookings
    });

    // trả về thông tin đơn đặt chỗ đã hủy
    return booking;
}

export {
    findAllBookings,
    findBookingById,
    createBooking,
    cancelBooking
};