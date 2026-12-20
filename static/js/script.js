(() => {
    'use strict';

    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nav = $('.navbar');
    const bar = $('.progress');
    const toggle = $('.nav-toggle');
    const hero = $('.hero');

    /* Scroll progress bar + compact navbar */
    let ticking = false;
    const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
        nav.classList.toggle('scrolled', scrollY > 20);
        ticking = false;
    };
    addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    /* Mobile menu */
    const setMenu = open => {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));

    /* Active nav link while scrolling */
    const links = $$('.nav-links a');
    const spy = { '.hero': '#', '#features': '#features', '#journey': '#journey', '#tech': '#tech', '#student-journey': '#journey' };
    const spyIO = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            const target = spy[e.target.dataset.spy];
            links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === target));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(spy).forEach(sel => {
        const el = $(sel);
        if (el) { el.dataset.spy = sel; spyIO.observe(el); }
    });

    /* Hero: pointer position drives blob + card parallax (CSS reads --px / --py) */
    if (!reduce && matchMedia('(hover: hover)').matches) {
        hero.addEventListener('pointermove', e => {
            const r = hero.getBoundingClientRect();
            hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
            hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
        });
        hero.addEventListener('pointerleave', () => {
            hero.style.setProperty('--px', 0);
            hero.style.setProperty('--py', 0);
        });
    }

    /* Cursor-following highlight on cards */
    $$('.feature-card, .tech-card').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    /* Reveal feature cards and journey steps as they enter the viewport */
    if (!reduce && 'IntersectionObserver' in window) {
        const revealIO = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (!e.isIntersecting) return;
                const el = e.target;
                revealIO.unobserve(el);
                el.classList.add('in');
                // Hand control back to the element's own hover styles once the entrance is done
                setTimeout(() => el.classList.remove('reveal', 'in'), 1400);
            });
        }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });

        $$('.feature-card, .flow-step').forEach(el => {
            el.classList.add('reveal');
            if (el.classList.contains('feature-card')) {
                el.style.setProperty('--d', `${$$('.feature-card').indexOf(el) * .12}s`);
            }
            revealIO.observe(el);
        });
    }

    /* Screenshot lightbox */
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Screenshot preview');
    box.innerHTML = '<button type="button" aria-label="Close preview">&times;</button><img alt="">';
    document.body.appendChild(box);
    const boxImg = $('img', box);
    const boxClose = $('button', box);
    let lastFocus = null;

    function openBox(img) {
        lastFocus = document.activeElement;
        boxImg.src = img.currentSrc || img.src;
        boxImg.alt = img.alt;
        box.classList.add('open');
        boxClose.focus();
    }
    function closeBox() {
        if (!box.classList.contains('open')) return;
        box.classList.remove('open');
        if (lastFocus) lastFocus.focus();
    }
    box.addEventListener('click', e => { if (e.target !== boxImg) closeBox(); });

    $$('.flow-image').forEach(frame => {
        const img = $('img', frame);
        frame.tabIndex = 0;
        frame.setAttribute('role', 'button');
        frame.setAttribute('aria-label', `Enlarge screenshot: ${img.alt}`);
        frame.addEventListener('click', () => openBox(img));
        frame.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBox(img); }
        });
    });

    addEventListener('keydown', e => {
        if (e.key === 'Escape') { closeBox(); setMenu(false); }
    });

    /* Loading feedback on links that open the Streamlit app */
    const appLinks = $$('a[href^="https://snapclass.streamlit.app"]');
    appLinks.forEach(a => a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        a.classList.add('is-loading');
    }));
    addEventListener('pageshow', () => appLinks.forEach(a => a.classList.remove('is-loading')));
})();