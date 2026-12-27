'use strict';

(function () {
  // ---------------------------------------------------------------------------
  // Wrap initialization cleanly so script runs reliably on DOM ready
  // ---------------------------------------------------------------------------
  function initApp() {
  // ---------------------------------------------------------------------------
  // Toast helper
  // ---------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    const bg =
      type === 'success'
        ? 'bg-teal-campus text-ivory border-gold/40'
        : type === 'error'
        ? 'bg-red-700 text-ivory border-red-400'
        : 'bg-navy text-ivory border-gold/40';
    el.className = `rounded-xl border px-4 py-3 text-sm font-semibold shadow-elevated transition-all duration-300 ${bg}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 300);
    }, 3600);
  }

  window.SchoolToast = showToast;

  // ---------------------------------------------------------------------------
  // Scroll progress bar & Sticky header glass transition
  // ---------------------------------------------------------------------------
  const progressBar = document.getElementById('scroll-progress');
  const siteHeader = document.getElementById('site-header');

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 18);
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ---------------------------------------------------------------------------
  // Mobile Navigation Drawer (closes cleanly on link click / Escape)
  // ---------------------------------------------------------------------------
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  function setMobileMenuOpen(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('hidden', !open);
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
    }
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!expanded);
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    });
  }

  // ---------------------------------------------------------------------------
  // IntersectionObserver Scroll Reveal System
  // ---------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = el.getAttribute('data-delay');
            if (delay) el.style.transitionDelay = `${delay}ms`;
            el.classList.add('is-visible');
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el, idx) => {
      if (!el.getAttribute('data-delay') && el.parentElement) {
        el.setAttribute('data-delay', String((idx % 4) * 65));
      }
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------------------------------------------------------------------------
  // Animated Stat Counters
  // ---------------------------------------------------------------------------
  const counters = document.querySelectorAll('[data-counter]');
  if ('IntersectionObserver' in window && counters.length > 0) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-counter') || '0', 10);
          if (reducedMotion || !Number.isFinite(target)) {
            el.textContent = String(target);
          } else {
            const duration = 1200;
            const start = performance.now();
            function tick(now) {
              const p = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = String(Math.round(target * eased));
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          }
          cObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cObserver.observe(el));
  }

  // ---------------------------------------------------------------------------
  // FAQ Accordion
  // ---------------------------------------------------------------------------
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', String(!isOpen));
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // ---------------------------------------------------------------------------
  // Campus Gallery Category Filter & Lightbox (Prev / Next / Arrow Keys / Esc)
  // ---------------------------------------------------------------------------
  const galleryFilterBtns = Array.from(document.querySelectorAll('.gallery-filter-btn'));
  const galleryCountLabel = document.getElementById('gallery-count-label');
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-category]'));

  if (galleryFilterBtns.length > 0 && galleryItems.length > 0) {
    galleryFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-gallery-filter') || 'All';
        galleryFilterBtns.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.className = active
            ? 'gallery-filter-btn rounded-xl px-4 py-2 text-xs font-bold transition-colors bg-navy text-ivory'
            : 'gallery-filter-btn rounded-xl px-4 py-2 text-xs font-bold transition-colors border border-ivory-line bg-white text-navy hover:border-gold';
        });
        let visible = 0;
        galleryItems.forEach((item) => {
          const match = cat === 'All' || item.getAttribute('data-gallery-category') === cat;
          item.classList.toggle('hidden', !match);
          if (match) visible += 1;
        });
        if (galleryCountLabel) {
          galleryCountLabel.textContent =
            cat === 'All'
              ? `Showing ${visible} photos · Click any photo to enlarge`
              : `Showing ${visible} photo${visible === 1 ? '' : 's'} in ${cat} · Click any photo to enlarge`;
        }
      });
    });
  }

  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let lightboxTriggers = [];
  let lightboxIndex = 0;
  let lastLightboxOpener = null;

  function getVisibleLightboxTriggers() {
    return Array.from(document.querySelectorAll('[data-lightbox-src]')).filter(
      (el) => !el.classList.contains('hidden')
    );
  }

  function showLightboxAt(idx) {
    if (!lightbox || !lightboxImg || lightboxTriggers.length === 0) return;
    const total = lightboxTriggers.length;
    lightboxIndex = ((idx % total) + total) % total;
    const trigger = lightboxTriggers[lightboxIndex];
    const caption = trigger.getAttribute('data-lightbox-caption') || 'Campus photo';
    lightboxImg.src = trigger.getAttribute('data-lightbox-src') || '';
    lightboxImg.alt = caption;
    if (lightboxCap) lightboxCap.textContent = caption;
    if (lightboxCounter) lightboxCounter.textContent = `${lightboxIndex + 1} / ${total}`;
    const showArrows = total > 1;
    if (lightboxPrev) lightboxPrev.classList.toggle('hidden', !showArrows);
    if (lightboxNext) lightboxNext.classList.toggle('hidden', !showArrows);
  }

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg) return;
    lightboxTriggers = getVisibleLightboxTriggers();
    const startIdx = Math.max(0, lightboxTriggers.indexOf(trigger));
    lastLightboxOpener = trigger;
    showLightboxAt(startIdx);
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
    if (lastLightboxOpener && typeof lastLightboxOpener.focus === 'function') {
      lastLightboxOpener.focus();
      lastLightboxOpener = null;
    }
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (!trigger) return;
    openLightbox(trigger);
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxAt(lightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxAt(lightboxIndex + 1));
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // ---------------------------------------------------------------------------
  // GDPR Cookie Consent Banner & Preferences Modal
  // ---------------------------------------------------------------------------
  const CONSENT_KEY = 'school_cookie_consent_v1';
  const banner = document.getElementById('cookie-banner');
  const modal = document.getElementById('cookie-modal');
  const prefFunc = document.getElementById('pref-functional');
  const prefAna = document.getElementById('pref-analytics');

  function getSavedConsent() {
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveConsent(functional, analytics) {
    const id = 'mhjc-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    const payload = {
      consent_id: id,
      essential: true,
      functional: Boolean(functional),
      analytics: Boolean(analytics),
      policy_version: '1.0',
      saved_at: new Date().toISOString(),
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
    } catch {}
    document.cookie = `school_cookie_consent=${encodeURIComponent(
      `f:${payload.functional ? 1 : 0}|a:${payload.analytics ? 1 : 0}`
    )}; Path=/; Max-Age=${60 * 60 * 24 * 180}; SameSite=Lax`;

    if (banner) {
      banner.classList.add('hidden-banner');
      banner.setAttribute('aria-hidden', 'true');
      banner.inert = true;
    }
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }

    fetch('/api/cookie-consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});

    showToast('Cookie preferences saved.', 'success');
  }

  const existingConsent = getSavedConsent();
  if (!existingConsent && banner) {
    banner.setAttribute('aria-hidden', 'true');
    banner.inert = true;
    setTimeout(() => {
      banner.classList.remove('hidden-banner');
      banner.removeAttribute('aria-hidden');
      banner.inert = false;
    }, 550);
  } else if (banner) {
    banner.setAttribute('aria-hidden', 'true');
    banner.inert = true;
  }

  const acceptBtn = document.getElementById('cookie-accept-btn');
  const rejectBtn = document.getElementById('cookie-reject-btn');
  const customizeBtn = document.getElementById('cookie-customize-btn');
  const modalCloseBtn = document.getElementById('cookie-modal-close');
  const saveBtn = document.getElementById('cookie-save-btn');

  function closeCookieModal() {
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openCookieModal() {
    const saved = getSavedConsent();
    if (prefFunc) prefFunc.checked = Boolean(saved?.functional);
    if (prefAna) prefAna.checked = Boolean(saved?.analytics);
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  }

  if (acceptBtn) acceptBtn.addEventListener('click', () => saveConsent(true, true));
  if (rejectBtn) rejectBtn.addEventListener('click', () => saveConsent(false, false));
  if (customizeBtn) customizeBtn.addEventListener('click', openCookieModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeCookieModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCookieModal();
    });
  }
  if (saveBtn) saveBtn.addEventListener('click', () => saveConsent(prefFunc?.checked, prefAna?.checked));
  document.querySelectorAll('[data-open-cookie-prefs]').forEach((el) => {
    el.addEventListener('click', openCookieModal);
  });

  // ---------------------------------------------------------------------------
  // Google reCAPTCHA v3 Helper (site-wide page_view + fresh token per form)
  // ---------------------------------------------------------------------------
  const recaptchaMeta = document.querySelector('meta[name="recaptcha-site-key"]');
  const recaptchaSiteKey = recaptchaMeta ? recaptchaMeta.getAttribute('content') || '' : '';

  function waitForRecaptcha(timeoutMs = 5000) {
    if (!recaptchaSiteKey) return Promise.resolve(null);
    return new Promise((resolve) => {
      const start = Date.now();
      function check() {
        if (window.grecaptcha && typeof window.grecaptcha.ready === 'function') {
          window.grecaptcha.ready(() => resolve(window.grecaptcha));
          return;
        }
        if (Date.now() - start >= timeoutMs) {
          resolve(null);
          return;
        }
        setTimeout(check, 100);
      }
      check();
    });
  }

  async function getRecaptchaToken(action = 'submit') {
    if (!recaptchaSiteKey) return '';
    try {
      const rc = await waitForRecaptcha();
      if (!rc) return '';
      return await rc.execute(recaptchaSiteKey, { action });
    } catch {
      return '';
    }
  }

  window.getRecaptchaToken = getRecaptchaToken;

  if (recaptchaSiteKey) {
    getRecaptchaToken('page_view');

    // Automatically attach hidden recaptcha_token input on standard form submits
    document.addEventListener(
      'submit',
      (e) => {
        const form = e.target;
        if (!form || form.tagName !== 'FORM') return;
        let hidden = form.querySelector('input[name="recaptcha_token"]');
        if (!hidden) {
          hidden = document.createElement('input');
          hidden.type = 'hidden';
          hidden.name = 'recaptcha_token';
          form.appendChild(hidden);
        }
        // Populate asynchronously if needed for standard (non-AJAX) submits
        const isAjaxManaged = ['admission-form', 'contact-form', 'gdpr-form', 'admin-login-form'].includes(form.id);
        if (!isAjaxManaged && !hidden.value) {
          e.preventDefault();
          const action = (form.getAttribute('data-recaptcha-action') || 'form_submit').replace(/[^a-zA-Z0-9_]/g, '_');
          getRecaptchaToken(action).then((tok) => {
            hidden.value = tok || '';
            form.submit();
          });
        }
      },
      true
    );
  }

  // ---------------------------------------------------------------------------
  // AJAX Form Helper (Admissions, Contact, GDPR DSR)
  // ---------------------------------------------------------------------------
  function bindAjaxForm(formId, feedbackId, endpoint, successFormatter, recaptchaAction = 'submit') {
    const form = document.getElementById(formId);
    const feedback = document.getElementById(feedbackId);
    if (!form || !feedback) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedback.className = 'hidden';

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Submitting...</span>';
      }

      const data = {};
      new FormData(form).forEach((val, key) => {
        data[key] = typeof val === 'string' ? val.trim() : val;
      });
      const consentInput = form.querySelector('input[name="gdpr_consent"]');
      if (consentInput) data.gdpr_consent = consentInput.checked;

      if (recaptchaSiteKey) {
        const token = await getRecaptchaToken(recaptchaAction);
        data.recaptcha_token = token;
        let hidden = form.querySelector('input[name="recaptcha_token"]');
        if (!hidden) {
          hidden = document.createElement('input');
          hidden.type = 'hidden';
          hidden.name = 'recaptcha_token';
          form.appendChild(hidden);
        }
        hidden.value = token;
      }

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Could not submit your request. Please check the fields.');
        }

        feedback.className =
          'rounded-xl border border-teal-campus/40 bg-teal-mint px-4 py-3.5 text-sm font-semibold text-navy';
        feedback.textContent = successFormatter(json);
        form.reset();
        showToast('Submitted successfully!', 'success');
      } catch (err) {
        feedback.className =
          'rounded-xl border border-red-300 bg-red-50 px-4 py-3.5 text-sm font-semibold text-red-700';
        feedback.textContent = err.message || 'Network error. Please try again.';
        showToast(err.message || 'Submission failed.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });
  }

  bindAjaxForm(
    'admission-form',
    'admission-feedback',
    '/api/admissions',
    (res) =>
      `Thank you! Your Admission Enquiry has been saved. Reference ID: ${res.reference_id}. Our desk will reach out within 1 working day.`,
    'admissions'
  );
  bindAjaxForm(
    'contact-form',
    'contact-feedback',
    '/api/contacts',
    (res) =>
      `Thank you for contacting us! Reference ID: ${res.reference_id}. We will respond promptly.`,
    'contacts'
  );
  bindAjaxForm(
    'gdpr-form',
    'gdpr-feedback',
    '/api/gdpr-requests',
    (res) =>
      `Your GDPR request has been logged securely. Tracking ID: ${res.reference_id}. Our Privacy Desk will process it shortly.`,
    'gdpr'
  );

  // ---------------------------------------------------------------------------
  // Staff Directory: Real-Time Search, Department Filters, View Toggle,
  // Pagination & Accessible View Details Profile Modal
  // ---------------------------------------------------------------------------
  const staffDirectory = document.getElementById('staff-directory');
  const staffModal = document.getElementById('staff-detail-modal');
  let lastStaffTrigger = null;

  function closeStaffModal() {
    if (!staffModal || staffModal.classList.contains('hidden')) return;
    staffModal.classList.add('hidden');
    document.body.style.overflow = '';
    if (lastStaffTrigger && typeof lastStaffTrigger.focus === 'function') {
      lastStaffTrigger.focus();
      lastStaffTrigger = null;
    }
  }

  function openStaffModalFrom(el) {
    if (!staffModal || !el) return;
    const set = (id, val) => {
      const target = document.getElementById(id);
      if (target) target.textContent = val || '—';
    };
    set('staff-modal-initials', el.getAttribute('data-initials') || 'MH');
    set('staff-modal-serial', `#${el.getAttribute('data-serial') || '01'}`);
    set('staff-modal-name', el.getAttribute('data-name') || 'Staff Member');
    set('staff-modal-designation', el.getAttribute('data-designation') || '—');
    set('staff-modal-dept', el.getAttribute('data-dept-label') || '—');
    set('staff-modal-subject', el.getAttribute('data-subject') || '—');

    staffModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.getElementById('staff-modal-close')?.focus();
  }

  if (staffModal) {
    document.getElementById('staff-modal-close')?.addEventListener('click', closeStaffModal);
    document.getElementById('staff-modal-done')?.addEventListener('click', closeStaffModal);
    staffModal.addEventListener('click', (e) => {
      if (e.target === staffModal) closeStaffModal();
    });
  }

  if (staffDirectory) {
    const pageSize = Math.max(1, parseInt(staffDirectory.getAttribute('data-page-size') || '12', 10));
    const searchInput = document.getElementById('staff-search-input');
    const searchClear = document.getElementById('staff-search-clear');
    const deptSelect = document.getElementById('staff-dept-select');
    const filterBtns = Array.from(document.querySelectorAll('.staff-filter-btn'));
    const quickDeptBtns = Array.from(document.querySelectorAll('[data-quick-dept]'));
    const viewBtns = Array.from(document.querySelectorAll('.staff-view-btn'));
    const gridView = document.getElementById('staff-grid-view');
    const tableView = document.getElementById('staff-table-view');
    const allCards = Array.from(document.querySelectorAll('.staff-card'));
    const allRows = Array.from(document.querySelectorAll('.staff-row'));
    const summaryEl = document.getElementById('staff-search-summary');
    const resetInlineBtn = document.getElementById('staff-reset-inline');
    const resetEmptyBtn = document.getElementById('staff-reset-btn');
    const noResultsEl = document.getElementById('staff-no-results');
    const paginationNav = document.getElementById('staff-pagination');
    const pageInfoEl = document.getElementById('staff-page-info');
    const prevBtn = document.getElementById('staff-prev-btn');
    const nextBtn = document.getElementById('staff-next-btn');
    const pageNumbersEl = document.getElementById('staff-page-numbers');

    let activeDept = 'all';
    let activeView = 'grid';
    let currentPage = 1;
    let totalPages = 1;

    const DEPT_LABELS = {
      all: 'all departments',
      high_school: 'High School Teaching Staff',
      junior_college: 'Junior College Teaching Staff',
      non_teaching: 'Non-Teaching Staff',
    };

    function syncFilterUI() {
      filterBtns.forEach((btn) => {
        const isActive = (btn.getAttribute('data-staff-filter') || 'all') === activeDept;
        btn.setAttribute('aria-selected', String(isActive));
        btn.className = isActive
          ? 'staff-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl border border-navy bg-navy px-4 py-2 text-xs font-bold text-ivory transition-colors cursor-pointer'
          : 'staff-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl border border-ivory-line bg-white px-4 py-2 text-xs font-semibold text-navy hover:border-gold transition-colors cursor-pointer';
      });
      if (deptSelect && deptSelect.value !== activeDept) {
        deptSelect.value = activeDept;
      }
    }

    function syncViewUI() {
      viewBtns.forEach((btn) => {
        const isActive = (btn.getAttribute('data-staff-view') || 'grid') === activeView;
        btn.setAttribute('aria-pressed', String(isActive));
        btn.className = isActive
          ? 'staff-view-btn min-h-[38px] rounded-lg bg-navy px-3.5 py-1.5 text-xs font-bold text-ivory shadow-sm cursor-pointer'
          : 'staff-view-btn min-h-[38px] rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-navy hover:bg-ivory-warm cursor-pointer';
      });
    }

    function renderPageNumbers() {
      if (!pageNumbersEl) return;
      pageNumbersEl.innerHTML = '';
      for (let p = 1; p <= totalPages; p += 1) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = String(p);
        b.setAttribute('data-page-num', String(p));
        const isCur = p === currentPage;
        if (isCur) b.setAttribute('aria-current', 'page');
        b.className = isCur
          ? 'min-h-[38px] min-w-[2.25rem] rounded-lg bg-navy px-2.5 text-xs font-bold text-ivory'
          : 'min-h-[38px] min-w-[2.25rem] rounded-lg border border-ivory-line bg-white px-2.5 text-xs font-semibold text-navy hover:border-gold transition-colors';
        b.addEventListener('click', () => {
          currentPage = p;
          renderDirectory(true);
        });
        pageNumbersEl.appendChild(b);
      }
    }

    function renderDirectory(scrollToTop = false) {
      const q = (searchInput?.value || '').trim().toLowerCase();
      if (searchClear) searchClear.classList.toggle('hidden', q.length === 0);

      const matchedIndices = [];
      allCards.forEach((card, i) => {
        const deptOk = activeDept === 'all' || card.getAttribute('data-dept') === activeDept;
        const searchOk = !q || (card.getAttribute('data-search') || '').includes(q);
        if (deptOk && searchOk) matchedIndices.push(i);
      });

      const totalMatched = matchedIndices.length;
      totalPages = Math.max(1, Math.ceil(totalMatched / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;

      const start = (currentPage - 1) * pageSize;
      const end = start + pageSize;
      const visibleSet = new Set(matchedIndices.slice(start, end));

      allCards.forEach((card, i) => card.classList.toggle('hidden', !visibleSet.has(i)));
      allRows.forEach((row, i) => row.classList.toggle('hidden', !visibleSet.has(i)));

      const hasResults = totalMatched > 0;
      if (noResultsEl) noResultsEl.classList.toggle('hidden', hasResults);
      if (gridView) gridView.classList.toggle('hidden', !hasResults || activeView !== 'grid');
      if (tableView) tableView.classList.toggle('hidden', !hasResults || activeView !== 'table');
      if (paginationNav) paginationNav.classList.toggle('hidden', !hasResults);

      const isFiltered = activeDept !== 'all' || q.length > 0;
      if (resetInlineBtn) resetInlineBtn.classList.toggle('hidden', !isFiltered);

      if (summaryEl) {
        if (!hasResults) {
          summaryEl.textContent = q
            ? `No results found for "${q}" in ${DEPT_LABELS[activeDept]}.`
            : `No staff records found in ${DEPT_LABELS[activeDept]}.`;
        } else {
          const fromNum = start + 1;
          const toNum = Math.min(end, totalMatched);
          summaryEl.textContent = q
            ? `Showing ${fromNum}–${toNum} of ${totalMatched} matching staff member${totalMatched === 1 ? '' : 's'} for "${q}".`
            : `Showing ${fromNum}–${toNum} of ${totalMatched} staff member${totalMatched === 1 ? '' : 's'} in ${DEPT_LABELS[activeDept]}.`;
        }
      }

      if (pageInfoEl) {
        pageInfoEl.textContent = `Page ${currentPage} of ${totalPages}`;
      }
      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
      renderPageNumbers();

      if (scrollToTop) {
        staffDirectory.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function setDepartment(dept, scrollToDir = false) {
      activeDept = dept || 'all';
      currentPage = 1;
      syncFilterUI();
      renderDirectory(scrollToDir);
    }

    function resetAll() {
      if (searchInput) searchInput.value = '';
      activeDept = 'all';
      currentPage = 1;
      syncFilterUI();
      renderDirectory(false);
      searchInput?.focus();
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => setDepartment(btn.getAttribute('data-staff-filter') || 'all'));
    });
    quickDeptBtns.forEach((btn) => {
      btn.addEventListener('click', () => setDepartment(btn.getAttribute('data-quick-dept') || 'all', true));
    });
    if (deptSelect) {
      deptSelect.addEventListener('change', () => setDepartment(deptSelect.value || 'all'));
    }
    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeView = btn.getAttribute('data-staff-view') || 'grid';
        syncViewUI();
        renderDirectory(false);
      });
    });
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        currentPage = 1;
        renderDirectory(false);
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        currentPage = 1;
        renderDirectory(false);
        searchInput?.focus();
      });
    }
    if (resetInlineBtn) resetInlineBtn.addEventListener('click', resetAll);
    if (resetEmptyBtn) resetEmptyBtn.addEventListener('click', resetAll);
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage -= 1;
          renderDirectory(true);
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
          currentPage += 1;
          renderDirectory(true);
        }
      });
    }

    // Event delegation for every "View Details" button (cards + table rows)
    staffDirectory.addEventListener('click', (e) => {
      const btn = e.target.closest('.staff-detail-btn');
      if (!btn) return;
      const host = btn.closest('.staff-card, .staff-row');
      if (!host) return;
      lastStaffTrigger = btn;
      openStaffModalFrom(host);
    });

    // Apply deep-link hash filter from /about cards (#high-school-staff, etc.)
    const HASH_TO_DEPT = {
      '#high-school-staff': 'high_school',
      '#junior-college-staff': 'junior_college',
      '#non-teaching-staff': 'non_teaching',
    };
    const initialDept = HASH_TO_DEPT[window.location.hash];
    if (initialDept) {
      activeDept = initialDept;
      syncFilterUI();
      syncViewUI();
      renderDirectory(true);
    } else {
      syncFilterUI();
      syncViewUI();
      renderDirectory(false);
    }
  }

  // Unified Keyboard Handler for Lightbox (Arrows/Escape) & Modals
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.classList.contains('hidden')) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        showLightboxAt(lightboxIndex + 1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showLightboxAt(lightboxIndex - 1);
        return;
      }
    }
    if (e.key === 'Escape') {
      closeLightbox();
      closeStaffModal();
      closeCookieModal();
      setMobileMenuOpen(false);
    }
  });
  } // end initApp

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp, { once: true });
  } else {
    initApp();
  }
})();
