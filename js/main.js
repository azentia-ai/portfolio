(() => {
    'use strict';

    const EYRO_MODULES = {
        exposure: {
            code: 'MODULE 01 // OUTSIDE-IN SURFACE',
            tag: 'SURFACE WATCH',
            title: 'Eyro Exposure',
            desc: 'Discovers public domains, cloud endpoints, open ports, and services that should remain behind VPN—before attackers find them.'
        },
        leaks: {
            code: 'MODULE 02 // CREDENTIAL HYGIENE',
            tag: 'SECRET WATCH',
            title: 'Eyro Leaks',
            desc: 'Monitors for exposed API keys, passwords, tokens, and environment files across public surfaces with guided rotation steps.'
        },
        agents: {
            code: 'MODULE 03 // AI & MCP POSTURE',
            tag: 'AGENT WATCH',
            title: 'Eyro Agents',
            desc: 'Inspects exposed AI agents, Model Context Protocol (MCP) servers, tool permissions, and unguarded LLM endpoints.'
        },
        network: {
            code: 'MODULE 04 // BOUNDARY TELEMETRY',
            tag: 'EGRESS WATCH',
            title: 'Eyro Network',
            desc: 'Tracks unexpected outbound network connections and service boundary drift across cloud infrastructure and MSP fleets.'
        }
    };

    const MODULE_ORDER = ['exposure', 'leaks', 'agents', 'network'];

    // ------------------------------------------------------------------
    // Preloader dismissal
    // ------------------------------------------------------------------
    function dismissPreloader() {
        const preloader = document.getElementById('preloader');
        document.body.classList.remove('is-loading');
        if (preloader) {
            preloader.classList.add('is-done');
        }
    }

    if (document.readyState === 'complete') {
        setTimeout(dismissPreloader, 350);
    } else {
        window.addEventListener('load', () => setTimeout(dismissPreloader, 450), { once: true });
        setTimeout(dismissPreloader, 1600);
    }

    // ------------------------------------------------------------------
    // Header scroll state & Scroll-to-top button
    // ------------------------------------------------------------------
    const siteHeader = document.getElementById('siteHeader');
    const scrollTopBtn = document.getElementById('scrollTop');

    function onScroll() {
        const y = window.scrollY || window.pageYOffset;
        if (siteHeader) {
            siteHeader.classList.toggle('is-scrolled', y > 32);
        }
        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('is-visible', y > 460);
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ------------------------------------------------------------------
    // Mobile navigation drawer
    // ------------------------------------------------------------------
    const menuToggle = document.getElementById('menuToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');

    function setDrawerOpen(open) {
        if (!menuToggle || !mobileDrawer) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        mobileDrawer.hidden = !open;
    }

    if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener('click', () => {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            setDrawerOpen(!isOpen);
        });

        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setDrawerOpen(false));
        });
    }

    // ------------------------------------------------------------------
    // Interactive Reticle Console
    // ------------------------------------------------------------------
    const quadrants = document.querySelectorAll('.reticle-quadrant');
    const readoutTabs = document.querySelectorAll('.readout-tab');
    const readoutCode = document.getElementById('readoutCode');
    const readoutTag = document.getElementById('readoutTag');
    const readoutTitle = document.getElementById('readoutTitle');
    const readoutDesc = document.getElementById('readoutDesc');
    const heroConsole = document.querySelector('.hero-console');

    let activeModule = 'exposure';
    let autoRotateTimer = null;
    let userInteracted = false;

    function selectModule(key, fromUser = false) {
        const data = EYRO_MODULES[key];
        if (!data) return;

        activeModule = key;
        if (fromUser) {
            userInteracted = true;
            stopAutoRotate();
        }

        quadrants.forEach((q) => {
            q.classList.toggle('is-active', q.dataset.module === key);
        });

        readoutTabs.forEach((tab) => {
            const selected = tab.dataset.module === key;
            tab.classList.toggle('is-active', selected);
            tab.setAttribute('aria-selected', String(selected));
        });

        if (readoutCode) readoutCode.textContent = data.code;
        if (readoutTag) readoutTag.textContent = data.tag;
        if (readoutTitle) readoutTitle.textContent = data.title;
        if (readoutDesc) readoutDesc.textContent = data.desc;
    }

    quadrants.forEach((q) => {
        q.addEventListener('click', () => selectModule(q.dataset.module, true));
        q.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectModule(q.dataset.module, true);
            }
        });
    });

    readoutTabs.forEach((tab) => {
        tab.addEventListener('click', () => selectModule(tab.dataset.module, true));
    });

    function startAutoRotate() {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced || userInteracted || autoRotateTimer) return;
        autoRotateTimer = setInterval(() => {
            const nextIdx = (MODULE_ORDER.indexOf(activeModule) + 1) % MODULE_ORDER.length;
            selectModule(MODULE_ORDER[nextIdx], false);
        }, 4200);
    }

    function stopAutoRotate() {
        if (autoRotateTimer) {
            clearInterval(autoRotateTimer);
            autoRotateTimer = null;
        }
    }

    if (heroConsole) {
        heroConsole.addEventListener('mouseenter', stopAutoRotate);
        heroConsole.addEventListener('mouseleave', startAutoRotate);
        startAutoRotate();
    }

    // ------------------------------------------------------------------
    // Topic Pre-fill from CTA links
    // ------------------------------------------------------------------
    const contactTopicSelect = document.getElementById('contactTopic');
    document.querySelectorAll('[data-topic]').forEach((el) => {
        el.addEventListener('click', () => {
            if (contactTopicSelect && el.dataset.topic) {
                contactTopicSelect.value = el.dataset.topic;
            }
        });
    });

    // ------------------------------------------------------------------
    // Scroll Reveal Observer
    // ------------------------------------------------------------------
    const revealEls = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // ------------------------------------------------------------------
    // Contact Form Validation + Mailto Composition
    // ------------------------------------------------------------------
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('contactName').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const topic = document.getElementById('contactTopic').value;
            const message = document.getElementById('contactMessage').value.trim();

            if (!name || !email || !message) {
                formStatus.className = 'form-status is-error';
                formStatus.textContent = 'Please enter your name, email address, and project context.';
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                formStatus.className = 'form-status is-error';
                formStatus.textContent = 'Please enter a valid work email address.';
                return;
            }

            const subject = encodeURIComponent(`[Azentia.ai] ${topic} — ${name}`);
            const body = encodeURIComponent(
                `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`
            );
            const mailtoHref = `mailto:hello@azentia.ai?subject=${subject}&body=${body}`;

            formStatus.className = 'form-status is-success';
            formStatus.innerHTML =
                `Ready to send via your email client. If it didn&rsquo;t open automatically, ` +
                `<a href="${mailtoHref}">click here to email hello@azentia.ai</a>.`;

            window.location.href = mailtoHref;
        });
    }

    // ------------------------------------------------------------------
    // Trust & Ethical Scanning Modal
    // ------------------------------------------------------------------
    const trustModal = document.getElementById('trustModal');
    const openTrustModal = document.getElementById('openTrustModal');
    const closeTrustModal = document.getElementById('closeTrustModal');

    function toggleTrustModal(show) {
        if (!trustModal) return;
        trustModal.hidden = !show;
        if (show && closeTrustModal) {
            closeTrustModal.focus();
        }
    }

    if (openTrustModal) {
        openTrustModal.addEventListener('click', () => toggleTrustModal(true));
    }
    if (closeTrustModal) {
        closeTrustModal.addEventListener('click', () => toggleTrustModal(false));
    }
    if (trustModal) {
        trustModal.addEventListener('click', (e) => {
            if (e.target === trustModal) toggleTrustModal(false);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setDrawerOpen(false);
            toggleTrustModal(false);
        }
    });
})();
