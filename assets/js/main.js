/* ==========================================================================
   Dr. Neha Kulkarni — Interactive Portfolio Scripts
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Smooth Page Transitions */
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-transitioning');
  });

  if (!prefersReducedMotion) {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        link.target === '_blank' ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const url = new URL(link.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname !== window.location.pathname) {
        e.preventDefault();
        document.body.classList.add('is-transitioning');
        setTimeout(() => {
          window.location.href = url.href;
        }, 220);
      }
    });
  }

  /* 2. Mobile Navigation Toggle */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navPill = document.querySelector('.nav-pill');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('is-open') && !e.target.closest('.nav-pill')) {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 3. Scroll Progress Bar, Header Elevation & Back-to-Top */
  const progressBar = document.querySelector('.scroll-progress__bar');
  const backToTop = document.querySelector('.back-to-top');

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress.toFixed(2)}%`;
    }
    if (navPill) {
      navPill.classList.toggle('is-scrolled', scrollTop > 20);
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 360);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* 4. Desktop Cursor Glow */
  const cursorGlow = document.querySelector('.cursor-glow');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursorGlow && canHover && !prefersReducedMotion) {
    let rafId = null;
    let targetX = -500;
    let targetY = -500;

    document.addEventListener('pointermove', (e) => {
      targetX = e.clientX - 190;
      targetY = e.clientY - 190;
      cursorGlow.style.opacity = '1';
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          cursorGlow.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
          rafId = null;
        });
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  /* 5. Scroll Reveals & Text Reveal Headings */
  const revealNodes = document.querySelectorAll('[data-reveal], .reveal-text');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-reveal-delay');
            if (delay) {
              entry.target.style.transitionDelay = `${delay}ms`;
            }
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );
    revealNodes.forEach((el) => revealObserver.observe(el));
  }

  /* 6. Flip Cards (Touch & Keyboard accessible) */
  document.querySelectorAll('.flip-card').forEach((card) => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', String(flipped));
      }
    });
  });

  /* 7. Clickable Career Timeline (about.html) */
  const timelineNodes = document.querySelectorAll('.timeline-node');
  const timelineDetail = document.querySelector('#timeline-detail');

  if (timelineNodes.length && timelineDetail) {
    const selectMilestone = (node) => {
      timelineNodes.forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
      });
      node.classList.add('is-active');
      node.setAttribute('aria-selected', 'true');

      const year = node.dataset.year;
      const title = node.dataset.title;
      const org = node.dataset.org;
      const summary = node.dataset.summary;
      const highlights = (node.dataset.highlights || '').split('|').filter(Boolean);

      timelineDetail.innerHTML = `
        <span class="eyebrow">${year}</span>
        <h3>${title}</h3>
        <p style="font-weight:600; color: var(--color-violet); margin-bottom: 0.85rem;">${org}</p>
        <p>${summary}</p>
        <ul style="padding-left:1.2rem; margin:1rem 0 0; color: var(--color-text-muted);">
          ${highlights.map((item) => `<li style="margin-bottom:0.45rem;">${item}</li>`).join('')}
        </ul>
      `;
    };

    timelineNodes.forEach((node, idx) => {
      node.addEventListener('click', () => selectMilestone(node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          const next = timelineNodes[(idx + 1) % timelineNodes.length];
          next.focus();
          selectMilestone(next);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = timelineNodes[(idx - 1 + timelineNodes.length) % timelineNodes.length];
          prev.focus();
          selectMilestone(prev);
        }
      });
    });
  }

  /* 8. Searchable & Filterable Publications (research.html) */
  const pubSearch = document.querySelector('#pub-search');
  const pubFilters = document.querySelectorAll('[data-pub-filter]');
  const pubItems = document.querySelectorAll('.pub-item');
  const pubCount = document.querySelector('#pub-count');
  const pubEmpty = document.querySelector('#pub-empty');

  if (pubItems.length && (pubSearch || pubFilters.length)) {
    let activeFilter = 'all';

    const filterPublications = () => {
      const query = (pubSearch ? pubSearch.value : '').trim().toLowerCase();
      let visible = 0;

      pubItems.forEach((item) => {
        const category = (item.dataset.category || '').toLowerCase();
        const type = (item.dataset.type || '').toLowerCase();
        const text = item.textContent.toLowerCase();

        const matchesFilter =
          activeFilter === 'all' || category === activeFilter || type === activeFilter;
        const matchesQuery = !query || text.includes(query);

        const show = matchesFilter && matchesQuery;
        item.style.display = show ? 'block' : 'none';
        if (show) visible += 1;
      });

      if (pubCount) {
        pubCount.textContent = `Showing ${visible} of ${pubItems.length} publications`;
      }
      if (pubEmpty) {
        pubEmpty.style.display = visible === 0 ? 'block' : 'none';
      }
    };

    pubFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        pubFilters.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeFilter = btn.dataset.pubFilter;
        filterPublications();
      });
    });

    if (pubSearch) {
      pubSearch.addEventListener('input', filterPublications);
    }
    filterPublications();
  }

  /* 9. Gallery Filter & Lightbox (gallery.html) */
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const galleryFilters = document.querySelectorAll('[data-gallery-filter]');
  const lightbox = document.querySelector('#gallery-lightbox');

  if (galleryCards.length) {
    galleryFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        galleryFilters.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const filter = btn.dataset.galleryFilter;
        galleryCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.style.display = match ? 'block' : 'none';
        });
      });
    });
  }

  if (lightbox && galleryCards.length) {
    const lbImg = lightbox.querySelector('#lightbox-img');
    const lbTitle = lightbox.querySelector('#lightbox-title');
    const lbMeta = lightbox.querySelector('#lightbox-meta');
    const lbClose = lightbox.querySelector('#lightbox-close');
    const lbPrev = lightbox.querySelector('#lightbox-prev');
    const lbNext = lightbox.querySelector('#lightbox-next');

    let currentIndex = 0;
    let lastFocused = null;

    const getVisibleCards = () => galleryCards.filter((c) => c.style.display !== 'none');

    const renderLightbox = (card) => {
      lbImg.src = card.dataset.src;
      lbImg.alt = card.dataset.title;
      lbTitle.textContent = card.dataset.title;
      lbMeta.textContent = card.dataset.meta;
    };

    const openLightbox = (card) => {
      const visible = getVisibleCards();
      currentIndex = Math.max(0, visible.indexOf(card));
      lastFocused = document.activeElement;
      renderLightbox(card);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    };

    const stepLightbox = (delta) => {
      const visible = getVisibleCards();
      if (!visible.length) return;
      currentIndex = (currentIndex + delta + visible.length) % visible.length;
      renderLightbox(visible[currentIndex]);
    };

    galleryCards.forEach((card) => {
      card.addEventListener('click', () => openLightbox(card));
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => stepLightbox(-1));
    lbNext.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* 10. Animated Counters */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.counter, 10);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const duration = 1300;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * target);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      counters.forEach((c) => counterObserver.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* 11. Accordion FAQ (contact.html) */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.style.maxHeight = !expanded ? `${panel.scrollHeight}px` : '0px';
      }
    });
  });

  /* 12. Validated Contact Form (contact.html) */
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    const statusBox = document.querySelector('#form-status');
    const validators = {
      name: (val) => (val.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'),
      email: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? ''
          : 'Please enter a valid email address (for example, student@westbrook.example.edu).',
      topic: (val) => (val.trim() !== '' ? '' : 'Please select an inquiry topic.'),
      message: (val) =>
        val.trim().length >= 15
          ? ''
          : 'Please provide a brief message (at least 15 characters).'
    };

    const validateField = (field) => {
      const fn = validators[field.name];
      if (!fn) return true;
      const errorMsg = fn(field.value);
      const errorEl = document.getElementById(`${field.id}-error`);
      field.classList.toggle('is-invalid', Boolean(errorMsg));
      field.setAttribute('aria-invalid', String(Boolean(errorMsg)));
      if (errorEl) errorEl.textContent = errorMsg;
      return !errorMsg;
    };

    contactForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) validateField(field);
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = Array.from(contactForm.querySelectorAll('input, select, textarea'));
      const allValid = fields.map(validateField).every(Boolean);

      if (!allValid) {
        const firstInvalid = contactForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameVal = contactForm.querySelector('#contact-name').value.trim();
      if (statusBox) {
        statusBox.className = 'form-status is-success';
        statusBox.textContent = `Thank you, ${nameVal}. Your demo inquiry has been validated locally. Because this is a demo portfolio website, no external email was transmitted.`;
      }
      contactForm.reset();
    });
  }
})();
