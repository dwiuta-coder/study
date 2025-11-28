/**
 * Portfolio Homepage - Interactive Scripts
 * Implements smooth scrolling, scroll animations, and microinteractions
 * Accessibility-first approach with reduced motion support
 */

// ===================================
// Utility Functions
// ===================================

/**
 * Check if user prefers reduced motion
 */
const prefersReducedMotion = () => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Debounce function for performance optimization
 */
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Check if element is in viewport
 */
const isInViewport = (element, offset = 0) => {
    const rect = element.getClientBoundingClientRect();
    return (
        rect.top <= (window.innerHeight || document.documentElement.clientHeight) - offset &&
        rect.bottom >= offset
    );
};

// ===================================
// Scroll Animations (AOS - Animate On Scroll)
// ===================================

class ScrollAnimations {
    constructor() {
        this.elements = document.querySelectorAll('[data-aos]');
        this.animated = new Set();
        this.init();
    }

    init() {
        if (prefersReducedMotion()) {
            // Skip animations if user prefers reduced motion
            this.elements.forEach(el => el.classList.add('aos-animate'));
            return;
        }

        this.observe();
        // Initial check for elements already in viewport
        this.checkElements();
    }

    observe() {
        // Use Intersection Observer for better performance
        if ('IntersectionObserver' in window) {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -10% 0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !this.animated.has(entry.target)) {
                        this.animateElement(entry.target);
                    }
                });
            }, observerOptions);

            this.elements.forEach(el => observer.observe(el));
        } else {
            // Fallback to scroll event for older browsers
            window.addEventListener('scroll', debounce(() => this.checkElements(), 100));
        }
    }

    checkElements() {
        this.elements.forEach(el => {
            if (isInViewport(el, 100) && !this.animated.has(el)) {
                this.animateElement(el);
            }
        });
    }

    animateElement(element) {
        const delay = element.getAttribute('data-aos-delay') || 0;

        setTimeout(() => {
            element.classList.add('aos-animate');
            this.animated.add(element);
        }, parseInt(delay));
    }
}

// ===================================
// Smooth Scrolling for Anchor Links
// ===================================

class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');

                // Skip if href is just "#"
                if (href === '#') return;

                const target = document.querySelector(href);

                if (target) {
                    e.preventDefault();
                    this.scrollToElement(target);
                }
            });
        });
    }

    scrollToElement(element) {
        const headerOffset = 80; // Account for sticky header
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        if (prefersReducedMotion()) {
            window.scrollTo({
                top: offsetPosition
            });
        } else {
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }
}

// ===================================
// Header Scroll Behavior
// ===================================

class HeaderScroll {
    constructor() {
        this.header = document.querySelector('.header');
        this.scrollThreshold = 100;
        this.lastScroll = 0;
        this.init();
    }

    init() {
        if (!this.header) return;

        window.addEventListener('scroll', debounce(() => {
            this.handleScroll();
        }, 10));
    }

    handleScroll() {
        const currentScroll = window.pageYOffset;

        // Add shadow when scrolled
        if (currentScroll > this.scrollThreshold) {
            this.header.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
        } else {
            this.header.style.boxShadow = 'none';
        }

        this.lastScroll = currentScroll;
    }
}

// ===================================
// Project Card Tilt Effect
// ===================================

class CardTilt {
    constructor() {
        this.cards = document.querySelectorAll('.project-card');
        this.init();
    }

    init() {
        if (prefersReducedMotion()) return;

        this.cards.forEach(card => {
            card.addEventListener('mousemove', (e) => this.handleMouseMove(e, card));
            card.addEventListener('mouseleave', () => this.handleMouseLeave(card));
        });
    }

    handleMouseMove(e, card) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    }

    handleMouseLeave(card) {
        card.style.transform = '';
    }
}

// ===================================
// Expertise Card Hover Effect
// ===================================

class ExpertiseCards {
    constructor() {
        this.cards = document.querySelectorAll('.expertise-card');
        this.init();
    }

    init() {
        if (prefersReducedMotion()) return;

        this.cards.forEach(card => {
            card.addEventListener('mouseenter', () => this.handleMouseEnter(card));
        });
    }

    handleMouseEnter(card) {
        const icon = card.querySelector('.expertise-icon');
        if (!icon) return;

        // Add a subtle bounce animation
        icon.style.animation = 'none';
        setTimeout(() => {
            icon.style.animation = '';
        }, 10);
    }
}

// ===================================
// Scroll Progress Indicator
// ===================================

class ScrollProgress {
    constructor() {
        this.createProgressBar();
        this.init();
    }

    createProgressBar() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #FF6B6B 0%, #38B2AC 100%);
            z-index: 1000;
            transition: width 0.1s ease-out;
        `;
        document.body.appendChild(progressBar);
        this.progressBar = progressBar;
    }

    init() {
        window.addEventListener('scroll', debounce(() => {
            this.updateProgress();
        }, 10));
    }

    updateProgress() {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.pageYOffset / windowHeight) * 100;
        this.progressBar.style.width = `${scrolled}%`;
    }
}

// ===================================
// Button Ripple Effect
// ===================================

class RippleEffect {
    constructor() {
        this.buttons = document.querySelectorAll('.btn');
        this.init();
    }

    init() {
        if (prefersReducedMotion()) return;

        this.buttons.forEach(button => {
            button.addEventListener('click', (e) => this.createRipple(e, button));
        });
    }

    createRipple(event, button) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            top: ${y}px;
            left: ${x}px;
            pointer-events: none;
        `;

        // Ensure button has position relative
        if (getComputedStyle(button).position === 'static') {
            button.style.position = 'relative';
        }
        button.style.overflow = 'hidden';

        button.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
}

// Add ripple animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===================================
// Lazy Loading Images (Future Enhancement)
// ===================================

class LazyLoad {
    constructor() {
        this.images = document.querySelectorAll('img[data-src]');
        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadImage(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            });

            this.images.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback: load all images immediately
            this.images.forEach(img => this.loadImage(img));
        }
    }

    loadImage(img) {
        const src = img.getAttribute('data-src');
        if (!src) return;

        img.src = src;
        img.removeAttribute('data-src');
    }
}

// ===================================
// Keyboard Navigation Enhancement
// ===================================

class KeyboardNav {
    constructor() {
        this.init();
    }

    init() {
        // Add visual indicator for keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-nav');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        });
    }
}

// Add keyboard navigation styles
const keyboardStyle = document.createElement('style');
keyboardStyle.textContent = `
    body:not(.keyboard-nav) *:focus {
        outline: none;
    }

    body.keyboard-nav *:focus {
        outline: 3px solid #38B2AC;
        outline-offset: 2px;
    }
`;
document.head.appendChild(keyboardStyle);

// ===================================
// Performance Monitoring
// ===================================

class PerformanceMonitor {
    constructor() {
        this.init();
    }

    init() {
        // Log performance metrics in development
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = window.performance.timing;
                    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                    console.log(`Page load time: ${pageLoadTime}ms`);
                }, 0);
            });
        }
    }
}

// ===================================
// Initialize All Components
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    // Core functionality
    new ScrollAnimations();
    new SmoothScroll();
    new HeaderScroll();

    // Interactive enhancements
    new CardTilt();
    new ExpertiseCards();
    new ScrollProgress();
    new RippleEffect();
    new LazyLoad();
    new KeyboardNav();

    // Performance monitoring (development only)
    new PerformanceMonitor();

    // Announce page load to screen readers
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = 'Page loaded successfully';
    document.body.appendChild(announcement);

    // Add screen reader only class
    const srStyle = document.createElement('style');
    srStyle.textContent = `
        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border-width: 0;
        }
    `;
    document.head.appendChild(srStyle);
});

// ===================================
// Handle Window Resize
// ===================================

window.addEventListener('resize', debounce(() => {
    // Re-calculate any position-dependent elements
    // Currently handled by CSS, but available for future enhancements
}, 250));

// ===================================
// Export for potential module usage
// ===================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ScrollAnimations,
        SmoothScroll,
        HeaderScroll,
        CardTilt,
        ExpertiseCards,
        ScrollProgress,
        RippleEffect,
        LazyLoad,
        KeyboardNav,
        PerformanceMonitor
    };
}
