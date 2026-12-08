import { BusFront, Ticket } from 'lucide-react';
import '../styles/header.css';

function Header() {
    return (
        <header className="header">
            <div className="header-container">

                <a href="#home" className="header-brand">
                    <div className="brand-icon">
                        <BusFront size={24} strokeWidth={2} />
                    </div>

                    <div className="brand-text">
                        <span className="brand-name">
                            Mini Trip
                        </span>

                        <span className="brand-description">
                            Booking
                        </span>
                    </div>
                </a>

                <nav className="header-nav">
                    <a href="#home" className="nav-link active">
                        Trang chủ
                    </a>

                    <a href="#trips" className="nav-link">
                        Chuyến đi
                    </a>

                    <a href="#bookings" className="booking-button">
                        <Ticket size={18} />
                        Đơn đặt chỗ
                    </a>
                </nav>

            </div>
        </header>
    );
}

export default Header;