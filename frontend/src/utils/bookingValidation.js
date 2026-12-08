function validateBooking(form, selectedTrip) {
    const errors = {};

    const customerName = form.customerName.trim();
    const quantity = Number(form.quantity);

    // Validate customer name
    if (!customerName) {
        errors.customerName = 'Vui lòng nhập họ và tên.';
    } else if (customerName.length < 2) {
        errors.customerName = 'Họ tên phải có ít nhất 2 ký tự.';
    } else if (customerName.length > 100) {
        errors.customerName = 'Họ tên không được vượt quá 100 ký tự.';
    } else if (!/^[\p{L}\p{M} ]+$/u.test(customerName)) {
        errors.customerName =
            'Họ tên chỉ được chứa chữ cái và khoảng trắng.';
    }

    // Validate trip
    if (!selectedTrip) {
        errors.tripId = 'Vui lòng chọn chuyến đi.';
    } else if (selectedTrip.availableSeats <= 0) {
        errors.tripId = 'Chuyến đi đã hết ghế.';
    }

    // Validate quantity
    if (form.quantity.trim() === '') {
        errors.quantity = 'Vui lòng nhập số lượng ghế.';
    } else if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 4) {
        errors.quantity = 'Số lượng ghế phải là số nguyên dương và nhỏ hơn hoặc bằng 4.';
    } else if (
        selectedTrip &&
        quantity > selectedTrip.availableSeats
    ) {
        errors.quantity = 'Số lượng ghế vượt quá số ghế còn trống.';
    }

    return errors;
}

export default validateBooking;
