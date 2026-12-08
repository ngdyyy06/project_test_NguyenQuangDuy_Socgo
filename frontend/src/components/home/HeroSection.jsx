import {
    ArrowRight,
    BusFront,
    MapPin,
    Search,
    Ticket,
    ClipboardList
} from 'lucide-react';

import '../../styles/hero.css';

const features = [
    {
        id: 1,
        icon: Search,
        label: 'Tìm kiếm dễ dàng'
    },
    {
        id: 2,
        icon: Ticket,
        label: 'Đặt ghế nhanh chóng'
    },
    {
        id: 3,
        icon: ClipboardList,
        label: 'Quản lý đơn đặt chỗ'
    }
];

function HeroSection() {
    return (
        <section className="hero">

            <div className="hero-container">

                <div className="hero-main">

                    <div className="hero-content">

                        <span className="hero-label">
                            ĐẶT VÉ NHANH CHÓNG
                        </span>

                        <h1 className="hero-title">
                            Mọi hành trình
                            <span>bắt đầu từ đây.</span>
                        </h1>

                        <p className="hero-description">
                            Tìm kiếm chuyến đi phù hợp,
                            đặt ghế dễ dàng và quản lý
                            hành trình của bạn.
                        </p>

                        <a
                            href="#trips"
                            className="hero-button"
                        >
                            Khám phá chuyến đi
                            <ArrowRight size={20} />
                        </a>

                    </div>

                    <div
                        className="hero-visual"
                        aria-hidden="true"
                    >
                        <div className="hero-circle">

                            <div className="hero-inner-circle">
                                <BusFront
                                    size={150}
                                    strokeWidth={1.3}
                                />
                            </div>

                            <div className="hero-location">
                                <MapPin size={30} />
                            </div>

                        </div>
                    </div>

                </div>

                <div className="hero-features">

                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                className="hero-feature"
                                key={feature.id}
                            >
                                <Icon size={22} />

                                <span>
                                    {feature.label}
                                </span>
                            </div>
                        );
                    })}

                </div>

            </div>

        </section>
    );
}

export default HeroSection;