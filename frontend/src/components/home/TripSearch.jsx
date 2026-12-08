import { useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';

import '../../styles/trip-search.css';

function TripSearch({ onSearch }) {

    // lưu từ khóa tìm kiếm
    const [keyword, setKeyword] = useState('');

    // lưu thông báo lỗi
    const [error, setError] = useState('');

    // xử lý khi người dùng thay đổi từ khóa
    function handleChange(event) {

        const value = event.target.value;

        // cập nhật từ khóa tìm kiếm
        setKeyword(value);

        // xóa thông báo lỗi cũ
        setError('');
    }

    // xử lý khi người dùng nhấn nút tìm kiếm
    function handleSearch(event) {

        // ngăn trình duyệt tải lại trang
        event.preventDefault();

        // loại bỏ khoảng trắng ở hai đầu từ khóa
        const normalizedKeyword = keyword.trim();

        // kiểm tra độ dài từ khóa
        if (normalizedKeyword.length > 100) {
            setError('Từ khóa không được vượt quá 100 ký tự.');
            return;
        }

        // xóa thông báo lỗi
        setError('');

        // thực hiện tìm kiếm theo từ khóa
        onSearch(normalizedKeyword);
    }

    // xử lý khi người dùng nhấn nút đặt lại
    function handleReset() {

        // xóa từ khóa tìm kiếm
        setKeyword('');

        // xóa thông báo lỗi
        setError('');

        // hiển thị lại toàn bộ danh sách chuyến đi
        onSearch('');
    }

    return (
        <section className="trip-search-section" id="trips">

            <div className="trip-search-container">

                <div className="trip-search-card">

                    {/* phần tiêu đề tìm kiếm */}
                    <div className="trip-search-heading">

                        <div className="trip-search-icon">
                            <Search size={24} />
                        </div>

                        <div>
                            <h2>Tìm kiếm chuyến đi</h2>

                            <p>Tìm hành trình phù hợp với bạn.</p>
                        </div>

                    </div>

                    {/* form tìm kiếm chuyến đi */}
                    <form
                        className="trip-search-form"
                        onSubmit={handleSearch}
                    >

                        <label htmlFor="trip-keyword">
                            Tên chuyến đi hoặc mã chuyến
                        </label>

                        <div className="trip-search-controls">

                            {/* ô nhập từ khóa tìm kiếm */}
                            <div className="trip-search-input">

                                <Search size={20} />

                                <input
                                    id="trip-keyword"
                                    type="text"
                                    value={keyword}
                                    onChange={handleChange}
                                    placeholder="Ví dụ: R01, Hải Phòng..."
                                    aria-invalid={Boolean(error)}
                                    aria-describedby={error ? 'search-error' : undefined}
                                />

                            </div>

                            {/* nút tìm kiếm chuyến đi */}
                            <button
                                type="submit"
                                className="search-button"
                            >
                                <Search size={18} />

                                Tìm kiếm
                            </button>

                            {/* nút đặt lại từ khóa tìm kiếm */}
                            <button
                                type="button"
                                className="reset-button"
                                onClick={handleReset}
                            >
                                <RotateCcw size={18} />

                                Đặt lại
                            </button>

                        </div>

                        {/* hiển thị thông báo nếu từ khóa không hợp lệ */}
                        {error && (
                            <p
                                id="search-error"
                                className="search-error"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}

                    </form>

                </div>

            </div>

        </section>
    );
}

export default TripSearch;