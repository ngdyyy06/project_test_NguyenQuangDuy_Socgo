import {
    BusFront,
    MapPin,
    Armchair,
    Ticket
} from 'lucide-react';

import formatCurrency from '../../utils/formatCurrency.js';
import '../../styles/trip-card.css';

function TripCard({ trip, onSelectTrip }) {

    // lấy thông tin của chuyến đi
    const id = trip.id;
    const name = trip.name;
    const price = trip.price;
    const availableSeats = trip.availableSeats;

    // kiểm tra chuyến đi đã hết ghế chưa
    const isSoldOut = availableSeats <= 0;

    // tách tên chuyến đi thành điểm xuất phát và điểm đến
    const locations = name.split(' - ');

    const departure = locations[0];
    const destination = locations[1];

    // xác định trạng thái chuyến đi
    const statusClass = isSoldOut ? 'sold-out' : 'available';
    const statusText = isSoldOut ? 'Hết ghế' : 'Còn ghế';

    // định dạng giá tiền
    const formattedPrice = formatCurrency(price);

    // xác định nội dung nút đặt ghế
    const buttonText = isSoldOut ? 'Hết ghế' : 'Chọn chuyến';

    // xử lý khi người dùng chọn chuyến đi
    function handleSelectTrip() {
        onSelectTrip(id);
    }

    return (
        <article className="trip-card">

            {/* phần tiêu đề của thẻ chuyến đi */}
            <div className="trip-card-header">

                <div className="trip-card-icon">
                    <BusFront size={24} />
                </div>

                {/* hiển thị mã chuyến đi */}
                <span className="trip-card-id">
                    #{id}
                </span>

                {/* hiển thị trạng thái còn ghế hoặc hết ghế */}
                <span className={`trip-status ${statusClass}`}>
                    {statusText}
                </span>

            </div>

            {/* hiển thị tuyến đường của chuyến đi */}
            <div className="trip-route">

                {/* điểm xuất phát */}
                <div className="trip-location">

                    <MapPin size={20} />

                    <h3>{departure}</h3>

                </div>

                {/* đường nối giữa hai địa điểm */}
                <div
                    className="trip-route-line"
                    aria-hidden="true"
                />

                {/* điểm đến */}
                <div className="trip-location destination">

                    <MapPin size={20} />

                    <h3>{destination}</h3>

                </div>

            </div>

            {/* hiển thị số lượng ghế còn trống */}
            <div className="trip-seats">

                <Armchair size={20} />

                <span>
                    {availableSeats} ghế còn trống
                </span>

            </div>

            {/* phần giá tiền và nút chọn chuyến */}
            <div className="trip-card-footer">

                {/* hiển thị giá mỗi ghế */}
                <div className="trip-price">

                    <span className="trip-price-label">
                        Giá mỗi ghế
                    </span>

                    <span className="trip-price-value">
                        {formattedPrice}
                    </span>

                </div>

                {/* vô hiệu hóa nút nếu chuyến đi đã hết ghế */}
                <button
                    type="button"
                    className="trip-book-button"
                    disabled={isSoldOut}
                    onClick={handleSelectTrip}
                >

                    <Ticket size={18} />

                    {buttonText}

                </button>

            </div>

        </article>
    );
}

export default TripCard;