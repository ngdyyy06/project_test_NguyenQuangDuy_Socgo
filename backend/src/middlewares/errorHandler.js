import AppError from '../utils/AppError.js';

function errorHandler(error, req, res, next) {

    // kiểm tra phản hồi đã được gửi về frontend chưa
    if (res.headersSent) {
        return next(error);
    }

    // xử lý lỗi do lập trình viên chủ động tạo ra
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }

    // xử lý lỗi khi dữ liệu JSON không hợp lệ
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            message: 'JSON Request Body không hợp lệ.'
        });
    }

    // xử lý lỗi khi dữ liệu gửi lên vượt quá giới hạn
    if (error.type === 'entity.too.large') {
        return res.status(400).json({
            success: false,
            message: 'Request Body vượt quá giới hạn 10 KB.'
        });
    }

    // ghi lỗi vào console mà không để lộ thông tin cá nhân
    console.error(`[server] ${req.method}: lỗi nội bộ (${error.name})`);

    // trả về lỗi nội bộ máy chủ
    return res.status(500).json({
        success: false,
        message: 'Lỗi nội bộ máy chủ. Vui lòng thử lại sau.'
    });
}

export default errorHandler;