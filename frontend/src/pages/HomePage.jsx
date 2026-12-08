import { useEffect, useRef, useState } from 'react';

import HeroSection from '../components/home/HeroSection.jsx';
import TripSearch from '../components/home/TripSearch.jsx';
import TripList from '../components/home/TripList.jsx';
import BookingForm from '../components/home/BookingForm.jsx';
import BookingList from '../components/home/BookingList.jsx';

import { getTrips } from '../services/tripService.js';
import { getBookings, createBooking, cancelBooking } from '../services/bookingService.js';

// trạng thái dữ liệu ban đầu
const initialResource = {
    data: [],
    loading: true,
    error: ''
};

function HomePage() {

    // lưu danh sách chuyến đi và đơn đặt vé
    const [trips, setTrips] = useState(initialResource);
    const [bookings, setBookings] = useState(initialResource);

    // lưu kết quả tìm kiếm
    const [searchResult, setSearchResult] = useState(initialResource);

    // lưu từ khóa và số lần tìm kiếm
    const [search, setSearch] = useState({
        keyword: '',
        request: 0
    });

    // đánh dấu khi cần tải lại dữ liệu mà không cần tải lại trang web
    const [revision, setRevision] = useState(0);

    // lưu ID chuyến đi đang được chọn
    const [selectedTripId, setSelectedTripId] = useState('');

    // lưu trạng thái yêu cầu tạo hoặc hủy đơn đang được xử lý
    const [pending, setPending] = useState(null);

    // lưu thông báo hủy đơn
    const [cancelError, setCancelError] = useState('');
    const [cancelSuccess, setCancelSuccess] = useState('');

    // ngăn thực hiện nhiều thao tác tạo hoặc hủy đơn cùng lúc
    const mutationLock = useRef(false);

    // lưu bộ điều khiển dùng để hủy yêu cầu API
    const mutationController = useRef(null);


    // khởi tạo bộ điều khiển API khi component mount
    useEffect(() => {

        const controller = new AbortController();

        mutationController.current = controller;

        // hủy các yêu cầu API đang xử lý khi component unmount
        return () => {
            controller.abort();
        };

    }, []);


    // tải danh sách chuyến đi và đơn đặt vé
    useEffect(() => {

        const controller = new AbortController();

        const options = {
            signal: controller.signal
        };

        // gọi API lấy danh sách chuyến đi
        getTrips('', options)
            .then((data) => {

                // cập nhật dữ liệu nếu yêu cầu chưa bị hủy
                if (!controller.signal.aborted) {
                    setTrips({
                        data: data,
                        loading: false,
                        error: ''
                    });
                }

            })
            .catch((error) => {

                // cập nhật thông báo lỗi
                if (!controller.signal.aborted) {
                    setTrips({
                        data: [],
                        loading: false,
                        error: error.message
                    });
                }

            });


        // gọi API lấy danh sách đơn đặt vé
        getBookings(options)
            .then((data) => {

                // cập nhật danh sách đơn đặt vé
                if (!controller.signal.aborted) {
                    setBookings({
                        data: data,
                        loading: false,
                        error: ''
                    });
                }

            })
            .catch((error) => {

                // cập nhật thông báo lỗi
                if (!controller.signal.aborted) {
                    setBookings({
                        data: [],
                        loading: false,
                        error: error.message
                    });
                }

            });

        // hủy yêu cầu cũ khi component unmount hoặc revision thay đổi
        return () => {
            controller.abort();
        };

    }, [revision]);


    // gọi API tìm kiếm chuyến đi theo từ khóa
    useEffect(() => {

        // không thực hiện tìm kiếm nếu từ khóa rỗng
        if (!search.keyword) {
            return;
        }

        const controller = new AbortController();

        const options = {
            signal: controller.signal
        };

        getTrips(search.keyword, options)
            .then((data) => {

                // cập nhật kết quả tìm kiếm
                if (!controller.signal.aborted) {
                    setSearchResult({
                        data: data,
                        loading: false,
                        error: ''
                    });
                }

            })
            .catch((error) => {

                // cập nhật lỗi tìm kiếm
                if (!controller.signal.aborted) {
                    setSearchResult({
                        data: [],
                        loading: false,
                        error: error.message
                    });
                }

            });

        // hủy yêu cầu tìm kiếm cũ
        return () => {
            controller.abort();
        };

    }, [search, revision]);


    // tải lại dữ liệu chuyến đi và đơn đặt vé
    function refreshData() {

        // giữ dữ liệu chuyến đi cũ và cập nhật trạng thái loading
        setTrips((previous) => {
            return {
                ...previous,
                loading: true,
                error: ''
            };
        });

        // giữ dữ liệu đơn đặt vé cũ và cập nhật trạng thái loading
        setBookings((previous) => {
            return {
                ...previous,
                loading: true,
                error: ''
            };
        });

        // cập nhật trạng thái tải kết quả tìm kiếm
        setSearchResult((previous) => {
            return {
                ...previous,
                loading: true,
                error: ''
            };
        });

        // thay đổi revision để kích hoạt lại useEffect
        setRevision((previous) => {
            return previous + 1;
        });
    }


    // xử lý khi người dùng tìm kiếm chuyến đi
    function handleSearch(keyword) {

        // đưa kết quả tìm kiếm về trạng thái đang tải
        setSearchResult({
            data: [],
            loading: true,
            error: ''
        });

        // cập nhật từ khóa và số lần tìm kiếm
        setSearch((previous) => {
            return {
                keyword: keyword,
                request: previous.request + 1
            };
        });

        // tải lại toàn bộ dữ liệu nếu từ khóa rỗng
        if (!keyword) {
            refreshData();
        }
    }


    // xử lý khi người dùng chọn chuyến đi
    function handleSelectTrip(tripId) {

        // không cho chọn chuyến đi khi đang tạo hoặc hủy đơn
        if (mutationLock.current) {
            return;
        }

        // cập nhật ID chuyến đi được chọn
        setSelectedTripId(tripId);

        // tìm form đặt vé trên giao diện
        const bookingForm = document.getElementById('booking-form');

        // kiểm tra người dùng có bật chế độ giảm chuyển động không
        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        // xác định kiểu cuộn trang
        const scrollBehavior = reducedMotion ? 'instant' : 'smooth';

        // cuộn giao diện đến form đặt vé
        if (bookingForm) {
            bookingForm.scrollIntoView({
                behavior: scrollBehavior
            });
        }
    }


    // xử lý yêu cầu tạo đơn đặt vé
    async function handleCreateBooking(formData) {

        // kiểm tra có yêu cầu khác đang được xử lý không
        if (mutationLock.current) {
            return {
                success: false,
                message: 'Vui lòng chờ yêu cầu hiện tại hoàn tất.'
            };
        }

        // khóa thao tác tạo hoặc hủy đơn
        mutationLock.current = true;

        // đánh dấu hệ thống đang tạo đơn
        setPending({
            kind: 'create'
        });

        // lấy signal để kiểm soát việc hủy yêu cầu API
        const signal = mutationController.current.signal;

        try {

            // gọi API tạo đơn đặt vé
            const booking = await createBooking(formData, {
                signal: signal
            });

            // kiểm tra yêu cầu có bị hủy không
            if (signal.aborted) {
                return {
                    success: false
                };
            }

            // tải lại dữ liệu sau khi đặt vé thành công
            refreshData();

            // trả về kết quả đặt vé
            return {
                success: true,
                booking: booking
            };

        } catch (error) {

            // tải lại dữ liệu nếu xảy ra lỗi xung đột
            if (!signal.aborted && error.status === 409) {
                refreshData();
            }

            // trả về thông báo lỗi
            return {
                success: false,
                message: error.message
            };

        } finally {

            // mở khóa thao tác tạo hoặc hủy đơn
            mutationLock.current = false;

            // kết thúc trạng thái đang xử lý
            if (!signal.aborted) {
                setPending(null);
            }
        }
    }


    // xử lý yêu cầu hủy đơn đặt vé
    async function handleCancelBooking(bookingId) {

        // ngăn thực hiện nhiều yêu cầu cùng lúc
        if (mutationLock.current) {
            return;
        }

        // khóa thao tác tạo hoặc hủy đơn
        mutationLock.current = true;

        // đánh dấu đơn đang được hủy
        setPending({
            kind: 'cancel',
            id: bookingId
        });

        // xóa thông báo cũ
        setCancelError('');
        setCancelSuccess('');

        // lấy signal để kiểm soát việc hủy yêu cầu API
        const signal = mutationController.current.signal;

        try {

            // gọi API hủy đơn đặt vé
            await cancelBooking(bookingId, {
                signal: signal
            });

            // dừng xử lý nếu yêu cầu API đã bị hủy
            if (signal.aborted) {
                return;
            }

            // hiển thị thông báo hủy đơn thành công
            setCancelSuccess('Hủy đơn thành công.');

            // tải lại danh sách chuyến đi và đơn đặt vé
            refreshData();

        } catch (error) {

            // chỉ cập nhật lỗi nếu yêu cầu API chưa bị hủy
            if (!signal.aborted) {

                setCancelError(error.message);

                // tải lại dữ liệu nếu đơn không tồn tại hoặc xảy ra xung đột
                if (error.status === 404 || error.status === 409) {
                    refreshData();
                }
            }

        } finally {

            // mở khóa thao tác tạo hoặc hủy đơn
            mutationLock.current = false;

            // kết thúc trạng thái đang xử lý
            if (!signal.aborted) {
                setPending(null);
            }
        }
    }


    // xác định danh sách chuyến đi cần hiển thị
    let visibleTrips;

    if (search.keyword) {
        visibleTrips = searchResult;
    } else {
        visibleTrips = trips;
    }

    // xác định trạng thái vô hiệu hóa form đặt vé
    const isBookingDisabled = Boolean(pending) || trips.loading || Boolean(trips.error);


    return (
        <main id="home">

            {/* hiển thị phần giới thiệu trang chủ */}
            <HeroSection />

            {/* hiển thị form tìm kiếm chuyến đi */}
            <TripSearch
                onSearch={handleSearch}
            />

            {/* hiển thị danh sách chuyến đi */}
            <TripList
                trips={visibleTrips.data}
                loading={visibleTrips.loading}
                error={visibleTrips.error}
                onRetry={refreshData}
                onSelectTrip={handleSelectTrip}
            />

            {/* hiển thị form đặt vé */}
            <BookingForm
                trips={trips.data}
                selectedTripId={selectedTripId}
                onTripChange={setSelectedTripId}
                onCreateBooking={handleCreateBooking}
                disabled={isBookingDisabled}
                tripsLoading={trips.loading}
                tripsError={trips.error}
                onRetry={refreshData}
            />

            {/* hiển thị danh sách đơn đặt vé */}
            <BookingList
                bookings={bookings.data}
                loading={bookings.loading}
                error={bookings.error}
                onRetry={refreshData}
                onCancelBooking={handleCancelBooking}
                pending={pending}
                cancelError={cancelError}
                cancelSuccess={cancelSuccess}
            />

        </main>
    );
}

export default HomePage;