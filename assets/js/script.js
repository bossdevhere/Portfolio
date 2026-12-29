document.addEventListener("DOMContentLoaded", function () {
    initializePortfolio();
});

function initializePortfolio() {
    /*=============== SAFE LUCIDE INITIALIZATION ===============*/
    try {
        if (window.lucide) {
            lucide.createIcons();
        }
    } catch (e) {
        console.warn('Lucide icon note:', e);
    }

    /*=============== THEME SWITCHER ===============*/
    const themeButton = document.getElementById('theme-button');
    const darkTheme = 'dark';

    const updateThemeIcon = () => {
        if (!themeButton) return;
        const isDarkMode = document.documentElement.classList.contains(darkTheme);
        themeButton.innerHTML = `<i data-lucide="${isDarkMode ? 'sun' : 'moon'}" class="w-4 h-4"></i>`;
        themeButton.setAttribute('title', isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        themeButton.setAttribute('aria-label', isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        try {
            if (window.lucide) lucide.createIcons();
        } catch(e) {}
    };

    const applyInitialTheme = () => {
        const savedTheme = localStorage.getItem('selected-theme');
        // Default to luxury dark theme unless user explicitly saved 'light'
        if (savedTheme === 'light') {
            document.documentElement.classList.remove(darkTheme);
        } else {
            document.documentElement.classList.add(darkTheme);
        }
        updateThemeIcon();
    };

    applyInitialTheme();

    if (themeButton) {
        themeButton.addEventListener('click', () => {
            document.documentElement.classList.toggle(darkTheme);
            const currentTheme = document.documentElement.classList.contains(darkTheme) ? darkTheme : 'light';
            localStorage.setItem('selected-theme', currentTheme);
            updateThemeIcon();
        });
    }

    /*=============== MOBILE NAVIGATION ===============*/
    const navMenu = document.getElementById('mobile-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const navOverlay = document.getElementById('mobile-menu-overlay');
    let overlayHideTimer = null;
    let isMenuOpen = false;

    const openMenu = () => {
        if (!navMenu) return;
        isMenuOpen = true;
        if (overlayHideTimer) {
            clearTimeout(overlayHideTimer);
            overlayHideTimer = null;
        }
        navMenu.classList.remove('-right-full');
        navMenu.classList.add('right-0');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
        if (navOverlay) {
            navOverlay.classList.remove('hidden');
            requestAnimationFrame(() => navOverlay.classList.remove('opacity-0'));
        }
        document.body.classList.add('overflow-hidden');
    };

    const closeMenu = () => {
        if (!navMenu || !isMenuOpen) return;
        isMenuOpen = false;
        navMenu.classList.remove('right-0');
        navMenu.classList.add('-right-full');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
        if (navOverlay) {
            navOverlay.classList.add('opacity-0');
            overlayHideTimer = setTimeout(() => {
                navOverlay.classList.add('hidden');
                overlayHideTimer = null;
            }, 300);
        }
        document.body.classList.remove('overflow-hidden');
    };

    if (navToggle) navToggle.addEventListener('click', openMenu);
    if (navClose) navClose.addEventListener('click', closeMenu);
    if (navOverlay) navOverlay.addEventListener('click', closeMenu);

    const navLinks = document.querySelectorAll('#mobile-menu .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isMenuOpen) {
            closeMenu();
        }
    });

    /*=============== HIGH-PERFORMANCE UNIFIED SCROLL HANDLER ===============*/
    const header = document.getElementById('header');
    const scrollUpBtn = document.getElementById('scroll-up');
    const sections = document.querySelectorAll('section[id]');
    const navPillLinks = document.querySelectorAll('.nav-tab');

    let cachedSectionOffsets = [];
    const updateCachedOffsets = () => {
        cachedSectionOffsets = Array.from(sections).map(sec => ({
            id: sec.getAttribute('id'),
            top: sec.offsetTop - 140,
            bottom: sec.offsetTop + sec.offsetHeight - 140
        }));
    };

    updateCachedOffsets();
    window.addEventListener('resize', updateCachedOffsets, { passive: true });
    window.addEventListener('load', updateCachedOffsets, { passive: true });

    let isHeaderScrolled = false;
    let isScrollUpVisible = false;
    let activeNavId = null;
    let scrollTicking = false;

    const onScrollTick = () => {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;

        // 1. Header scroll effect (state-checked to prevent layout thrashing)
        const shouldHeaderScroll = scrollY >= 30;
        if (shouldHeaderScroll !== isHeaderScrolled) {
            isHeaderScrolled = shouldHeaderScroll;
            if (header) {
                if (isHeaderScrolled) {
                    header.classList.add('is-scrolled');
                } else {
                    header.classList.remove('is-scrolled');
                }
            }
        }

        // 2. Scroll to top button (state-checked)
        const shouldScrollUp = scrollY >= 400;
        if (shouldScrollUp !== isScrollUpVisible) {
            isScrollUpVisible = shouldScrollUp;
            if (scrollUpBtn) {
                if (isScrollUpVisible) {
                    scrollUpBtn.classList.remove('-bottom-1/4');
                    scrollUpBtn.classList.add('bottom-4', 'sm:bottom-6');
                } else {
                    scrollUpBtn.classList.remove('bottom-4', 'sm:bottom-6');
                    scrollUpBtn.classList.add('-bottom-1/4');
                }
            }
        }

        // 3. Active Nav tab indicator using pre-cached offsets (zero layout recalculations)
        let currentId = null;
        for (let i = 0; i < cachedSectionOffsets.length; i++) {
            const sec = cachedSectionOffsets[i];
            if (scrollY >= sec.top && scrollY < sec.bottom) {
                currentId = sec.id;
                break;
            }
        }

        if (currentId !== activeNavId) {
            activeNavId = currentId;
            navPillLinks.forEach(item => {
                item.classList.remove('active-link', 'text-black', 'font-semibold');
                item.classList.add('text-gray-400');
            });
            if (activeNavId) {
                const targetLink = document.querySelector(`.nav-tab[href="#${activeNavId}"]`);
                if (targetLink) {
                    targetLink.classList.add('active-link', 'text-black', 'font-semibold');
                    targetLink.classList.remove('text-gray-400');
                }
            }
        }

        scrollTicking = false;
    };

    onScrollTick();
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(onScrollTick);
            scrollTicking = true;
        }
    }, { passive: true });

    /*=============== MOBILE VIEW ALL PROJECTS TOGGLE ===============*/
    const viewAllBtn = document.getElementById('view-all-projects-btn');
    const viewAllText = document.getElementById('view-all-projects-text');
    const viewAllIcon = document.getElementById('view-all-projects-icon');
    const extraProjects = document.querySelectorAll('.project-item-extra');

    if (viewAllBtn && extraProjects.length) {
        let isExpanded = false;
        viewAllBtn.addEventListener('click', () => {
            isExpanded = !isExpanded;
            extraProjects.forEach(item => {
                if (isExpanded) {
                    item.classList.remove('hidden');
                    item.classList.add('flex');
                } else {
                    item.classList.remove('flex');
                    item.classList.add('hidden');
                }
            });

            if (viewAllText) {
                viewAllText.textContent = isExpanded ? 'Show Less' : 'View All Projects (6)';
            }
            if (viewAllIcon) {
                viewAllIcon.style.transform = isExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
            }
            if (!isExpanded) {
                const projectsSection = document.getElementById('projects');
                if (projectsSection) {
                    projectsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
            updateCachedOffsets();
            if (window.ScrollTrigger) {
                ScrollTrigger.refresh();
            }
        });
    }

    /*=============== CONTACT SECTION INTERACTION ===============*/
    initContactInteractions();

    /*=============== ATMOSPHERIC SNOWFALL (GSAP TICKER) ===============*/
    initSnowfallEffect();

    /*=============== CINEMATIC SPLASH SCREEN ===============*/
    initCinematicOpeningIntro();
}

/*=============== MODERN & ATTRACTIVE SPLASH SCREEN ===============*/
function initCinematicOpeningIntro() {
    const introRoot = document.getElementById('cinematic-intro');
    if (!introRoot) {
        initGSAPAnimations();
        return;
    }

    const skipBtn = document.getElementById('skip-intro-btn');
    const counterEl = document.getElementById('splash-counter');
    const statusTextEl = document.getElementById('splash-status-text');
    const progressBar = document.getElementById('splash-progress-bar');
    const circleBar = document.getElementById('splash-progress-circle');
    const centerContent = document.querySelector('.splash-center-content');
    const monogramWrap = document.querySelector('.splash-emblem-wrap');
    const nameEl = document.querySelector('.splash-name');
    const taglineEl = document.querySelector('.splash-tagline');
    const progressContainer = document.querySelector('.splash-progress-container');

    // 1. Session Storage & Dev environment check
    const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const urlParams = new URLSearchParams(window.location.search);
    const forceIntro = urlParams.has('intro');
    const hasSeenIntro = sessionStorage.getItem('deven_intro_seen');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // In production, avoid replay in same session; in localhost/dev, allow viewing on refresh
    if ((hasSeenIntro && !forceIntro && !isDev) || prefersReducedMotion) {
        introRoot.style.display = 'none';
        introRoot.setAttribute('aria-hidden', 'true');
        initGSAPAnimations();
        return;
    }

    // Preload critical homepage images in background
    const criticalAssets = [
        'assets/images/about-me.jpg'
    ];
    criticalAssets.forEach(src => {
        const img = new Image();
        img.src = src;
    });

    let isDismissed = false;
    let masterTimeline = null;
    let safetyTimeoutId = null;

    const keyListener = (e) => {
        if (!isDismissed && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) {
            if (e.key === ' ') e.preventDefault();
            dismissSplash(false);
        }
    };

    // ----------------------------------------------------
    // CLEANUP & REVEAL PORTFOLIO (Curtain Lift)
    // ----------------------------------------------------
    function dismissSplash(immediate = false) {
        if (isDismissed) return;
        isDismissed = true;

        window.removeEventListener('keydown', keyListener);
        if (safetyTimeoutId) clearTimeout(safetyTimeoutId);
        sessionStorage.setItem('deven_intro_seen', 'true');

        if (masterTimeline) masterTimeline.kill();

        if (immediate || !window.gsap) {
            introRoot.style.opacity = '0';
            introRoot.style.display = 'none';
            introRoot.setAttribute('aria-hidden', 'true');
            initGSAPAnimations();
            if (window.ScrollTrigger) ScrollTrigger.refresh();
            return;
        }

        // Luxury curtain lift exit transition
        const exitTl = gsap.timeline({
            onComplete: () => {
                introRoot.style.display = 'none';
                introRoot.setAttribute('aria-hidden', 'true');
                if (window.ScrollTrigger) ScrollTrigger.refresh();
            }
        });

        // Content scales slightly and dissolves softly
        exitTl.to(centerContent, {
            opacity: 0,
            y: -22,
            scale: 0.96,
            duration: 0.32,
            ease: 'power2.in'
        })
        // Black backdrop lifts like an upscale theater curtain
        .to(introRoot, {
            yPercent: -100,
            duration: 0.75,
            ease: 'expo.inOut',
            onStart: () => {
                // Trigger hero entrance synchronously as curtain rises
                initGSAPAnimations();
            }
        }, "-=0.12");
    }

    // Interaction triggers: Skip button, click anywhere, or press Enter/Space/Escape
    if (skipBtn) {
        skipBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dismissSplash(false);
        });
    }

    introRoot.addEventListener('click', () => {
        dismissSplash(false);
    });

    window.addEventListener('keydown', keyListener);

    // Safety timeout: guarantee portfolio access after 3.8s
    safetyTimeoutId = setTimeout(() => {
        dismissSplash(false);
    }, 3800);

    if (!window.gsap) {
        setTimeout(() => dismissSplash(false), 1600);
        return;
    }

    // Initial entrance setup
    gsap.set(centerContent, { opacity: 0 });
    gsap.set(monogramWrap, { scale: 0.85, opacity: 0 });
    gsap.set(nameEl, { opacity: 0, y: 15, filter: 'blur(8px)' });
    gsap.set(taglineEl, { opacity: 0, y: 8 });
    gsap.set(progressContainer, { opacity: 0, y: 10 });
    gsap.set(skipBtn, { opacity: 0 });

    masterTimeline = gsap.timeline();

    // 1. Reveal center elements with high-end refinement
    masterTimeline.to(centerContent, { opacity: 1, duration: 0.25 }, 0)
        .to(monogramWrap, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' }, 0.08)
        .to(nameEl, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, 0.2)
        .to(taglineEl, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.35)
        .to(progressContainer, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.45)
        .to(skipBtn, { opacity: 0.65, duration: 0.5, ease: 'power2.out' }, 0.65);

    // 2. Animate Circular Ring, Progress Bar & Counter (0% -> 100% in 1.5s)
    const progressData = { val: 0 };
    const circumference = 276.46;

    masterTimeline.to(progressData, {
        val: 100,
        duration: 1.5,
        ease: 'power2.inOut',
        onUpdate: () => {
            const current = Math.round(progressData.val);
            const formatted = current < 10 ? `0${current}` : `${current}`;
            if (counterEl) counterEl.textContent = formatted;
            if (progressBar) progressBar.style.width = `${current}%`;
            if (circleBar) {
                const offset = circumference - (current / 100) * circumference;
                circleBar.style.strokeDashoffset = offset;
            }
            if (statusTextEl) {
                if (current < 30) {
                    statusTextEl.textContent = 'INITIALIZING EXPERIENCE...';
                } else if (current < 65) {
                    statusTextEl.textContent = 'LOADING ASSETS & PROJECTS...';
                } else if (current < 90) {
                    statusTextEl.textContent = 'PREPARING INTERFACE...';
                } else {
                    statusTextEl.textContent = 'SYSTEM READY • WELCOME';
                }
            }
        },
        onComplete: () => {
            // Subtle flash of completed counter before curtain lifts
            if (counterEl) {
                gsap.to(counterEl, {
                    color: '#ffffff',
                    duration: 0.12,
                    yoyo: true,
                    repeat: 1,
                    onComplete: () => {
                        setTimeout(() => dismissSplash(false), 100);
                    }
                });
            } else {
                setTimeout(() => dismissSplash(false), 100);
            }
        }
    }, 0.25);
}

let gsapAnimationsInitialized = false;

function initGSAPAnimations() {
    if (gsapAnimationsInitialized || !window.gsap) return;
    gsapAnimationsInitialized = true;

    try {
        // Respect prefers-reduced-motion
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            gsap.set(".hero-word, .hero-supporting-text, .hero-bio-desc, .hero-cta-group a, .hero-exp-card, .hero-stat-item, .hero-scroll-indicator, .hero-eyebrow-tag", {
                opacity: 1,
                y: 0,
                clearProps: "all"
            });
            animateStatsCounters();
            return;
        }

        // 1. Entrance timeline with clearProps so elements NEVER get stuck hidden
        const tl = gsap.timeline({
            defaults: { ease: "power2.out" },
            onComplete: () => {
                // Ensure all elements have cleared inline opacity and transform
                gsap.set(".hero-word, .hero-supporting-text, .hero-bio-desc, .hero-cta-group a, .hero-exp-card, .hero-stat-item, .hero-scroll-indicator, .hero-eyebrow-tag", {
                    clearProps: "opacity,transform"
                });
            }
        });

        // Header drop-in
        tl.fromTo("#header",
            { y: -25, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, clearProps: "all" }
        )
        // Eyebrow tag
        .fromTo(".hero-eyebrow-tag",
            { opacity: 0, y: -8 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", clearProps: "all" },
            "-=0.35"
        )
        // Supporting role tag
        .fromTo(".hero-supporting-text",
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", clearProps: "all" },
            "-=0.4"
        )
        // Word-by-word reveal for: BUILDING IDEAS INTO REALITY.
        .fromTo(".hero-word",
            { y: 45, opacity: 0, rotateZ: 1.5 },
            { y: 0, opacity: 1, rotateZ: 0, duration: 0.65, stagger: 0.06, ease: "power3.out", clearProps: "all" },
            "-=0.4"
        )
        // Bio paragraph
        .fromTo(".hero-bio-desc",
            { y: 15, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power2.out", clearProps: "all" },
            "-=0.4"
        )
        // CTA buttons
        .fromTo(".hero-cta-group a",
            { scale: 0.94, opacity: 0, y: 10 },
            { scale: 1, opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "back.out(1.5)", clearProps: "all" },
            "-=0.35"
        )
        // Floating experience/social card
        .fromTo(".hero-exp-card",
            { y: -15, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "back.out(1.4)", clearProps: "all" },
            "-=0.5"
        )
        // Stats row & scroll indicator
        .fromTo(".hero-stat-item, .hero-scroll-indicator",
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, clearProps: "all" },
            "-=0.3"
        );

        // Live stats counting animation
        animateStatsCounters();

        // Idle floating physics for the EXP card
        gsap.to(".hero-exp-card", {
            y: "-=8",
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // 3D Parallax Mouse Interactivity on Hero Section
        initHeroMouseParallax();

        // ScrollTrigger animations for About section
        initAboutAnimations();

        // ScrollTrigger animations for Services section
        initServicesAnimations();

        // ScrollTrigger animations for Projects section
        initProjectsAnimations();

        // ScrollTrigger animations for Contact section
        initContactAnimations();

    } catch (err) {
        console.warn('GSAP animation warning:', err);
    }
}

/*=============== STATS NUMBER COUNT-UP ===============*/
function animateStatsCounters() {
    const statElements = document.querySelectorAll('.stat-number');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    statElements.forEach(el => {
        const target = parseFloat(el.getAttribute('data-target')) || 0;
        const suffix = el.getAttribute('data-suffix') || '';
        const isDecimal = el.getAttribute('data-decimal') === 'true';
        const isK = el.getAttribute('data-format') === 'k';

        const formatValue = (val) => {
            if (isDecimal) return `${val.toFixed(1)}${suffix}`;
            if (isK) return `${Math.floor(val / 1000)}k${suffix}`;
            return `${Math.floor(val)}${suffix}`;
        };

        if (prefersReduced || !window.gsap) {
            el.textContent = formatValue(target);
            return;
        }

        const obj = { val: 0 };
        gsap.to(obj, {
            val: target,
            duration: 1.8,
            ease: "power2.out",
            delay: 0.4,
            onUpdate: () => {
                el.textContent = formatValue(obj.val);
            }
        });
    });
}

/*=============== 3D MOUSE PARALLAX ===============*/
function initHeroMouseParallax() {
    const heroSection = document.getElementById('home');
    const ambientGlow = document.querySelector('.hero-ambient-glow');
    const expCard = document.querySelector('.hero-exp-card');

    if (!heroSection) return;
    // Don't bind mouse parallax on touch/mobile devices to save battery & CPU
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let heroRect = null;
    let parallaxTicking = false;

    heroSection.addEventListener('mouseenter', () => {
        heroRect = heroSection.getBoundingClientRect();
    }, { passive: true });

    heroSection.addEventListener('mousemove', (e) => {
        if (!parallaxTicking) {
            requestAnimationFrame(() => {
                if (!heroRect) heroRect = heroSection.getBoundingClientRect();
                const x = (e.clientX - heroRect.left) / heroRect.width - 0.5;
                const y = (e.clientY - heroRect.top) / heroRect.height - 0.5;

                if (ambientGlow) {
                    gsap.to(ambientGlow, {
                        x: -x * 35,
                        y: -y * 25,
                        duration: 1.2,
                        ease: "power1.out",
                        overwrite: "auto"
                    });
                }

                if (expCard) {
                    gsap.to(expCard, {
                        x: -x * 15,
                        y: -y * 10,
                        duration: 0.8,
                        ease: "power1.out",
                        overwrite: "auto"
                    });
                }
                parallaxTicking = false;
            });
            parallaxTicking = true;
        }
    }, { passive: true });

    heroSection.addEventListener('mouseleave', () => {
        heroRect = null;
        if (ambientGlow) gsap.to(ambientGlow, { x: 0, y: 0, duration: 1.2, ease: "power2.out", overwrite: "auto" });
        if (expCard) gsap.to(expCard, { x: 0, y: 0, duration: 1.2, ease: "power2.out", overwrite: "auto" });
    }, { passive: true });
}

/*=============== ABOUT SECTION ANIMATIONS ===============*/
function initAboutAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.innerWidth < 768) return; // Immediate visibility on mobile devices

    try {
        gsap.registerPlugin(ScrollTrigger);

        gsap.from(".about-card", {
            scrollTrigger: {
                trigger: "#about",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 35,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "all"
        });

        gsap.from(".about-col-left, .about-col-center, .about-col-right", {
            scrollTrigger: {
                trigger: ".about-card",
                start: "top 75%",
                toggleActions: "play none none none"
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power2.out",
            clearProps: "all"
        });
    } catch (e) {
        console.warn("About GSAP Error:", e);
    }
}

/*=============== SERVICES SECTION ANIMATIONS ===============*/
function initServicesAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.innerWidth < 768) return; // Immediate visibility on mobile devices

    try {
        gsap.registerPlugin(ScrollTrigger);

        gsap.from("#services .service-card", {
            scrollTrigger: {
                trigger: "#services",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 35,
            opacity: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
            clearProps: "all"
        });
    } catch (e) {
        console.warn("Services GSAP Error:", e);
    }
}

/*=============== PROJECTS SECTION ANIMATIONS ===============*/
function initProjectsAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.innerWidth < 768) return; // Immediate visibility on mobile devices

    try {
        gsap.registerPlugin(ScrollTrigger);

        gsap.from(".projects-master-card", {
            scrollTrigger: {
                trigger: "#projects",
                start: "top 85%",
                toggleActions: "play none none none"
            },
            y: 35,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "all"
        });

        gsap.from("#projects .project-item", {
            scrollTrigger: {
                trigger: "#projects",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 30,
            opacity: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: "power2.out",
            clearProps: "all"
        });
    } catch (e) {
        console.warn("Projects GSAP Error:", e);
    }
}

/*=============== CONTACT SECTION ANIMATIONS ===============*/
function initContactAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.innerWidth < 768) return; // Immediate visibility on mobile devices

    try {
        gsap.registerPlugin(ScrollTrigger);

        gsap.from(".contact-master-card", {
            scrollTrigger: {
                trigger: "#contact",
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 40,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "all"
        });
    } catch (e) {
        console.warn("Contact GSAP Error:", e);
    }
}

/*=============== CONTACT SECTION INTERACTION ===============*/
function initContactInteractions() {
    const ctaView = document.getElementById('contact-cta-view');
    const formView = document.getElementById('contact-form-view');
    const openBtn = document.getElementById('open-contact-form-btn');
    const closeBtn = document.getElementById('close-contact-form-btn');
    const form = document.getElementById('project-contact-form');
    const feedback = document.getElementById('form-feedback');
    const nameInput = document.getElementById('form-name');

    if (!ctaView || !formView) return;

    let transitionTimer = null;
    let innerTimer = null;
    let isFormOpen = !formView.classList.contains('hidden');
    const clearTransitionTimers = () => {
        if (transitionTimer) {
            clearTimeout(transitionTimer);
            transitionTimer = null;
        }
        if (innerTimer) {
            clearTimeout(innerTimer);
            innerTimer = null;
        }
    };

    const showForm = () => {
        if (isFormOpen) return;
        isFormOpen = true;
        clearTransitionTimers();
        if (feedback) feedback.classList.add('hidden');
        ctaView.style.opacity = '0';
        ctaView.style.transform = 'scale(0.96)';
        transitionTimer = setTimeout(() => {
            ctaView.classList.add('hidden');
            formView.classList.remove('hidden');
            innerTimer = setTimeout(() => {
                formView.classList.remove('opacity-0', 'scale-95');
                formView.classList.add('opacity-100', 'scale-100');
                if (nameInput) nameInput.focus();
            }, 30);
        }, 250);
    };

    const hideForm = () => {
        if (!isFormOpen) return;
        isFormOpen = false;
        clearTransitionTimers();
        formView.classList.remove('opacity-100', 'scale-100');
        formView.classList.add('opacity-0', 'scale-95');
        transitionTimer = setTimeout(() => {
            formView.classList.add('hidden');
            ctaView.classList.remove('hidden');
            if (feedback) feedback.classList.add('hidden');
            innerTimer = setTimeout(() => {
                ctaView.style.opacity = '1';
                ctaView.style.transform = 'scale(1)';
            }, 30);
        }, 250);
    };

    if (openBtn) {
        openBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showForm();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            hideForm();
        });
    }

    // Connect any "Let's talk" buttons to open the form directly
    const talkButtons = document.querySelectorAll('a[href="#contact"]');
    talkButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(showForm, 400);
        });
    });

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('form-submit-btn');
            const nameInput = document.getElementById('form-name');
            const emailInput = document.getElementById('form-email');
            const messageInput = document.getElementById('form-message');
            const honeyInput = form.querySelector('input[name="_honey"]');

            // Honeypot bot protection
            if (honeyInput && honeyInput.value) {
                return;
            }

            const name = nameInput ? nameInput.value.trim() : '';
            const email = emailInput ? emailInput.value.trim() : '';
            const message = messageInput ? messageInput.value.trim() : '';

            if (!name || !email || !message) {
                if (feedback) {
                    feedback.className = 'p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-sm text-center font-medium';
                    feedback.textContent = 'Please fill out all fields before sending.';
                    feedback.classList.remove('hidden');
                }
                return;
            }

            const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = `
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    <span>Sending message...</span>
                `;
            }

            const openMailtoFallback = () => {
                const mailtoUrl = `mailto:devenrajput30209@gmail.com?subject=${encodeURIComponent('Project Inquiry from ' + name)}&body=${encodeURIComponent('Hi Deven,\n\nName: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message)}`;
                window.location.href = mailtoUrl;
            };

            const escapeHTML = (str) => {
                const p = document.createElement('p');
                p.textContent = str;
                return p.innerHTML;
            };

            try {
                const response = await fetch('https://formsubmit.co/ajax/devenrajput30209@gmail.com', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        message: message,
                        _subject: `New Portfolio Inquiry from ${name}`,
                        _captcha: 'false',
                        _template: 'table'
                    })
                });

                const data = await response.json();

                if (response.ok && (data.success === 'true' || data.success === true)) {
                    if (feedback) {
                        feedback.className = 'p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm text-center font-medium leading-relaxed';
                        feedback.innerHTML = `✨ <strong>Thank you, ${escapeHTML(name)}!</strong><br>Your message has been delivered directly to <a href="mailto:devenrajput30209@gmail.com" class="underline font-semibold">devenrajput30209@gmail.com</a>. I'll get back to you shortly.`;
                        feedback.classList.remove('hidden');
                    }
                    if (submitBtn) {
                        submitBtn.innerHTML = `<span>Sent Successfully! ✓</span>`;
                    }
                    form.reset();
                } else if (data.message && data.message.includes('Activation')) {
                    if (feedback) {
                        feedback.className = 'p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm text-center font-medium leading-relaxed';
                        feedback.innerHTML = `✨ <strong>Message Received!</strong> FormSubmit sent a one-time activation confirmation to <a href="mailto:devenrajput30209@gmail.com" class="underline font-semibold">devenrajput30209@gmail.com</a>. Opening your mail app as immediate backup...`;
                        feedback.classList.remove('hidden');
                    }
                    if (submitBtn) {
                        submitBtn.innerHTML = `<span>Message Sent! ✓</span>`;
                    }
                    setTimeout(openMailtoFallback, 1200);
                    form.reset();
                } else {
                    throw new Error(data.message || 'Submission error');
                }
            } catch (err) {
                console.warn('Form submission fallback:', err);
                if (feedback) {
                    feedback.className = 'p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-sm text-center font-medium leading-relaxed';
                    feedback.innerHTML = `📬 Opening your mail app to send your message directly to <a href="mailto:devenrajput30209@gmail.com" class="underline font-semibold">devenrajput30209@gmail.com</a>...`;
                    feedback.classList.remove('hidden');
                }
                setTimeout(openMailtoFallback, 800);
            } finally {
                setTimeout(() => {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalBtnHTML;
                    }
                }, 5000);
            }
        });
    }
}

/*=============== ATMOSPHERIC SNOWFALL (GSAP TICKER) ===============*/
function initSnowfallEffect() {
    const canvas = document.getElementById('snowfall-canvas');
    if (!canvas || !canvas.getContext) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
        canvas.style.display = 'none';
        return;
    }

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let flakes = [];
    let time = 0;
    let isRunning = false;
    let rafFallbackId = null;

    const getTargetCount = () => {
        if (window.innerWidth < 640) return 38;
        if (window.innerWidth < 1024) return 55;
        return 78;
    };

    const createFlake = (scatterY = false) => {
        const layer = Math.random();
        // 0 = distant faint, 1 = close crisp with gentle glow
        const radius = layer < 0.55
            ? 0.9 + Math.random() * 1.1
            : layer < 0.88
                ? 1.7 + Math.random() * 1.2
                : 2.6 + Math.random() * 1.2;

        return {
            x: Math.random() * width,
            y: scatterY ? Math.random() * height : -radius - Math.random() * 40,
            radius,
            speedY: 0.35 + radius * 0.36 + Math.random() * 0.25,
            swayAmp: 0.22 + Math.random() * 0.55,
            swaySpeed: 0.45 + Math.random() * 0.75,
            swayOffset: Math.random() * Math.PI * 2,
            driftX: (Math.random() - 0.5) * 0.22,
            alpha: 0.18 + Math.random() * 0.42,
            isGold: Math.random() < 0.16
        };
    };

    const syncFlakeCount = (scatterNew) => {
        const target = getTargetCount();
        while (flakes.length < target) {
            flakes.push(createFlake(scatterNew));
        }
        if (flakes.length > target) {
            flakes.length = target;
        }
    };

    // Pre-render soft radial glow sprites once so the animation loop never allocates gradients
    const createGlowSprite = (rgb) => {
        const size = 64;
        const sprite = document.createElement('canvas');
        sprite.width = size;
        sprite.height = size;
        const sCtx = sprite.getContext('2d');
        const half = size / 2;
        const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(${rgb}, 1)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, size, size);
        return sprite;
    };

    const glowSprites = {
        darkGold: createGlowSprite('223, 186, 115'),
        darkWhite: createGlowSprite('255, 255, 255'),
        lightGold: createGlowSprite('163, 124, 48'),
        lightSlate: createGlowSprite('120, 130, 145')
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        syncFlakeCount(true);
        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            if (f.x > width) f.x = Math.random() * width;
            if (f.y > height) f.y = Math.random() * height;
        }
    };

    const step = (deltaRatio = 1) => {
        const dt = Math.min(deltaRatio, 3);
        time += 0.016 * dt;

        ctx.clearRect(0, 0, width, height);
        const isDark = document.documentElement.classList.contains('dark');

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.y += f.speedY * dt;
            f.x += (Math.sin(time * f.swaySpeed + f.swayOffset) * f.swayAmp + f.driftX) * dt;

            if (f.y - f.radius > height + 8) {
                Object.assign(f, createFlake(false));
            } else if (f.x > width + 12) {
                f.x = -10;
            } else if (f.x < -12) {
                f.x = width + 10;
            }

            let rgb;
            let alpha;
            let sprite;
            if (isDark) {
                if (f.isGold) {
                    rgb = '223, 186, 115';
                    alpha = f.alpha * 0.92;
                    sprite = glowSprites.darkGold;
                } else {
                    rgb = '255, 255, 255';
                    alpha = f.alpha;
                    sprite = glowSprites.darkWhite;
                }
            } else {
                if (f.isGold) {
                    rgb = '163, 124, 48';
                    alpha = f.alpha * 0.72;
                    sprite = glowSprites.lightGold;
                } else {
                    rgb = '120, 130, 145';
                    alpha = f.alpha * 0.62;
                    sprite = glowSprites.lightSlate;
                }
            }

            if (f.radius >= 2.6) {
                const drawRadius = f.radius * 2.1;
                ctx.globalAlpha = alpha;
                ctx.drawImage(sprite, f.x - drawRadius, f.y - drawRadius, drawRadius * 2, drawRadius * 2);
                ctx.globalAlpha = 1;
            } else {
                ctx.beginPath();
                ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    };

    const tickWithGSAP = () => {
        if (!isRunning) return;
        step(gsap.ticker.deltaRatio(60));
    };

    const tickFallback = () => {
        if (!isRunning) return;
        step(1);
        rafFallbackId = requestAnimationFrame(tickFallback);
    };

    const start = () => {
        if (isRunning) return;
        isRunning = true;
        if (window.gsap && gsap.ticker) {
            gsap.ticker.add(tickWithGSAP);
        } else {
            rafFallbackId = requestAnimationFrame(tickFallback);
        }
    };

    const stop = () => {
        if (!isRunning) return;
        isRunning = false;
        if (window.gsap && gsap.ticker) {
            gsap.ticker.remove(tickWithGSAP);
        }
        if (rafFallbackId !== null) {
            cancelAnimationFrame(rafFallbackId);
            rafFallbackId = null;
        }
    };

    resize();
    start();

    let resizeRafId = null;
    window.addEventListener('resize', () => {
        if (resizeRafId !== null) return;
        resizeRafId = requestAnimationFrame(() => {
            resizeRafId = null;
            resize();
        });
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stop();
        } else {
            start();
        }
    });
}

// Refresh ScrollTrigger when images load
window.addEventListener('load', () => {
    if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
    }
});
