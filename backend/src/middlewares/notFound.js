import AppError from '../utils/AppError.js';

function notFound(req, res, next) {
    next(new AppError('Không tìm thấy API được yêu cầu.', 404));
}

export default notFound;
