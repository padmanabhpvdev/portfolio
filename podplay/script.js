(() => {
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lenis = null;

  if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  const steps = Array.from(document.querySelectorAll('.showcase-step'));
  const screens = Array.from(document.querySelectorAll('.showcase-screens .app-screen'));
  const screenIndex = document.getElementById('screenIndex');
  const showcaseProgress = document.getElementById('showcaseProgress');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const navSections = navAnchors
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let activeStep = null;

  function activateStep(step) {
    if (!step || step === activeStep) return;
    activeStep = step;
    const index = steps.indexOf(step);
    steps.forEach((item) => item.classList.toggle('is-active', item === step));
    const screenName = step.dataset.screen;
    screens.forEach((screen) => {
      screen.classList.toggle('is-active', screen.dataset.screen === screenName);
    });
    if (screenIndex) {
      screenIndex.textContent = step.dataset.index || String(index + 1).padStart(2, '0');
    }
    if (showcaseProgress) {
      showcaseProgress.style.width = `${((index + 1) / steps.length) * 100}%`;
    }
  }

  function updateShowcase() {
    if (!steps.length) return;
    const mobile = window.matchMedia('(max-width: 960px)').matches;
    const visual = document.querySelector('.showcase-visual');
    const marker = mobile && visual
      ? Math.min(visual.getBoundingClientRect().bottom, window.innerHeight - 96)
      : window.innerHeight * 0.5;
    let closest = null;
    let minDistance = Infinity;
    for (const step of steps) {
      const rect = step.getBoundingClientRect();
      if (rect.bottom < 72 || rect.top > window.innerHeight) continue;
      const point = mobile ? rect.top + 32 : rect.top + rect.height * 0.5;
      const distance = Math.abs(point - marker);
      if (distance < minDistance) {
        minDistance = distance;
        closest = step;
      }
    }
    if (closest) activateStep(closest);
  }

  function updateActiveNav() {
    if (!navSections.length) return;
    const marker = window.scrollY + window.innerHeight * 0.34;
    let current = navSections[0];
    for (const section of navSections) {
      if (section.offsetTop <= marker) current = section;
    }
    navAnchors.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current.id}`);
    });
  }

  function onScroll(scroll) {
    if (header) header.classList.toggle('scrolled', scroll > 24);
    updateShowcase();
    updateActiveNav();
  }

  if (lenis) {
    lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  } else {
    window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
  }

  window.addEventListener('resize', updateShowcase, { passive: true });

  onScroll(window.scrollY);
  activateStep(steps[0]);

  function closeNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (event) => {
      if (!navLinks.classList.contains('open')) return;
      if (!navLinks.contains(event.target) && !navToggle.contains(event.target)) {
        closeNav();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      closeNav();
      if (lenis) {
        lenis.scrollTo(target, {
          offset: -80,
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        target.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  });

  steps.forEach((step) => {
    step.addEventListener('click', () => {
      const rect = step.getBoundingClientRect();
      const mobile = window.matchMedia('(max-width: 960px)').matches;
      if (lenis) {
        lenis.scrollTo(step, {
          offset: mobile ? -Math.min(rect.height * 0.4, 160) : -(window.innerHeight - step.offsetHeight) * 0.42,
          duration: 1.05,
        });
      } else {
        step.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    });
  });

  const revealElements = document.querySelectorAll('[data-reveal]');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  let toastTimer = null;

  function showToast(message) {
    let toast = document.querySelector('.site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'site-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(() => toast.classList.add('show'));
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  document.querySelectorAll('a[href$=".apk"]').forEach((link) => {
    link.addEventListener('click', () => {
      showToast('Download started: PodPlay-1.0.0.apk');
    });
  });

  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
})();
