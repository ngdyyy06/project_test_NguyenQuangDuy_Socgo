import {
    BusFront,
    Search,
    Ticket,
    ClipboardList,
    ArrowUp
} from 'lucide-react';

import '../styles/footer.css';

const navigationLinks = [
    {
        id: 1,
        label: 'Trang chủ',
        href: '#home'
    },
    {
        id: 2,
        label: 'Danh sách chuyến đi',
        href: '#trips'
    },
    {
        id: 3,
        label: 'Đặt ghế',
        href: '#booking-form'
    },
    {
        id: 4,
        label: 'Đơn đặt chỗ',
        href: '#bookings'
    }
];

const features = [
    {
        id: 1,
        icon: Search,
        label: 'Tìm kiếm chuyến đi'
    },
    {
        id: 2,
        icon: Ticket,
        label: 'Đặt ghế trực tuyến'
    },
    {
        id: 3,
        icon: ClipboardList,
        label: 'Quản lý đơn đặt chỗ'
    }
];

function Footer() {
    const currentYear = new Date().getFullYear();

    function handleScrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches
                ? 'instant'
                : 'smooth'
        });
    }

    return (
        <footer className="footer">

            <div className="footer-container">

                <div className="footer-main">

                    {/* Brand */}

                    <div className="footer-brand-section">

                        <a
                            href="#home"
                            className="footer-brand"
                        >
                            <div className="footer-brand-icon">
                                <BusFront size={24} />
                            </div>

                            <span>Mini Trip Booking</span>
                        </a>

                        <p className="footer-description">
                            Nền tảng tìm kiếm chuyến đi,
                            đặt ghế và quản lý hành trình
                            đơn giản, thuận tiện.
                        </p>

                    </div>

                    {/* Navigation */}

                    <nav
                        className="footer-column"
                        aria-label="Điều hướng cuối trang"
                    >
                        <h2>Điều hướng</h2>

                        <ul className="footer-links">

                            {navigationLinks.map((link) => (
                                <li key={link.id}>

                                    <a href={link.href}>
                                        {link.label}
                                    </a>

                                </li>
                            ))}

                        </ul>
                    </nav>

                    {/* Features */}

                    <div className="footer-column">

                        <h2>Tính năng</h2>

                        <ul className="footer-features">

                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <li key={feature.id}>

                                        <Icon
                                            size={18}
                                            aria-hidden="true"
                                        />

                                        <span>
                                            {feature.label}
                                        </span>

                                    </li>
                                );
                            })}

                        </ul>

                    </div>

                </div>

                {/* Footer Bottom */}

                <div className="footer-bottom">

                    <p>
                        © {currentYear} Mini Trip Booking.
                    </p>

                    <div className="footer-bottom-right">

                        <p>
                            Developed by Nguyen Quang Duy
                        </p>

                        <button
                            type="button"
                            className="scroll-top-button"
                            onClick={handleScrollToTop}
                            aria-label="Quay về đầu trang"
                            title="Quay về đầu trang"
                        >
                            <ArrowUp size={20} />
                        </button>

                    </div>

                </div>

            </div>

        </footer>
    );
}

export default Footer;