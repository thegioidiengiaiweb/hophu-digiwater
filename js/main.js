document.addEventListener('DOMContentLoaded', () => {
    // Helper: bind both mouse and touch events for hover-like behaviour on mobile
    const addHoverTouch = (el, onEnter, onLeave) => {
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
        el.addEventListener('touchstart', onEnter, { passive: true });
        el.addEventListener('touchend',   onLeave, { passive: true });
    };
    // Header Scroll Effect
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

window.addEventListener('scroll', () => {
    document.getElementById('header')
        .classList.toggle('scrolled', window.scrollY > 50);
});

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, #mobile-menu .btn');

    const toggleMenu = () => {
        mobileMenu.classList.toggle('translate-x-full');
        if (mobileMenu.classList.contains('translate-x-full')) {
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
        } else {
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
        }
    };

    menuToggle?.addEventListener('click', toggleMenu);
    menuClose?.addEventListener('click', toggleMenu);
    mobileLinks.forEach(link => link.addEventListener('click', toggleMenu));

    // Reveal Animations on Scroll
    const revealElements = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        const triggerBottom = window.innerHeight * 0.85;
        revealElements.forEach(el => {
            const elTop = el.getBoundingClientRect().top;
            if (elTop < triggerBottom) {
                el.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Initial check

    // Vietnam Map Interactivity
    const markers = document.querySelectorAll('.map-marker');
    const regionInfos = document.querySelectorAll('.region-info');
    const regions = ['north', 'central', 'south'];
    let currentRegionIdx = 0;
    let mapInterval;

    const activateRegion = (regionId) => {
        // Update index
        currentRegionIdx = regions.indexOf(regionId);
        
        // Reset
        markers.forEach(m => m.classList.remove('active'));
        regionInfos.forEach(info => info.classList.remove('active'));

        // Activate
        const marker = document.querySelector(`.map-marker.${regionId}`);
        const info = document.getElementById(`info-${regionId}`);
        
        marker?.classList.add('active');
        info?.classList.add('active');
    };

    const startMapRotation = () => {
        clearInterval(mapInterval);
        mapInterval = setInterval(() => {
            currentRegionIdx = (currentRegionIdx + 1) % regions.length;
            activateRegion(regions[currentRegionIdx]);
        }, 4000);
    };

    const stopMapRotation = () => {
        clearInterval(mapInterval);
    };

    // Event listeners for markers
    markers.forEach(marker => {
        marker.addEventListener('click', () => {
            const region = marker.getAttribute('data-region');
            activateRegion(region);
            startMapRotation(); // Reset timer
        });

        addHoverTouch(
            marker,
            () => { activateRegion(marker.getAttribute('data-region')); stopMapRotation(); },
            () => { startMapRotation(); }
        );
    });

    // Event listeners for info boxes
    regionInfos.forEach(info => {
        const regionId = info.id.replace('info-', '');

        info.addEventListener('click', () => {
            activateRegion(regionId);
            startMapRotation(); // Reset timer
        });

        addHoverTouch(
            info,
            () => { activateRegion(regionId); stopMapRotation(); },
            () => { startMapRotation(); }
        );
    });

    // Initial start
    activateRegion(regions[0]);
    startMapRotation();

    // Form Handling
    const contactForm = document.getElementById('contact-form');
    contactForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData.entries());
        
        // Simple UI feedback
        const btn = contactForm.querySelector('button');
        const originalText = btn.innerText;
        btn.innerText = 'Đang gửi...';
        btn.disabled = true;

        setTimeout(() => {
            // Replace alert with a custom toast
            const toast = document.createElement('div');
            toast.className = 'fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl z-[100] animate-bounce-in';
            toast.innerHTML = `
                <div class="flex items-center gap-3">
                    <span class="text-emerald-400 text-xl">✓</span>
                    <p class="font-medium">Cảm ơn bạn đã liên hệ! DigiWater sẽ phản hồi sớm nhất có thể.</p>
                </div>
            `;
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.classList.add('animate-bounce-out');
                setTimeout(() => toast.remove(), 500);
            }, 4000);

            contactForm.reset();
            btn.innerText = originalText;
            btn.disabled = false;
        }, 1500);
    });

    // Particle/Water Effect in Hero (Simple Canvas)
    const initHeroParticles = () => {
        const container = document.getElementById('hero-canvas-container');
        if (!container) return;

        const canvas = document.createElement('canvas');
        container.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        let width, height, particles;

        const resize = () => {
            width = canvas.width = container.offsetWidth;
            height = canvas.height = container.offsetHeight;
        };

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
                this.opacity = Math.random() * 0.5 + 0.1;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x > width) this.x = 0;
                if (this.x < 0) this.x = width;
                if (this.y > height) this.y = 0;
                if (this.y < 0) this.y = height;
            }

            draw() {
                ctx.fillStyle = `rgba(56, 189, 248, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const init = () => {
            resize();
            particles = [];
            for (let i = 0; i < 100; i++) {
                particles.push(new Particle());
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        init();
        animate();
    };

    initHeroParticles();

    // Scientific Section Particles
    const initScientificParticles = () => {
        const container = document.getElementById('scientific-canvas-container');
        if (!container) return;

        const canvas = document.createElement('canvas');
        container.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        let width, height, particles;

        const resize = () => {
            width = canvas.width = container.offsetWidth;
            height = canvas.height = container.offsetHeight;
        };

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.5 + 0.5;
                this.speedX = Math.random() * 0.3 - 0.15;
                this.speedY = Math.random() * 0.3 - 0.15;
                this.opacity = Math.random() * 0.3 + 0.1;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x > width) this.x = 0;
                if (this.x < 0) this.x = width;
                if (this.y > height) this.y = 0;
                if (this.y < 0) this.y = height;
            }

            draw() {
                ctx.fillStyle = `rgba(14, 165, 233, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const init = () => {
            resize();
            particles = [];
            for (let i = 0; i < 60; i++) {
                particles.push(new Particle());
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        init();
        animate();
    };

    initScientificParticles();

    // Testimonial Slider Logic (Loop back to start + Touch Swipe)
    const initTestimonialSlider = () => {
        const container = document.querySelector('.testimonial-slider-container');
        const track = document.getElementById('testimonial-track');
        const dotsContainer = document.getElementById('testimonial-dots');

        if (!track || !container) return;

        const slides = Array.from(track.children);
        const slideCount = slides.length;

        let currentIndex = 0;
        let isPaused = false;       // true khi đang giữ ngón tay hoặc hover chuột
        let interval;
        let isTransitioning = false;

        // ---- Dots ----
        if (dotsContainer) {
            dotsContainer.innerHTML = '';
            slides.forEach((_, i) => {
                const dot = document.createElement('button');
                dot.className = 'w-2 h-2 rounded-full bg-slate-300 transition-all duration-300 hover:bg-sky-400';
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.addEventListener('click', () => {
                    if (isTransitioning) return;
                    isTransitioning = true;
                    currentIndex = i;
                    updateSlider();
                    stopAutoSlide();
                    startAutoSlide();
                });
                dotsContainer.appendChild(dot);
            });
        }

        // ---- Core update ----
        const updateSlider = (smooth = true) => {
            const containerWidth = container.offsetWidth;
            if (!slides.length) return;
            const slideWidth = slides[0].offsetWidth;
            if (slideWidth === 0) return;

            track.style.transition = smooth
                ? 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                : 'none';

            const offset = containerWidth / 2 - slideWidth / 2 - currentIndex * slideWidth;
            track.style.transform = `translateX(${offset}px)`;

            slides.forEach((slide, index) => {
                slide.classList.toggle('is-active', index === currentIndex);
            });

            if (dotsContainer) {
                Array.from(dotsContainer.children).forEach((dot, i) => {
                    const active = i === currentIndex;
                    dot.classList.toggle('bg-sky-500', active);
                    dot.classList.toggle('w-6', active);
                    dot.classList.toggle('bg-slate-300', !active);
                    dot.classList.toggle('w-2', !active);
                });
            }

            setTimeout(() => { isTransitioning = false; }, 500);
        };

        const goTo = (index) => {
            if (isTransitioning) return;
            isTransitioning = true;
            currentIndex = ((index % slideCount) + slideCount) % slideCount;
            updateSlider();
        };

        const nextSlide = () => {
            if (isPaused || isTransitioning) return;
            goTo(currentIndex + 1);
        };

        const startAutoSlide = () => {
            clearInterval(interval);
            interval = setInterval(nextSlide, 3000); // 3 giây
        };

        const stopAutoSlide = () => clearInterval(interval);

        // ---- Click slide để di chuyển đến ----
        slides.forEach((slide, index) => {
            slide.style.cursor = 'pointer';
            slide.addEventListener('click', () => {
                if (isTransitioning) return;
                goTo(index);
                stopAutoSlide();
                startAutoSlide();
            });
        });

        // ---- Desktop: hover chuột thì dừng ----
        container.addEventListener('mouseenter', () => isPaused = true);
        container.addEventListener('mouseleave', () => isPaused = false);

        // ---- Touch/Swipe: kéo ngón tay để chuyển slide ----
        let touchStartX = 0;
        let touchStartY = 0;
        let touchCurrentX = 0;
        let isDragging = false;
        let touchStartOffset = 0; // vị trí translateX lúc bắt đầu chạm

        const getCurrentOffset = () => {
            const matrix = new DOMMatrixReadOnly(track.style.transform || 'translateX(0)');
            return matrix.m41;
        };

        container.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            touchStartOffset = getCurrentOffset();
            isDragging = false;
            isPaused = true; // giữ ngón → đứng im
            stopAutoSlide();
            track.style.transition = 'none'; // tắt animation khi kéo
        }, { passive: true });

        container.addEventListener('touchmove', (e) => {
            if (!isPaused) return;
            const dx = e.touches[0].clientX - touchStartX;
            const dy = e.touches[0].clientY - touchStartY;

            // Chỉ coi là kéo ngang nếu dx > dy (tránh conflict với scroll dọc)
            if (!isDragging && Math.abs(dx) < Math.abs(dy)) return;
            isDragging = true;

            touchCurrentX = e.touches[0].clientX;
            const dragOffset = touchCurrentX - touchStartX;
            track.style.transform = `translateX(${touchStartOffset + dragOffset}px)`;
        }, { passive: true });

        container.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            const absDx = Math.abs(dx);

            if (isDragging && absDx > 40) {
                // Vuốt đủ dài → chuyển slide
                if (dx < 0) {
                    goTo(currentIndex + 1); // sang phải
                } else {
                    goTo(currentIndex - 1); // sang trái
                }
            } else {
                // Không vuốt đủ → snap về slide hiện tại
                updateSlider(true);
            }

            isDragging = false;
            isPaused = false; // buông ngón → tiếp tục chạy
            startAutoSlide();
        }, { passive: true });

        // ---- Init ----
        setTimeout(() => {
            updateSlider(false);
            startAutoSlide();
        }, 100);

        // Handle resize
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => updateSlider(false), 250);
        });
    };

    initTestimonialSlider();

    // Why DigiWater Card Rotation
    const initWhyDigiWaterRotation = () => {
        const cards = document.querySelectorAll('.why-card');
        const grid = document.getElementById('why-digiwater-grid');
        if (!cards.length || !grid) return;

        let currentIndex = -1;
        let interval;
        let isPaused = false;

        const highlightNext = () => {
            if (isPaused) return;
            
            // Remove active from all
            cards.forEach(card => card.classList.remove('is-active'));
            
            // Increment and highlight
            currentIndex = (currentIndex + 1) % cards.length;
            cards[currentIndex].classList.add('is-active');
        };

        const startRotation = () => {
            clearInterval(interval);
            interval = setInterval(highlightNext, 4000);
            highlightNext(); // Immediate first highlight
        };

        addHoverTouch(
            grid,
            () => {
                isPaused = true;
                clearInterval(interval);
                cards.forEach(card => card.classList.remove('is-active'));
            },
            () => {
                isPaused = false;
                startRotation();
            }
        );

        // Start initially
        startRotation();
    };

    initWhyDigiWaterRotation();

    // ================================================================
    //  MOBILE TOUCH EFFECTS
    //  - IntersectionObserver: thêm .is-inview khi card lướt vào màn hình
    //  - Chỉ chạy trên touch device (hover: none)
    // ================================================================
    const initMobileTouchEffects = () => {
        // Chỉ chạy trên thiết bị không hỗ trợ hover (touch)
        if (window.matchMedia('(hover: hover)').matches) return;

        // Danh sách tất cả các selector cần theo dõi
        const selectors = [
            // INDEX
            '[data-hover-card]',
            // SERVICES
            '[data-step-icon]',
            '[data-branch-card]',
            '[data-regional-card]',
            '[data-equipment-card]',
            '[data-result-card]',
            // ABOUT
            '[data-why-card]',
            '[data-mission-card]',
            '[data-ecosystem-link]',
            '[data-philosophy-card]',
            // CONTACT
            '[data-tel-card]',
            '[data-commitment-box]',
        ].join(', ');

        const elements = document.querySelectorAll(selectors);
        if (!elements.length) return;

        // IntersectionObserver: khi element vào tầm nhìn 20% → thêm .is-inview
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-inview');
                } else {
                    // Xóa khi ra khỏi màn hình để hiệu ứng lặp lại khi scroll lại
                    entry.target.classList.remove('is-inview');
                }
            });
        }, {
            threshold: 0.15,   // 15% element visible → kích hoạt
            rootMargin: '0px 0px -40px 0px',  // một chút margin bottom để không trigger quá sớm
        });

        elements.forEach(el => observer.observe(el));
    };

    initMobileTouchEffects();
});
