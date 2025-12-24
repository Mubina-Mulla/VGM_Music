import { useState } from 'react';
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ServiceSidebar = ({ items, title }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isOpen, setIsOpen] = useState(true);

    const goNext = () => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
    };

    const goPrev = () => {
        setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
    };

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    return (
        <>
            <aside className={`service-sidebar ${isOpen ? 'open' : 'closed'}`}>
                <button className="sidebar-toggle" onClick={toggleSidebar}>
                    {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                </button>

                <div className="sidebar-content">
                    <div className="sidebar-header">
                        <h3>{title}</h3>
                    </div>

                    <div className="sidebar-slider">
                        <button
                            className="nav-btn nav-prev"
                            onClick={goPrev}
                            aria-label="Previous"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div className="slider-content">
                            <div className="slide-item" key={currentIndex}>
                                <div className="item-icon">
                                    {items[currentIndex].icon && React.createElement(items[currentIndex].icon, { size: 32 })}
                                </div>
                                <h4 className="item-title">{items[currentIndex].title}</h4>
                                <p className="item-description">{items[currentIndex].description}</p>
                            </div>
                        </div>

                        <button
                            className="nav-btn nav-next"
                            onClick={goNext}
                            aria-label="Next"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>

                    <div className="sidebar-dots">
                        {items.map((_, index) => (
                            <button
                                key={index}
                                className={`dot ${index === currentIndex ? 'active' : ''}`}
                                onClick={() => setCurrentIndex(index)}
                                aria-label={`Go to item ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </aside>

            <style jsx>{`
                .service-sidebar {
                    position: fixed;
                    right: 0;
                    top: 80px;
                    height: calc(100vh - 80px);
                    width: 420px;
                    background: var(--glass-bg);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border-left: 1px solid var(--glass-border);
                    box-shadow: var(--shadow-xl);
                    z-index: 50;
                    transition: transform var(--transition-base);
                    display: flex;
                    flex-direction: column;
                }

                .service-sidebar.closed {
                    transform: translateX(calc(100% - 40px));
                }

                .sidebar-toggle {
                    position: absolute;
                    left: -40px;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 40px;
                    height: 80px;
                    background: var(--glass-bg);
                    backdrop-filter: blur(20px);
                    border: 1px solid var(--glass-border);
                    border-right: none;
                    border-radius: var(--radius-lg) 0 0 var(--radius-lg);
                    color: var(--color-text-primary);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all var(--transition-base);
                    box-shadow: var(--shadow-lg);
                }

                .sidebar-toggle:hover {
                    background: rgba(255, 255, 255, 0.1);
                    transform: translateY(-50%) translateX(-2px);
                }

                .sidebar-content {
                    padding: var(--space-xl);
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    overflow-y: auto;
                }

                .sidebar-header {
                    margin-bottom: var(--space-xl);
                    padding-bottom: var(--space-lg);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }

                .sidebar-header h3 {
                    font-size: 1.5rem;
                    font-weight: 700;
                    background: var(--gradient-primary);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .sidebar-slider {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: var(--space-lg);
                    padding: var(--space-lg) 0;
                }

                .nav-btn {
                    width: 36px;
                    height: 36px;
                    border-radius: var(--radius-full);
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    color: var(--color-text-primary);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all var(--transition-base);
                }

                .nav-btn:hover {
                    background: rgba(255, 255, 255, 0.1);
                    border-color: var(--color-primary);
                    transform: scale(1.1);
                }

                .slider-content {
                    flex: 1;
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .slide-item {
                    text-align: center;
                    animation: slideIn 0.4s ease-out;
                    padding: var(--space-lg);
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                .item-icon {
                    width: 80px;
                    height: 80px;
                    margin: 0 auto var(--space-lg);
                    background: var(--gradient-primary);
                    border-radius: var(--radius-xl);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    box-shadow: var(--shadow-glow);
                    animation: pulse 2s ease-in-out infinite;
                }

                @keyframes pulse {
                    0%, 100% {
                        box-shadow: var(--shadow-glow);
                    }
                    50% {
                        box-shadow: var(--shadow-glow-accent);
                    }
                }

                .item-title {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin-bottom: var(--space-sm);
                    color: var(--color-text-primary);
                }

                .item-description {
                    font-size: 0.9375rem;
                    color: var(--color-text-secondary);
                    line-height: 1.6;
                }

                .category-badge {
                    display: inline-block;
                    padding: 0.375rem 0.875rem;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    border-radius: var(--radius-full);
                    margin-bottom: var(--space-md);
                    animation: fadeIn 0.3s ease-out;
                }

                .category-badge.music {
                    background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.2));
                    color: var(--color-primary-light);
                    border: 1px solid rgba(168, 85, 247, 0.4);
                }

                .category-badge.marketing {
                    background: linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(59, 130, 246, 0.2));
                    color: hsl(195, 95%, 65%);
                    border: 1px solid rgba(6, 182, 212, 0.4);
                }

                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                .sidebar-dots {
                    display: flex;
                    justify-content: center;
                    gap: var(--space-sm);
                    padding: var(--space-lg) 0;
                }

                .dot {
                    width: 12px;
                    height: 12px;
                    border-radius: var(--radius-full);
                    background: rgba(255, 255, 255, 0.2);
                    border: none;
                    cursor: pointer;
                    transition: all var(--transition-base);
                }

                .dot:hover {
                    background: rgba(255, 255, 255, 0.4);
                    transform: scale(1.2);
                }

                .dot.active {
                    background: var(--gradient-primary);
                    width: 32px;
                    border-radius: 6px;
                    box-shadow: var(--shadow-glow);
                }

                @media (max-width: 1024px) {
                    .service-sidebar {
                        width: 360px;
                    }
                }

                @media (max-width: 768px) {
                    .service-sidebar {
                        top: 70px;
                        height: calc(100vh - 70px);
                        width: 100%;
                        max-width: 420px;
                    }

                    .service-sidebar.closed {
                        transform: translateX(100%);
                    }

                    .sidebar-toggle {
                        left: -40px;
                    }
                }
            `}</style>
        </>
    );
};

export default ServiceSidebar;
