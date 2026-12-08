import {
    getTrips,
    getTripById
} from '../data/store.js';

import normalizeText from '../utils/normalizeText.js';

// lấy danh sách chuyến đi hoặc tìm kiếm theo từ khóa
function findAllTrips(keyword = '') {

    // lấy danh sách tất cả chuyến đi
    const trips = getTrips();

    // chuẩn hóa từ khóa tìm kiếm
    const normalizedKeyword = normalizeText(keyword);

    if (!normalizedKeyword) {
        return trips;
    }

    const filteredTrips = trips.filter((trip) => {

        // chuẩn hóa tên và ID chuyến đi
        const normalizedName = normalizeText(trip.name);
        const normalizedId = normalizeText(trip.id);

        // kiểm tra tên hoặc ID có chứa từ khóa không
        const matchName = normalizedName.includes(normalizedKeyword);
        const matchId = normalizedId.includes(normalizedKeyword);

        return matchName || matchId;
    });

    return filteredTrips;
}

// tìm chuyến đi theo ID
function findTripById(tripId) {

    const trimmedId = tripId.trim();

    const normalizedId = trimmedId.toUpperCase();

    // tìm chuyến đi theo ID đã chuẩn hóa
    const trip = getTripById(normalizedId);

    return trip;
}

// kiểm tra chuyến đi có tồn tại không
function tripExists(tripId) {

    const trip = findTripById(tripId);

    if (trip) {
        return true;
    }

    return false;
}

export {
    findAllTrips,
    findTripById,
    tripExists
};