import { SearchX } from 'lucide-react';

import TripCard from './TripCard.jsx';
import RequestStatus from '../RequestStatus.jsx';
import '../../styles/trip-list.css';

function TripList({ trips, onSelectTrip, loading, error, onRetry }) {

    // kiểm tra trạng thái tải dữ liệu hoặc lỗi
    const isLoadingOrError = loading || error;

    // xác định số lượng chuyến đi hiển thị
    const tripCount = isLoadingOrError ? '—' : trips.length;

    // kiểm tra danh sách chuyến đi có rỗng không
    const isEmpty = trips.length === 0;

    return (
        <section className="trip-list-section">

            <div className="trip-list-container">

                {/* phần tiêu đề danh sách chuyến đi */}
                <div className="trip-list-heading">

                    <div>
                        <h2>Danh sách chuyến đi</h2>

                        <p>Lựa chọn chuyến đi phù hợp với bạn.</p>
                    </div>

                    {/* hiển thị số lượng chuyến đi */}
                    <span className="trip-count">
                        {tripCount} chuyến đi
                    </span>

                </div>

                {/* hiển thị trạng thái tải dữ liệu hoặc lỗi */}
                {isLoadingOrError && (
                    <RequestStatus
                        loading={loading}
                        error={error}
                        onRetry={onRetry}
                        label="chuyến đi"
                    />
                )}

                {/* hiển thị thông báo khi danh sách rỗng */}
                {!isLoadingOrError && isEmpty && (

                    <div className="trip-empty">

                        <div className="trip-empty-icon">
                            <SearchX size={36} />
                        </div>

                        <h3>Không tìm thấy chuyến đi</h3>

                        <p>Hãy thử tìm kiếm bằng từ khóa khác.</p>

                    </div>
                )}

                {/* hiển thị danh sách chuyến đi */}
                {!isLoadingOrError && !isEmpty && (

                    <div className="trip-grid">

                        {/* duyệt từng chuyến đi và tạo TripCard tương ứng */}
                        {trips.map((trip) => {

                            return (
                                <TripCard
                                    key={trip.id}
                                    trip={trip}
                                    onSelectTrip={onSelectTrip}
                                />
                            );
                        })}

                    </div>
                )}

            </div>

        </section>
    );
}

export default TripList;