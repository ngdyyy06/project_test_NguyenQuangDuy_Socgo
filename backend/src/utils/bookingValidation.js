import AppError from './AppError.js';

const MAX_BOOKING_QUANTITY = 4;

function validateBooking(data) {

    // kiểm tra dữ liệu đầu vào có phải object hợp lệ không
    if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).length === 0) {
        throw new AppError(
            'Thông tin đặt ghế phải là một JSON Object không rỗng.'
        );
    }

    // lấy thông tin đặt chỗ từ dữ liệu đầu vào
    const tripId = data.tripId;
    const customerName = data.customerName;
    const quantity = data.quantity;

    if (typeof tripId !== 'string' || !tripId.trim()) {
        throw new AppError('Vui lòng chọn mã chuyến đi hợp lệ.');
    }

    if (typeof customerName !== 'string' || !customerName.trim()) {
        throw new AppError('Vui lòng nhập họ và tên.');
    }

    const normalizedName = customerName.trim();

    if (normalizedName.length < 2 || normalizedName.length > 100) {
        throw new AppError('Họ tên phải có từ 2 đến 100 ký tự.');
    }

    // quy định họ tên chỉ chứa chữ cái, dấu và khoảng trắng
    const namePattern = /^[\p{L}\p{M} ]+$/u;

    if (!namePattern.test(normalizedName)) {
        throw new AppError(
            'Họ tên chỉ được chứa chữ cái và khoảng trắng.'
        );
    }

    if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_BOOKING_QUANTITY) {
        throw new AppError('Số lượng ghế phải là số nguyên từ 1 đến 4.');
    }

    const normalizedTripId = tripId.trim().toUpperCase();

    // chỉ trả về ba trường dữ liệu được phép
    // không sử dụng giá hoặc tổng tiền do client gửi lên
    return {
        tripId: normalizedTripId,
        customerName: normalizedName,
        quantity: quantity
    };
}

export {
    validateBooking,
    MAX_BOOKING_QUANTITY
};