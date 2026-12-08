function RequestStatus({ loading, error, onRetry, label }) {

    // hiển thị thông báo khi đang tải dữ liệu
    if (loading) {
        return (
            <div className="request-status" role="status">
                Đang tải {label}…
            </div>
        );
    }

    // hiển thị thông báo khi xảy ra lỗi
    if (error) {
        return (
            <div className="request-status request-error" role="alert">

                {/* hiển thị nội dung lỗi */}
                <p>{error}</p>

                {/* nút thực hiện tải lại dữ liệu */}
                <button
                    type="button"
                    className="reset-button"
                    onClick={onRetry}
                >
                    Thử lại
                </button>

            </div>
        );
    }

    return null;
}

export default RequestStatus;