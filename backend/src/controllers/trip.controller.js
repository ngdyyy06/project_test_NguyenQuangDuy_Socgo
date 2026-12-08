import { findAllTrips, findTripById } from '../services/trip.service.js';
import AppError from '../utils/AppError.js';

// lấy danh sách chuyến đi
function getTrips(req, res) {
    // lấy từ khóa tìm kiếm từ URL
    let keyword = req.query.keyword;

    if (keyword === undefined) {
        keyword = '';
    }

    // kiểm tra tính hợp lệ của từ khóa
    if (typeof keyword !== 'string' || keyword.trim().length > 100) {
        throw new AppError('Từ khóa phải là chuỗi không quá 100 ký tự.');
    }

    // lấy danh sách chuyến đi từ Service
    const trips = findAllTrips(keyword);

    // trả kết quả về Frontend
    res.json({
        success: true,
        data: trips
    });
}

// lấy thông tin chuyến đi theo ID
function getTripById(req, res) {
    // Lấy ID chuyến đi từ URL
    const id = req.params.id;

    // tìm chuyến đi theo ID
    const trip = findTripById(id);

    // kiểm tra chuyến đi có tồn tại không
    if (!trip) {
        throw new AppError('Không tìm thấy chuyến đi.', 404);
    }

    // trả kết quả về Frontend
    res.json({
        success: true,
        data: trip
    });
}

export {
    getTrips,
    getTripById
};