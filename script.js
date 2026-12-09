// Burger menu: aria-expanded and the label follow its state; a link click, Escape or a click outside closes it
const burgerBtn = document.getElementById('burgerBtn');
const burgerMenu = document.getElementById('burgerMenu');

if (burgerBtn && burgerMenu) {
    const setMenu = (open) => {
        burgerMenu.classList.toggle('open', open);
        burgerBtn.setAttribute('aria-expanded', String(open));
        burgerBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };

    burgerBtn.addEventListener('click', () => {
        setMenu(!burgerMenu.classList.contains('open'));
    });

    burgerMenu.addEventListener('click', (e) => {
        if (e.target.closest('a')) {
            setMenu(false);
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && burgerMenu.classList.contains('open')) {
            setMenu(false);
            burgerBtn.focus();
        }
    });

    window.addEventListener('click', (e) => {
        if (!burgerBtn.contains(e.target) && !burgerMenu.contains(e.target)) {
            setMenu(false);
        }
    });
}

// Current section: the menu link of the section under the header gets aria-current="location"
const navLinks = [...document.querySelectorAll('#burgerMenu a, .header_nav_right a, .contact-btn')];
const navTargets = ['soins_header', 'formation', 'formation-details', 'faq', 'nous_trouver', 'avis', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

// While the page glides to a clicked link, keep the mark on that link instead of every section passed
let heading = null;
let settle = 0;

const updateCurrent = () => {
    const line = window.scrollY + 63 + window.innerHeight * 0.25;
    let current = null;
    navTargets.forEach((el) => {
        if (el.getBoundingClientRect().top + window.scrollY <= line) {
            current = el.id;
        }
    });
    if (heading !== null) {
        current = heading;
    }
    navLinks.forEach((a) => {
        if (current && a.getAttribute('href') === '#' + current) {
            a.setAttribute('aria-current', 'location');
        } else {
            a.removeAttribute('aria-current');
        }
    });
};

const release = () => {
    clearTimeout(settle);
    heading = null;
    updateCurrent();
};

// The scroll is over once no scroll event has arrived for a moment
const waitForStop = () => {
    clearTimeout(settle);
    settle = setTimeout(release, 200);
};

document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) {
        return;
    }
    heading = link.getAttribute('href').slice(1);
    updateCurrent();
    waitForStop();
});

// A scroll of the visitor's own takes over at once
['wheel', 'touchstart'].forEach((type) => window.addEventListener(type, () => {
    if (heading !== null) {
        release();
    }
}, { passive: true }));

updateCurrent();
window.addEventListener('scroll', () => {
    if (heading !== null) {
        waitForStop();
    }
    updateCurrent();
}, { passive: true });
window.addEventListener('resize', updateCurrent);

// Reviews: a slow continuous scroll that loops, paused while the pointer or the focus is on the strip

const track = document.querySelector(".carousel-track");

if (track) {
    const viewport = track.parentElement;
    const originals = Array.from(track.children);
    const total = originals.length;
    const SPEED = 28; // pixels per second: slow on purpose
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Clone the first cards at the end, so the strip is never empty while it wraps around
    originals.slice(0, Math.min(total, 4)).forEach((card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
    });

    // The scrolling is done here, frame by frame, so the CSS transition is not wanted
    track.classList.add("no-transition");

    let loop = 0;       // width of the real cards plus their gaps: the distance after which the strip repeats
    let offset = 0;     // how far the strip has scrolled, between 0 and loop
    let hovering = false;
    let focused = false;
    let dragging = false;
    let last = null;

    function measure() {
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const step = track.children[0].getBoundingClientRect().width + gap;
        loop = step * total;
    }

    function wrap() {
        if (loop > 0) {
            offset = ((offset % loop) + loop) % loop;
        }
    }

    function paint() {
        track.style.transform = `translateX(${-offset}px)`;
    }

    function frame(now) {
        if (last !== null) {
            const dt = Math.min(now - last, 100) / 1000;
            if (!hovering && !focused && !dragging && !reducedMotion.matches && !document.hidden) {
                offset += SPEED * dt;
                wrap();
                paint();
            }
        }
        last = now;
        requestAnimationFrame(frame);
    }

    // Pause while the user hovers or focuses the strip
    viewport.addEventListener("mouseenter", () => { hovering = true; });
    viewport.addEventListener("mouseleave", () => { hovering = false; });
    viewport.addEventListener("focusin", () => { focused = true; });
    viewport.addEventListener("focusout", () => { focused = false; });

    // Drag the strip with the mouse or a finger; it follows the pointer and keeps going from where it was left
    let drag = null;

    viewport.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) {
            return;
        }
        dragging = true;
        drag = { x: e.clientX, from: offset };
        viewport.classList.add("is-dragging");
        viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener("pointermove", (e) => {
        if (drag) {
            offset = drag.from - (e.clientX - drag.x);
            wrap();
            paint();
        }
    });

    function endDrag() {
        if (!drag) {
            return;
        }
        drag = null;
        dragging = false;
        viewport.classList.remove("is-dragging");
    }

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    window.addEventListener("resize", () => {
        measure();
        wrap();
        paint();
    });

    measure();
    // The webfonts change the height and width of the cards once loaded
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            measure();
            wrap();
            paint();
        });
    }
    requestAnimationFrame(frame);
}

// Back to top button: appears once the visitor has scrolled past the first screen

const toTop = document.getElementById("toTop");

if (toTop) {
    let ticking = false;

    // On phones the button would cover text and controls, so it only shows while the visitor scrolls up, then fades after a moment
    const phoneToTop = window.matchMedia("(max-width: 767px)");
    let lastScrollY = window.scrollY;
    let hideTimer = 0;

    function hideToTop() {
        clearTimeout(hideTimer);
        toTop.classList.remove("is-visible");
    }

    function updateToTop() {
        ticking = false;
        const y = window.scrollY;
        const past = y > window.innerHeight * 0.8;
        if (!phoneToTop.matches) {
            toTop.classList.toggle("is-visible", past);
        } else if (!past || y > lastScrollY) {
            hideToTop();
        } else if (y < lastScrollY - 2) {
            toTop.classList.add("is-visible");
            clearTimeout(hideTimer);
            hideTimer = setTimeout(hideToTop, 2200);
        }
        lastScrollY = y;
    }

    window.addEventListener("scroll", () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateToTop);
        }
    }, { passive: true });

    updateToTop();
}

// Contact form: sent with fetch to contact.php (no reload); without JavaScript the form posts normally and the page comes back with ?envoye=1 or ?erreur=1
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    const status = contactForm.querySelector('.form-status');
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const show = (text, ok) => {
        status.textContent = text;
        status.classList.toggle('is-ok', ok);
        status.classList.toggle('is-error', !ok);
    };
    const params = new URLSearchParams(window.location.search);
    if (params.has('envoye')) {
        show('Merci, votre message est bien parti. Nous vous répondons vite.', true);
    } else if (params.has('erreur')) {
        show("L'envoi a échoué. Réessayez ou écrivez-nous directement.", false);
    }
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!contactForm.reportValidity()) {
            return;
        }
        const label = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours…';
        show('', true);
        try {
            const res = await fetch(contactForm.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(contactForm),
            });
            const data = await res.json();
            show(data.message, Boolean(data.ok));
            if (data.ok) {
                contactForm.reset();
            }
        } catch (err) {
            show("L'envoi a échoué. Réessayez ou écrivez-nous directement.", false);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = label;
        }
    });
}

// Footer copyright year, always the current one. The year written in the HTML stays if JavaScript is off.
const year = document.getElementById("year");
if (year) {
    year.textContent = new Date().getFullYear();
}
