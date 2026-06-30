
/* ==========================================================================
   Nikhil Hire — Portfolio Script
   Handles: sticky navbar, mobile nav, active-link highlighting, smooth
   in-page scrolling, typing effect, scroll-reveal animations,
   scroll-to-top, contact form (frontend-only)
   ========================================================================== */
 
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initSmoothAnchors();
  initActiveSection();
  initTypingEffect();
  initScrollReveal();
  initScrollTopButton();
  initContactForm();
});
 
/* ---------- Small helper: rAF-throttle a scroll/resize handler ---------- */
function throttleRaf(fn) {
  let ticking = false;
  return (...args) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      fn(...args);
      ticking = false;
    });
  };
}
 
/* ---------- Sticky navbar background on scroll ---------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
 
  const toggleScrolled = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  };
 
  toggleScrolled();
  window.addEventListener('scroll', throttleRaf(toggleScrolled), { passive: true });
}
 
/* ---------- Mobile hamburger menu ---------- */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  if (!hamburger || !navMenu) return;
 
  const closeMenu = () => {
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  };
 
  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('active');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
 
  // Close menu after a link is tapped (mobile UX)
  navMenu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
 
  // Close menu on outside click or Escape, and on resize back to desktop
  document.addEventListener('click', (event) => {
    const isOpen = navMenu.classList.contains('active');
    if (!isOpen) return;
    if (!navMenu.contains(event.target) && !hamburger.contains(event.target)) {
      closeMenu();
    }
  });
 
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
 
  window.addEventListener('resize', throttleRaf(() => {
    if (window.innerWidth > 768) closeMenu();
  }));
}
 
/* ---------- Smooth scrolling for in-page anchor links ---------- */
function initSmoothAnchors() {
  const navbar = document.getElementById('navbar');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') return;
 
    const target = document.querySelector(targetId);
    if (!target) return;
 
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const offset = navbar ? navbar.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
 
      window.scrollTo({
        top,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
 
      // Keep the URL hash in sync without jumping
      history.pushState(null, '', targetId);
    });
  });
}
 
/* ---------- Highlight nav link for the section in view ---------- */
function initActiveSection() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
 
  if (!sections.length || !navLinks.length) return;
 
  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === id);
    });
  };
 
  const observer = new IntersectionObserver(
    (entries) => {
      // Pick the entry closest to the center band, in case multiple intersect
      const visible = entries.filter((e) => e.isIntersecting);
      if (visible.length) {
        const id = visible[0].target.getAttribute('id');
        setActive(id);
      }
    },
    {
      // Trigger when a section occupies the vertical "center band" of the viewport
      rootMargin: '-40% 0px -50% 0px',
      threshold: 0,
    }
  );
 
  sections.forEach((section) => observer.observe(section));
}
 
/* ---------- Typing animation for the hero headline ---------- */
function initTypingEffect() {
  const target = document.getElementById('typedText');
  if (!target) return;
 
  const phrases = [
    'Aspiring Frontend Developer',
    'C++ & DSA Enthusiast',
    'Second-Year IT Student',
  ];
 
  // Respect users who prefer reduced motion: show the first phrase statically
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.textContent = phrases[0];
    return;
  }
 
  const TYPE_SPEED = 70;
  const DELETE_SPEED = 40;
  const PAUSE_AFTER_TYPE = 1600;
  const PAUSE_AFTER_DELETE = 400;
 
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let timeoutId = null;
  let paused = document.hidden;
 
  function tick() {
    if (paused) return; // resumed by visibilitychange listener below
 
    const currentPhrase = phrases[phraseIndex];
 
    if (!deleting) {
      charIndex++;
      target.textContent = currentPhrase.slice(0, charIndex);
 
      if (charIndex === currentPhrase.length) {
        deleting = true;
        timeoutId = setTimeout(tick, PAUSE_AFTER_TYPE);
        return;
      }
      timeoutId = setTimeout(tick, TYPE_SPEED);
    } else {
      charIndex--;
      target.textContent = currentPhrase.slice(0, charIndex);
 
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        timeoutId = setTimeout(tick, PAUSE_AFTER_DELETE);
        return;
      }
      timeoutId = setTimeout(tick, DELETE_SPEED);
    }
  }
 
  // Pause the animation while the tab is hidden (saves battery/CPU,
  // avoids a backlog of timers firing at once when the tab returns)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      paused = true;
      clearTimeout(timeoutId);
    } else if (paused) {
      paused = false;
      tick();
    }
  });
 
  if (!paused) tick();
}
 
/* ---------- Fade-in-on-scroll for elements with .fade-in ---------- */
function initScrollReveal() {
  const elements = document.querySelectorAll('.fade-in');
  if (!elements.length) return;
 
  // If the browser doesn't support IntersectionObserver, just show everything
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }
 
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target); // animate once
        }
      });
    },
    { threshold: 0.15 }
  );
 
  elements.forEach((el) => observer.observe(el));
}
 
/* ---------- Scroll-to-top button ---------- */
function initScrollTopButton() {
  const btn = document.getElementById('scrollTopBtn');
  if (!btn) return;
 
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 
  const toggleVisibility = () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  };
 
  toggleVisibility();
  window.addEventListener('scroll', throttleRaf(toggleVisibility), { passive: true });
 
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}
 
/* ---------- Contact form (frontend-only validation + feedback) ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;
 
  const submitBtn = form.querySelector('button[type="submit"]');
 
  form.addEventListener('submit', (event) => {
    event.preventDefault();
 
    if (!form.checkValidity()) {
      status.style.color = 'var(--accent-red)';
      status.textContent = 'Please fill in all fields with a valid email.';
      return;
    }
 
    // No backend is connected — this simply confirms the message locally.
    // A tiny disabled-state prevents accidental double submits / double clicks.
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
 
    setTimeout(() => {
      status.style.color = 'var(--accent-green)';
      status.textContent = 'Thanks! Your message has been noted (frontend demo — no backend connected).';
      form.reset();
 
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }, 400);
  });
}