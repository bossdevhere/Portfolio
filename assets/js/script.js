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
        } catch (e) {}
    };

    const applyInitialTheme = () => {
        const savedTheme = localStorage.getItem('selected-theme');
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

    document.querySelectorAll('#mobile-menu .nav-link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isMenuOpen) {
            closeMenu();
        }
    });

    /*=============== UNIFIED SCROLL HANDLER & SCROLL-SPY ===============*/
    const header = document.getElementById('header');
    const scrollUpBtn = document.getElementById('scroll-up');
    const sections = document.querySelectorAll('section[id]');
    const navTabs = document.querySelectorAll('.nav-tab');

    let cachedSectionOffsets = [];
    const updateCachedOffsets = () => {
        cachedSectionOffsets = Array.from(sections).map(sec => ({
            id: sec.getAttribute('id'),
            top: sec.offsetTop - 160,
            bottom: sec.offsetTop + sec.offsetHeight - 160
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

        const shouldHeaderScroll = scrollY >= 24;
        if (shouldHeaderScroll !== isHeaderScrolled) {
            isHeaderScrolled = shouldHeaderScroll;
            if (header) header.classList.toggle('is-scrolled', isHeaderScrolled);
        }

        const shouldScrollUp = scrollY >= 420;
        if (shouldScrollUp !== isScrollUpVisible) {
            isScrollUpVisible = shouldScrollUp;
            if (scrollUpBtn) {
                if (isScrollUpVisible) {
                    scrollUpBtn.classList.remove('-bottom-16');
                    scrollUpBtn.classList.add('bottom-6');
                } else {
                    scrollUpBtn.classList.remove('bottom-6');
                    scrollUpBtn.classList.add('-bottom-16');
                }
            }
        }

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
            navTabs.forEach(item => item.classList.remove('active-link'));
            if (activeNavId) {
                const targetLink = document.querySelector(`.nav-tab[href="#${activeNavId}"]`);
                if (targetLink) targetLink.classList.add('active-link');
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
            if (window.ScrollTrigger) ScrollTrigger.refresh();
        });
    }

    /*=============== CONTACT SECTION INTERACTION ===============*/
    initContactInteractions();

    /*=============== MINIMAL EDITORIAL INTRO ===============*/
    initEditorialIntro();
}

/*=============== MINIMAL EDITORIAL INTRO ===============*/
function initEditorialIntro() {
    const introRoot = document.getElementById('cinematic-intro');
    if (!introRoot) {
        initRevealAnimations();
        return;
    }

    const skipBtn = document.getElementById('skip-intro-btn');
    const progressBar = document.getElementById('splash-progress-bar');
    const wordmark = document.querySelector('.intro-wordmark');

    const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const urlParams = new URLSearchParams(window.location.search);
    const forceIntro = urlParams.has('intro');
    const hasSeenIntro = sessionStorage.getItem('deven_intro_seen');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if ((hasSeenIntro && !forceIntro && !isDev) || prefersReducedMotion) {
        introRoot.style.display = 'none';
        introRoot.setAttribute('aria-hidden', 'true');
        initRevealAnimations();
        return;
    }

    let isDismissed = false;
    let introTl = null;
    let safetyTimer = null;

    const keyListener = (e) => {
        if (!isDismissed && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) {
            if (e.key === ' ') e.preventDefault();
            dismissIntro();
        }
    };

    function dismissIntro() {
        if (isDismissed) return;
        isDismissed = true;
        window.removeEventListener('keydown', keyListener);
        if (safetyTimer) clearTimeout(safetyTimer);
        sessionStorage.setItem('deven_intro_seen', 'true');
        if (introTl) introTl.kill();

        if (!window.gsap) {
            introRoot.style.display = 'none';
            introRoot.setAttribute('aria-hidden', 'true');
            initRevealAnimations();
            return;
        }

        gsap.to(introRoot, {
            yPercent: -100,
            duration: 0.65,
            ease: 'expo.inOut',
            onStart: () => initRevealAnimations(),
            onComplete: () => {
                introRoot.style.display = 'none';
                introRoot.setAttribute('aria-hidden', 'true');
                if (window.ScrollTrigger) ScrollTrigger.refresh();
            }
        });
    }

    if (skipBtn) {
        skipBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dismissIntro();
        });
    }
    introRoot.addEventListener('click', dismissIntro);
    window.addEventListener('keydown', keyListener);

    safetyTimer = setTimeout(dismissIntro, 2000);

    if (!window.gsap) {
        setTimeout(dismissIntro, 800);
        return;
    }

    gsap.set(wordmark, { opacity: 0, y: 12 });
    introTl = gsap.timeline({
        onComplete: () => setTimeout(dismissIntro, 120)
    });

    introTl
        .to(wordmark, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' })
        .to(progressBar, { width: '100%', duration: 0.65, ease: 'power2.inOut' }, '-=0.2');
}

/*=============== SUBTLE EDITORIAL REVEAL ANIMATIONS ===============*/
let animationsInitialized = false;

function initRevealAnimations() {
    if (animationsInitialized || !window.gsap) return;
    animationsInitialized = true;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
        gsap.set('.hero-stagger, .reveal-item', { opacity: 1, y: 0, clearProps: 'all' });
        return;
    }

    try {
        gsap.from('.hero-stagger', {
            y: 18,
            opacity: 0,
            duration: 0.7,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'opacity,transform'
        });

        if (!window.ScrollTrigger || window.innerWidth < 768) return;
        gsap.registerPlugin(ScrollTrigger);

        document.querySelectorAll('.reveal-item').forEach(el => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 86%',
                    toggleActions: 'play none none none'
                },
                y: 20,
                opacity: 0,
                duration: 0.65,
                ease: 'power2.out',
                clearProps: 'opacity,transform'
            });
        });
    } catch (err) {
        console.warn('Animation note:', err);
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
        ctaView.style.transform = 'translateY(8px)';
        transitionTimer = setTimeout(() => {
            ctaView.classList.add('hidden');
            formView.classList.remove('hidden');
            innerTimer = setTimeout(() => {
                formView.classList.remove('opacity-0', 'translate-y-3');
                formView.classList.add('opacity-100', 'translate-y-0');
                if (nameInput) nameInput.focus();
            }, 25);
        }, 220);
    };

    const hideForm = () => {
        if (!isFormOpen) return;
        isFormOpen = false;
        clearTransitionTimers();
        formView.classList.remove('opacity-100', 'translate-y-0');
        formView.classList.add('opacity-0', 'translate-y-3');
        transitionTimer = setTimeout(() => {
            formView.classList.add('hidden');
            ctaView.classList.remove('hidden');
            if (feedback) feedback.classList.add('hidden');
            innerTimer = setTimeout(() => {
                ctaView.style.opacity = '1';
                ctaView.style.transform = 'translateY(0)';
            }, 25);
        }, 220);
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

    document.querySelectorAll('a[href="#contact"]').forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(showForm, 350);
        });
    });

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('form-submit-btn');
            const emailInput = document.getElementById('form-email');
            const messageInput = document.getElementById('form-message');
            const honeyInput = form.querySelector('input[name="_honey"]');

            if (honeyInput && honeyInput.value) return;

            const name = nameInput ? nameInput.value.trim() : '';
            const email = emailInput ? emailInput.value.trim() : '';
            const message = messageInput ? messageInput.value.trim() : '';

            if (!name || !email || !message) {
                if (feedback) {
                    feedback.className = 'p-4 border border-[#A63A2B]/40 dark:border-[#DF6B52]/40 bg-[#A63A2B]/10 text-[#A63A2B] dark:text-[#DF6B52] text-sm rounded-sm';
                    feedback.textContent = 'Please complete all fields before sending.';
                    feedback.classList.remove('hidden');
                }
                return;
            }

            const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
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
                        feedback.className = 'p-4 border border-emerald-700/30 dark:border-emerald-400/30 bg-emerald-700/10 text-emerald-800 dark:text-emerald-300 text-sm rounded-sm leading-relaxed';
                        feedback.innerHTML = `Thank you, <strong>${escapeHTML(name)}</strong>. Your message has been sent to <a href="mailto:devenrajput30209@gmail.com" class="underline font-medium">devenrajput30209@gmail.com</a>.`;
                        feedback.classList.remove('hidden');
                    }
                    if (submitBtn) submitBtn.textContent = 'Sent';
                    form.reset();
                } else if (data.message && data.message.includes('Activation')) {
                    if (feedback) {
                        feedback.className = 'p-4 border border-emerald-700/30 dark:border-emerald-400/30 bg-emerald-700/10 text-emerald-800 dark:text-emerald-300 text-sm rounded-sm leading-relaxed';
                        feedback.innerHTML = `Message received. FormSubmit sent a one-time activation link to <a href="mailto:devenrajput30209@gmail.com" class="underline font-medium">devenrajput30209@gmail.com</a>. Opening your email client as backup.`;
                        feedback.classList.remove('hidden');
                    }
                    if (submitBtn) submitBtn.textContent = 'Sent';
                    setTimeout(openMailtoFallback, 1200);
                    form.reset();
                } else {
                    throw new Error(data.message || 'Submission error');
                }
            } catch (err) {
                console.warn('Form submission fallback:', err);
                if (feedback) {
                    feedback.className = 'p-4 border border-[#171513]/20 dark:border-[#F2EEE7]/20 bg-[#171513]/5 dark:bg-[#F2EEE7]/5 text-[#171513] dark:text-[#F2EEE7] text-sm rounded-sm leading-relaxed';
                    feedback.innerHTML = `Opening your email client to send directly to <a href="mailto:devenrajput30209@gmail.com" class="underline font-medium">devenrajput30209@gmail.com</a>.`;
                    feedback.classList.remove('hidden');
                }
                setTimeout(openMailtoFallback, 800);
            } finally {
                setTimeout(() => {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalBtnHTML;
                    }
                }, 4500);
            }
        });
    }
}

window.addEventListener('load', () => {
    if (window.ScrollTrigger) ScrollTrigger.refresh();
});
