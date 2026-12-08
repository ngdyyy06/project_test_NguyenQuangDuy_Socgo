import { apiRequest } from './apiClient.js';

// lấy danh sách và tìm kiếm chuyến đi
function getTrips(keyword = '', options = {}) {

    // URLSearchParams: dùng để xây dựng và mã hoá các tham số truy vấn trên URL
    const query = new URLSearchParams({ keyword });

    // gửi yêu cầu API
    return apiRequest(`/trips?${query}`, options);
}


// lấy chuyến đi theo id
function getTripById(tripId, options = {}) {
    return apiRequest(`/trips/${encodeURIComponent(tripId)}`, options);
}

// cho phép các file khác import và sdung 2 hàm trên
export { getTrips, getTripById };
