import {
    ClipboardList,
    Ticket,
    UserRound,
    Armchair,
    Trash2
} from 'lucide-react';

import formatCurrency from '../../utils/formatCurrency.js';
import RequestStatus from '../RequestStatus.jsx';

import '../../styles/booking-list.css';

function BookingList({ bookings, onCancelBooking, loading, error, onRetry, pending, cancelError, cancelSuccess }) {

    // xử lý khi người dùng muốn hủy đơn đặt chỗ
    function handleCancel(bookingId) {

        // hiển thị hộp thoại xác nhận hủy đơn
        const confirmed = window.confirm(
            'Bạn có chắc chắn muốn hủy đơn đặt chỗ này không?'
        );

        // thực hiện hủy đơn nếu người dùng đồng ý
        if (confirmed) {
            onCancelBooking(bookingId);
        }
    }

    // xác định số lượng đơn đặt chỗ cần hiển thị
    const bookingCount = loading || error ? '—' : bookings.length;

    return (
        <section className="booking-list-section" id="bookings">

            <div className="booking-list-container">

                {/* phần tiêu đề danh sách đặt chỗ */}
                <div className="booking-list-heading">

                    <div className="booking-list-title">

                        <div className="booking-list-icon">
                            <ClipboardList size={24} />
                        </div>

                        <div>
                            <h2>Đơn đặt chỗ</h2>
                            <p></p>
                        </div>

                    </div>

                    {/* hiển thị tổng số đơn đặt chỗ */}
                    <span className="booking-count">
                        {bookingCount} đơn
                    </span>

                </div>

                {/* hiển thị thông báo hủy đơn thất bại */}
                {cancelError && (
                    <p className="booking-error action-message" role="alert">
                        {cancelError}
                    </p>
                )}

                {/* hiển thị thông báo hủy đơn thành công */}
                {cancelSuccess && (
                    <p className="booking-success action-message" role="status">
                        {cancelSuccess}
                    </p>
                )}

                {/* hiển thị trạng thái tải dữ liệu hoặc lỗi */}
                {(loading || error) && (
                    <RequestStatus
                        loading={loading}
                        error={error}
                        onRetry={onRetry}
                        label="đơn đặt chỗ"
                    />
                )}

                {/* hiển thị thông báo khi chưa có đơn đặt chỗ */}
                {!loading && !error && bookings.length === 0 && (

                    <div className="booking-empty">

                        <div className="booking-empty-icon">
                            <Ticket size={36} />
                        </div>

                        <h3>Chưa có đơn đặt chỗ nào</h3>

                        <p>Hãy lựa chọn chuyến đi và đặt ghế.</p>

                    </div>

                )}

                {/* hiển thị danh sách khi có đơn đặt chỗ */}
                {!loading && !error && bookings.length > 0 && (

                    <div className="booking-grid">

                        {bookings.map((booking) => {

                            // kiểm tra đơn hiện tại có đang được hủy không
                            const isCancelling = pending?.id === booking.id;

                            // định dạng tổng tiền của đơn đặt chỗ
                            const totalPrice = formatCurrency(booking.totalPrice);

                            // xác định nội dung nút hủy đơn
                            const cancelButtonText = isCancelling ? 'Đang hủy…' : 'Hủy đơn';

                            return (
                                <article className="booking-item" key={booking.id}>

                                    {/* hiển thị mã đơn và trạng thái */}
                                    <div className="booking-item-header">

                                        <span className="booking-item-id">
                                            #{booking.id}
                                        </span>

                                        <span className="booking-status">
                                            Đã xác nhận
                                        </span>

                                    </div>

                                    {/* hiển thị tên chuyến đi */}
                                    <h3 className="booking-trip-name">
                                        {booking.tripName}
                                    </h3>

                                    {/* hiển thị thông tin đặt chỗ */}
                                    <div className="booking-info">

                                        {/* hiển thị tên khách hàng */}
                                        <div className="booking-info-row">

                                            <UserRound size={18} />

                                            <span>
                                                {booking.customerName}
                                            </span>

                                        </div>

                                        {/* hiển thị số lượng ghế đã đặt */}
                                        <div className="booking-info-row">

                                            <Armchair size={18} />

                                            <span>
                                                {booking.quantity} ghế
                                            </span>

                                        </div>

                                    </div>

                                    {/* phần tổng tiền và nút hủy đơn */}
                                    <div className="booking-item-footer">

                                        <div className="booking-item-price">

                                            <span>Tổng tiền</span>

                                            <strong>
                                                {totalPrice}
                                            </strong>

                                        </div>

                                        {/* nút hủy đơn đặt chỗ */}
                                        <button
                                            type="button"
                                            className="booking-cancel-button"
                                            disabled={Boolean(pending)}
                                            aria-busy={isCancelling}
                                            onClick={() => handleCancel(booking.id)}
                                        >

                                            <Trash2 size={16} />

                                            {cancelButtonText}

                                        </button>

                                    </div>

                                </article>
                            );
                        })}

                    </div>

                )}

            </div>

        </section>
    );
}

export default BookingList;