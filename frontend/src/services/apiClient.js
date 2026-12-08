// khai báo địa chỉ backend
const backendUrl = import.meta.env?.VITE_API_URL || 'http://localhost:3000/api';

// loại bỏ các dấu "/" ở cuối URL
const API_URL = backendUrl.replace(/\/+$/, '');


// xây dựng class xử lý lỗi API
class ApiError extends Error {

    constructor(message, status = 0) {
        super(message);

        this.name = 'ApiError';
        this.status = status;
    }
}


// hàm gửi yêu cầu HTTP đến backend
async function apiRequest(path, { body, headers, ...options } = {}) {

    // tạo URL đầy đủ của API
    const url = `${API_URL}${path}`;

    // chuẩn bị header mặc định
    const requestHeaders = {};

    // thêm Content-Type nếu yêu cầu có body
    if (body !== undefined) {
        requestHeaders['Content-Type'] = 'application/json';
    }

    // kết hợp header mặc định với header được truyền vào
    const finalHeaders = {
        ...requestHeaders,
        ...headers
    };

    // chuẩn bị dữ liệu gửi đến backend
    let requestBody;

    if (body !== undefined) {
        requestBody = JSON.stringify(body);
    }

    // khai báo biến lưu phản hồi HTTP
    let response;

    try {

        // gửi yêu cầu HTTP và chờ backend phản hồi
        response = await fetch(url, {
            ...options,
            headers: finalHeaders,
            body: requestBody
        });

    } catch (error) {

        // giữ nguyên lỗi nếu yêu cầu bị hủy
        // lỗi của Web API xuất hiện khi 1 tác vụ bất đồng bộ bị huỷ trước khi hoàn thành
        if (error.name === 'AbortError') {
            throw error;
        }

        // xử lý lỗi không thể kết nối backend
        throw new ApiError(
            'Không thể kết nối máy chủ. Vui lòng kiểm tra Backend và thử lại.'
        );
    }


    // khai báo biến lưu dữ liệu phản hồi
    let payload;

    try {

        // chuyển dữ liệu phản hồi từ JSON thành object JavaScript
        payload = await response.json();

    } catch (error) {

        // giữ nguyên lỗi nếu yêu cầu bị hủy
        if (error.name === 'AbortError') {
            throw error;
        }

        // xử lý lỗi phản hồi không đúng định dạng JSON
        throw new ApiError(
            'Máy chủ phản hồi không đúng định dạng JSON.',
            response.status
        );
    }


    // kiểm tra mã trạng thái HTTP
    if (!response.ok) {

        // khai báo thông báo lỗi mặc định
        let message = 'Yêu cầu thất bại. Vui lòng thử lại.';

        // sử dụng thông báo lỗi từ backend nếu hợp lệ
        if (typeof payload?.message === 'string') {
            message = payload.message;
        }

        // ném lỗi kèm theo mã trạng thái HTTP
        throw new ApiError(message, response.status);
    }


    // kiểm tra cấu trúc dữ liệu phản hồi từ backend
    if (payload?.success !== true || !Object.hasOwn(payload, 'data')) {
        throw new ApiError(
            'Dữ liệu phản hồi từ máy chủ không hợp lệ.',
            response.status
        );
    }

    // trả về dữ liệu nhận được từ backend
    return payload.data;
}

export {
    apiRequest,
    ApiError
};