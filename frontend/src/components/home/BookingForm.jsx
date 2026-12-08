import { useEffect, useRef, useState } from 'react';
import { Ticket, CheckCircle } from 'lucide-react';

import formatCurrency from '../../utils/formatCurrency.js';
import validateBooking from '../../utils/bookingValidation.js';
import RequestStatus from '../RequestStatus.jsx';

import '../../styles/booking-form.css';

function BookingForm({
    trips,
    selectedTripId,
    onTripChange,
    onCreateBooking,
    disabled,
    tripsLoading,
    tripsError,
    onRetry
}) {

    // lưu thông tin người dùng nhập vào form
    const [form, setForm] = useState({
        customerName: '',
        quantity: '1'
    });

    // lưu trạng thái lỗi và thông báo
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [submitError, setSubmitError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // ngăn người dùng gửi yêu cầu đặt ghế nhiều lần
    const submitLock = useRef(false);

    // theo dõi trạng thái mount của component
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;

        // cập nhật trạng thái khi component bị unmount
        return () => {
            mounted.current = false;
        };
    }, []);

    // tìm chuyến đi đang được chọn
    const selectedTrip = trips.find((trip) => {
        return trip.id === selectedTripId;
    });

    // chuyển số lượng ghế từ string sang number
    const quantity = Number(form.quantity);

    // kiểm tra số lượng ghế có hợp lệ không
    const isValidQuantity = Number.isSafeInteger(quantity) && quantity <= 4 && quantity > 0;

    let totalPrice = 0;

    if (selectedTrip && isValidQuantity) {
        totalPrice = selectedTrip.price * quantity;
    }

    // xử lý khi người dùng thay đổi dữ liệu trên form
    function handleChange(event) {

        const name = event.target.name;
        const value = event.target.value;

        // cập nhật trường dữ liệu vừa thay đổi
        setForm((previousForm) => {
            return {
                ...previousForm,
                [name]: value
            };
        });

        // xóa lỗi của trường vừa thay đổi
        setErrors((previousErrors) => {
            return {
                ...previousErrors,
                [name]: ''
            };
        });

        // xóa thông báo cũ
        setSuccessMessage('');
        setSubmitError('');
    }

    // xử lý khi người dùng chọn chuyến đi khác
    function handleTripChange(event) {

        const tripId = event.target.value;

        // cập nhật chuyến đi đang được chọn
        onTripChange(tripId);

        // xóa lỗi và thông báo của chuyến đi trước
        setErrors({});
        setSuccessMessage('');
        setSubmitError('');
    }

    // xử lý toàn bộ quá trình đặt ghế
    async function handleSubmit(event) {

        // ngăn trình duyệt tải lại trang khi submit form
        event.preventDefault();

        // ngăn gửi nhiều yêu cầu đặt ghế cùng lúc
        if (submitLock.current || disabled) {
            return;
        }

        // xóa thông báo cũ
        setSuccessMessage('');
        setSubmitError('');

        // chuẩn bị dữ liệu cần kiểm tra
        const bookingData = {
            ...form,
            tripId: selectedTripId
        };

        // kiểm tra tính hợp lệ của dữ liệu
        const validationErrors = validateBooking(
            bookingData,
            selectedTrip
        );

        // cập nhật danh sách lỗi
        setErrors(validationErrors);

        // dừng xử lý nếu dữ liệu không hợp lệ
        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        // khóa thao tác đặt ghế
        submitLock.current = true;
        setIsSubmitting(true);

        try {

            // chuẩn bị dữ liệu gửi về backend
            const requestData = {
                tripId: selectedTripId,
                customerName: form.customerName.trim(),
                quantity: Number(form.quantity)
            };

            // gửi yêu cầu tạo đơn đặt ghế
            const result = await onCreateBooking(requestData);

            // dừng xử lý nếu component đã bị unmount
            if (!mounted.current) {
                return;
            }

            // kiểm tra kết quả đặt ghế
            if (!result.success) {
                setSubmitError(result.message);
                return;
            }

            // đưa form về trạng thái ban đầu
            setForm({
                customerName: '',
                quantity: '1'
            });

            // xóa danh sách lỗi
            setErrors({});

            // định dạng tổng tiền
            const formattedPrice = formatCurrency(
                result.booking.totalPrice
            );

            // hiển thị thông báo đặt ghế thành công
            setSuccessMessage(
                `Đặt ghế thành công! Tổng tiền: ${formattedPrice}`
            );

        } catch (error) {

            // hiển thị lỗi nếu component vẫn đang hoạt động
            if (mounted.current) {
                setSubmitError(error.message);
            }

        } finally {

            // mở khóa thao tác đặt ghế
            submitLock.current = false;

            // kết thúc trạng thái gửi yêu cầu
            if (mounted.current) {
                setIsSubmitting(false);
            }
        }
    }

    return (
        <section className="booking-section" id="booking-form">

            <div className="booking-container">

                <div className="booking-card">

                    {/* phần tiêu đề của form */}
                    <div className="booking-heading">

                        <div className="booking-icon">
                            <Ticket size={24} />
                        </div>

                        <div>
                            <h2>Thông tin đặt ghế</h2>
                            <p>Điền thông tin để đặt chuyến đi.</p>
                        </div>

                    </div>

                    {/* hiển thị trạng thái tải danh sách chuyến đi */}
                    <RequestStatus
                        loading={tripsLoading}
                        error={tripsError}
                        onRetry={onRetry}
                        label="danh sách chọn chuyến"
                    />

                    {/* form đặt ghế */}
                    <form
                        className="booking-form"
                        onSubmit={handleSubmit}
                        noValidate
                        aria-busy={isSubmitting}
                    >

                        {/* trường chọn chuyến đi */}
                        <div className="booking-field">

                            <label htmlFor="booking-trip">
                                Chuyến đi
                            </label>

                            <select
                                id="booking-trip"
                                value={selectedTripId}
                                onChange={handleTripChange}
                                disabled={disabled || isSubmitting}
                                aria-invalid={Boolean(errors.tripId)}
                                aria-describedby={errors.tripId ? 'booking-trip-error' : undefined}
                            >

                                <option value="">
                                    -- Chọn chuyến đi --
                                </option>

                                {/* hiển thị danh sách chuyến đi */}
                                {trips.map((trip) => (
                                    <option
                                        key={trip.id}
                                        value={trip.id}
                                        disabled={trip.availableSeats <= 0}
                                    >
                                        {trip.id} - {trip.name}
                                    </option>
                                ))}

                            </select>

                            {/* hiển thị lỗi chọn chuyến đi */}
                            {errors.tripId && (
                                <span
                                    id="booking-trip-error"
                                    className="booking-error"
                                    role="alert"
                                >
                                    {errors.tripId}
                                </span>
                            )}

                        </div>

                        {/* trường nhập họ tên khách hàng */}
                        <div className="booking-field">

                            <label htmlFor="customer-name">
                                Họ và tên khách hàng
                            </label>

                            <input
                                id="customer-name"
                                type="text"
                                name="customerName"
                                value={form.customerName}
                                onChange={handleChange}
                                placeholder="Nhập họ và tên"
                                autoComplete="name"
                                disabled={disabled || isSubmitting}
                                aria-describedby={errors.customerName ? 'customer-name-error' : undefined}
                                aria-invalid={Boolean(errors.customerName)}
                            />

                            {/* hiển thị lỗi họ tên */}
                            {errors.customerName && (
                                <span
                                    id="customer-name-error"
                                    className="booking-error"
                                    role="alert"
                                >
                                    {errors.customerName}
                                </span>
                            )}

                        </div>

                        {/* trường nhập số lượng ghế */}
                        <div className="booking-field">

                            <label htmlFor="booking-quantity">
                                Số lượng ghế
                            </label>

                            <input
                                id="booking-quantity"
                                type="number"
                                name="quantity"
                                value={form.quantity}
                                onChange={handleChange}
                                min="1"
                                step="1"
                                disabled={disabled || isSubmitting}
                                max={Math.min(4, selectedTrip?.availableSeats ?? 4)}
                                aria-describedby={[
                                    selectedTrip ? 'booking-quantity-hint' : '',
                                    errors.quantity ? 'booking-quantity-error' : ''
                                ].filter(Boolean).join(' ') || undefined}
                                aria-invalid={Boolean(errors.quantity)}
                            />

                            {/* hiển thị số lượng ghế còn trống */}
                            {selectedTrip && (
                                <span
                                    id="booking-quantity-hint"
                                    className="booking-hint"
                                >
                                    Còn {selectedTrip.availableSeats} ghế trống
                                </span>
                            )}

                            {/* hiển thị lỗi số lượng ghế */}
                            {errors.quantity && (
                                <span
                                    id="booking-quantity-error"
                                    className="booking-error"
                                    role="alert"
                                >
                                    {errors.quantity}
                                </span>
                            )}

                        </div>

                        {/* phần hiển thị thông tin thanh toán */}
                        <div className="booking-summary">

                            {/* hiển thị giá mỗi ghế */}
                            <div className="booking-summary-row">

                                <span>Giá mỗi ghế</span>

                                <span>
                                    {formatCurrency(selectedTrip?.price ?? 0)}
                                </span>

                            </div>

                            {/* hiển thị số lượng ghế */}
                            <div className="booking-summary-row">

                                <span>Số lượng ghế</span>

                                <span>
                                    {isValidQuantity ? quantity : 0}
                                </span>

                            </div>

                            {/* hiển thị tổng tiền */}
                            <div className="booking-total">

                                <span>Tổng tiền</span>

                                <strong>
                                    {formatCurrency(totalPrice)}
                                </strong>

                            </div>

                        </div>

                        {/* nút xác nhận đặt ghế */}
                        <button
                            className="booking-submit-button"
                            type="submit"
                            disabled={disabled || isSubmitting}
                            aria-busy={isSubmitting}
                        >

                            <Ticket size={20} />

                            {isSubmitting ? 'Đang đặt ghế…' : 'Xác nhận đặt ghế'}

                        </button>

                        {/* hiển thị thông báo đặt ghế thất bại */}
                        {submitError && (
                            <p className="booking-error" role="alert">
                                {submitError}
                            </p>
                        )}

                        {/* hiển thị thông báo đặt ghế thành công */}
                        {successMessage && (
                            <div className="booking-success" role="status">

                                <CheckCircle size={20} />

                                {successMessage}

                            </div>
                        )}

                    </form>

                </div>

            </div>

        </section>
    );
}

export default BookingForm;