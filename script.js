/* ==========================================================================
   M BUILDERS — Multi-Page Interactive Website Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const data = window.MBUILD_DATA || { villas: [], ongoingWorks: [], ongoingVideos: [], gallery: [] };

  /* ------------------------------------------------------------------------
     1. Preloader Curtain (Full 1s first visit; snappy transition on internal nav)
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const isRepeatVisit = sessionStorage.getItem('mbuildLoadedOnce') === '1';
    const delayMs = isRepeatVisit ? 140 : 1000;
    setTimeout(() => {
      preloader.classList.add('is-done');
      sessionStorage.setItem('mbuildLoadedOnce', '1');
    }, delayMs);

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) preloader.classList.add('is-done');
    });
  }

  /* Smart Hover/Touch Prefetch for Instant Multi-Page Navigation */
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn || (!conn.saveData && conn.effectiveType !== 'slow-2g')) {
    const prefetchedUrls = new Set();
    function prefetchHref(rawHref) {
      if (!rawHref || rawHref.startsWith('#') || /^(?:https?:|mailto:|tel:|javascript:)/i.test(rawHref)) return;
      const cleanPath = rawHref.split('#')[0];
      if (!cleanPath || !cleanPath.endsWith('.html') || prefetchedUrls.has(cleanPath)) return;
      if (cleanPath === window.location.pathname.split('/').pop()) return;
      prefetchedUrls.add(cleanPath);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = cleanPath;
      document.head.appendChild(link);
    }

    document.addEventListener('pointerenter', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a) prefetchHref(a.getAttribute('href'));
    }, true);

    document.addEventListener('touchstart', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a) prefetchHref(a.getAttribute('href'));
    }, { passive: true, capture: true });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header, Scroll Progress Ring & Unified Parallax (Zero Forced Reflow)
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');
  const progressRingFill = document.getElementById('progressRingFill');
  const circumference = 2 * Math.PI * 21;
  let cachedDocHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  if (progressRingFill) {
    progressRingFill.style.strokeDasharray = `${circumference}`;
    progressRingFill.style.strokeDashoffset = `${circumference}`;
  }

  function refreshDocHeight() {
    cachedDocHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }
  window.addEventListener('resize', refreshDocHeight, { passive: true });
  window.addEventListener('load', refreshDocHeight, { passive: true });

  let unifiedScrollTick = false;
  function updateOnScrollFrame() {
    unifiedScrollTick = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', scrollY > 18);

    const progress = cachedDocHeight > 0 ? Math.min(scrollY / cachedDocHeight, 1) : 0;
    if (backToTop) backToTop.classList.toggle('is-visible', scrollY > 360);
    if (progressRingFill) {
      progressRingFill.style.strokeDashoffset = `${circumference - progress * circumference}`;
    }

    if (!prefersReducedMotion) {
      const slider = document.getElementById('heroSlider');
      if (slider && scrollY < 850) {
        const activeSlide = slider.querySelector('.hero-slide.active');
        if (activeSlide) {
          if (activeSlide.classList.contains('slant-slide')) {
            activeSlide.querySelectorAll('.slant-slot:nth-child(odd)').forEach((el) => {
              el.style.transform = `translate3d(0, ${scrollY * -0.10}px, 0)`;
            });
            activeSlide.querySelectorAll('.slant-slot:nth-child(even)').forEach((el) => {
              el.style.transform = `translate3d(0, ${scrollY * 0.12}px, 0)`;
            });
          } else {
            const fullBg = activeSlide.querySelector('.hero-bg');
            if (fullBg && !fullBg.style.animation.includes('none')) {
              fullBg.style.transform = `translate3d(0, ${scrollY * 0.22}px, 0) scale(1.04)`;
            }
          }
          const content = activeSlide.querySelector('.hero-content');
          if (content) content.style.transform = `translate3d(0, ${scrollY * -0.06}px, 0)`;
        }
      }
      const pageBannerBg = document.querySelector('.page-banner-bg');
      if (pageBannerBg && scrollY < 600) {
        pageBannerBg.style.transform = `translate3d(0, ${scrollY * 0.2}px, 0) scale(1.04)`;
      }
    }
  }

  function onScroll() {
    if (unifiedScrollTick) return;
    unifiedScrollTick = true;
    requestAnimationFrame(updateOnScrollFrame);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateOnScrollFrame();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const mobileDrawerBackdrop = document.getElementById('mobileDrawerBackdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link, .mobile-sub-link, .mobile-cta');
  const mobileSubToggles = document.querySelectorAll('.mobile-sub-toggle');

  function toggleMobileDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', String(open));
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => toggleMobileDrawer(true));
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => toggleMobileDrawer(false));
  if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener('click', () => toggleMobileDrawer(false));
  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMobileDrawer(false));
  });
  mobileSubToggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const group = toggle.closest('.mobile-nav-group');
      if (!group) return;
      const expanded = group.classList.toggle('is-expanded');
      toggle.setAttribute('aria-expanded', String(expanded));
    });
  });

  /* ------------------------------------------------------------------------
     4. Hero / Banner Animated Slider (Home Page)
     ------------------------------------------------------------------------ */
  const heroSlider = document.getElementById('heroSlider');
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroTabs = document.querySelectorAll('.hero-tab, .rev-bullet');
  const heroPrev = document.getElementById('heroPrev');
  const heroNext = document.getElementById('heroNext');

  let currentSlide = 0;
  let slideTimer = null;
  const SLIDE_DURATION = 6000;

  function goToSlide(index) {
    if (!heroSlides.length) return;
    const total = heroSlides.length;
    currentSlide = (index + total) % total;

    heroSlides.forEach((slide, i) => {
      const isActive = i === currentSlide;
      slide.classList.remove('active');
      if (isActive) {
        void slide.offsetWidth;
        slide.classList.add('active');
      }
    });

    heroTabs.forEach((tab) => {
      const targetIdx = Number(tab.dataset.target || 0);
      const isActive = targetIdx === currentSlide;
      tab.classList.remove('active');
      tab.setAttribute('aria-selected', String(isActive));
      if (isActive) {
        void tab.offsetWidth;
        tab.classList.add('active');
      }
    });

    resetSlideAutoplay();
  }

  /* Multi-Image Mini Strip Swap inside Each Slide */
  document.querySelectorAll('.hero-mini-img').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slide = btn.closest('.hero-slide');
      const bg = slide ? slide.querySelector('.hero-bg') : null;
      const newSrc = btn.dataset.swapBg;
      if (bg && newSrc) {
        bg.style.backgroundImage = `url('${newSrc}')`;
        slide.querySelectorAll('.hero-mini-img').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        resetSlideAutoplay();
      }
    });
  });

  function resetSlideAutoplay() {
    if (slideTimer) clearInterval(slideTimer);
    if (!prefersReducedMotion && heroSlides.length) {
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), SLIDE_DURATION);
    }
  }

  if (heroPrev) heroPrev.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (heroNext) heroNext.addEventListener('click', () => goToSlide(currentSlide + 1));
  heroTabs.forEach((tab) => {
    tab.addEventListener('click', () => goToSlide(Number(tab.dataset.target || 0)));
  });

  if (heroSlider && !prefersReducedMotion) {
    let heroMoveRaf = 0;
    heroSlider.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 960 || heroMoveRaf) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      heroMoveRaf = requestAnimationFrame(() => {
        heroMoveRaf = 0;
        const rect = heroSlider.getBoundingClientRect();
        const xPct = ((clientX - rect.left) / rect.width - 0.5) * 2;
        const yPct = ((clientY - rect.top) / rect.height - 0.5) * 2;
        const activeImgs = heroSlider.querySelectorAll('.hero-slide.active .slant-panel img');
        if (activeImgs.length) {
          activeImgs.forEach((img, idx) => {
            const dir = idx % 2 === 0 ? 1 : -1;
            img.style.transform = `skewX(16deg) translateX(calc(-14% + ${xPct * 8 * dir}px))`;
          });
        } else {
          const fullBg = heroSlider.querySelector('.hero-slide.active .hero-bg');
          if (fullBg && !fullBg.style.animation.includes('none')) {
            fullBg.style.transform = `translate3d(${xPct * -10}px, ${yPct * -8}px, 0) scale(1.04)`;
          }
        }
      });
    }, { passive: true });

    let touchStartX = 0;
    heroSlider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    heroSlider.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) goToSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
    }, { passive: true });
  }

  resetSlideAutoplay();

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Animations & Count-Up Stats
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal-up');
  const counters = document.querySelectorAll('.counter');
  const animatedCounters = new WeakSet();

  function animateCounter(el) {
    if (animatedCounters.has(el)) return;
    animatedCounters.add(el);
    const target = Number(el.dataset.target || 0);
    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 1400;
    const start = performance.now();
    function step(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(eased * target));
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          } else if (entry.boundingClientRect.top > 0) {
            // Re-arms gently when scrolling back up so page scroll up/down stays animated
            entry.target.classList.remove('is-visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    counters.forEach((c) => { c.textContent = c.dataset.target || '0'; });
  }

  /* ------------------------------------------------------------------------
     6. About Us Interactive Tabs (Home & About Page)
     ------------------------------------------------------------------------ */
  const aboutTabBtns = document.querySelectorAll('.about-tab-btn');
  const aboutTabPanels = document.querySelectorAll('.about-tab-panel');

  aboutTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.aboutTab;
      aboutTabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      aboutTabPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.aboutPanel === target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Home & Projects Category Filtering
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      projectCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        card.classList.toggle('is-hidden', filter !== 'all' && !cats.includes(filter));
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Shared Modals & Gallery Lightbox
     ------------------------------------------------------------------------ */
  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; });
    document.body.classList.remove('modal-open');
    if (window.stopOngoingVideoReel) window.stopOngoingVideoReel();
  }

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  const openVisionModalBtn = document.getElementById('openVisionModal');
  const visionModal = document.getElementById('visionModal');
  if (openVisionModalBtn) {
    openVisionModalBtn.addEventListener('click', () => openModal(visionModal));
  }

  /* Lightbox Logic (Supports static & dynamic gallery pages) */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let activeLightboxList = data.gallery.length ? data.gallery : [
    { src: 'images/hero-1.webp', caption: 'Villa Exterior Elevation — Kozhikode' },
    { src: 'images/about-villa.webp', caption: 'Minimalist Courtyard & Stone Detailing' },
    { src: 'images/hero-3.webp', caption: 'Double-Height Living Atrium' },
    { src: 'images/hero-4.webp', caption: 'Twilight Pool Terrace & Timber Pergola' },
    { src: 'images/project-commercial.webp', caption: 'Aurum Commercial Plaza — Calicut' }
  ];
  let lightboxIndex = 0;

  function showLightboxImage(idx) {
    if (!activeLightboxList.length) return;
    lightboxIndex = (idx + activeLightboxList.length) % activeLightboxList.length;
    const item = activeLightboxList[lightboxIndex];
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption || 'M Builders Gallery';
    }
    if (lightboxCaption) lightboxCaption.textContent = item.caption || '';
  }

  window.openGalleryLightbox = function (list, startIndex) {
    if (Array.isArray(list) && list.length) activeLightboxList = list;
    showLightboxImage(startIndex || 0);
    openModal(lightboxModal);
  };

  document.querySelectorAll('[data-gallery-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.galleryIndex || 0);
      showLightboxImage(idx);
      openModal(lightboxModal);
    });
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxImage(lightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxImage(lightboxIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
    if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === 'ArrowLeft') showLightboxImage(lightboxIndex - 1);
      if (e.key === 'ArrowRight') showLightboxImage(lightboxIndex + 1);
    }
  });

  /* ------------------------------------------------------------------------
     9. Gallery Page (gallery.html) 10-Tile Bento Mosaic (1,000+ Ready) & Filter
     ------------------------------------------------------------------------ */
  const galleryBentoContainer = document.getElementById('galleryBentoContainer');
  const galleryCategoryList = document.getElementById('galleryCategoryList');
  const galleryCatSearch = document.getElementById('galleryCatSearch');
  const galleryCatEmpty = document.getElementById('galleryCatEmpty');
  const galleryCatTotal = document.getElementById('galleryCatTotal');
  const gallerySidebar = document.getElementById('gallerySidebar');
  const gallerySidebarToggle = document.getElementById('gallerySidebarToggle');
  const galleryActiveCatMobile = document.getElementById('galleryActiveCatMobile');
  const galleryCountLabel = document.getElementById('galleryCountLabel');
  const galleryLoadMoreWrap = document.getElementById('galleryLoadMoreWrap');
  const galleryLoadMoreBtn = document.getElementById('galleryLoadMoreBtn');

  if (galleryBentoContainer && data.gallery.length) {
    const CLUSTER_SIZE = 10;
    const BATCH_SIZE = 20; // Renders 2 full 10-tile bento collages per batch for fast 1000+ image scaling
    let activeFilter = 'all';
    let visibleLimit = BATCH_SIZE;

    // Count items per category dynamically and auto-discover any 30+ extra categories from data.gallery
    const categoryCounts = { all: data.gallery.length };
    data.gallery.forEach((item) => {
      const cat = item.category || 'other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    if (galleryCategoryList) {
      const existingCats = new Set(
        Array.from(galleryCategoryList.querySelectorAll('[data-gallery-filter]')).map(
          (b) => b.dataset.galleryFilter
        )
      );

      Object.keys(categoryCounts).forEach((cat) => {
        if (!existingCats.has(cat)) {
          const label = cat
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, (ch) => ch.toUpperCase());
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'gallery-cat-item';
          btn.dataset.galleryFilter = cat;
          btn.innerHTML = `<span class="cat-name">${label}</span><span class="cat-count" data-cat-count="${cat}">${categoryCounts[cat]}</span>`;
          galleryCategoryList.appendChild(btn);
          existingCats.add(cat);
        }
      });

      galleryCategoryList.querySelectorAll('[data-cat-count]').forEach((badge) => {
        const key = badge.dataset.catCount;
        badge.textContent = String(categoryCounts[key] || 0);
      });

      if (galleryCatTotal) {
        galleryCatTotal.textContent = String(existingCats.size);
      }
    }

    const galleryFilterBtns = document.querySelectorAll('[data-gallery-filter]');

    function createTileMarkup(item, globalIdx) {
      return `
        <button type="button" class="bento-tile" data-dyn-idx="${globalIdx}" aria-label="${item.caption}">
          <img src="${item.src}" alt="${item.caption}" loading="lazy" decoding="async">
          <span class="bento-tile-caption">${item.caption}</span>
        </button>
      `;
    }

    function renderGalleryMosaic(resetLimit) {
      if (resetLimit) visibleLimit = BATCH_SIZE;

      const filteredItems = activeFilter === 'all'
        ? data.gallery
        : data.gallery.filter((g) => g.category === activeFilter);

      const shownItems = filteredItems.slice(0, visibleLimit);
      const chunks = [];

      for (let i = 0; i < shownItems.length; i += CLUSTER_SIZE) {
        const chunk = shownItems.slice(i, i + CLUSTER_SIZE);
        const isFullCluster = chunk.length === CLUSTER_SIZE;
        const clusterClass = isFullCluster ? 'gallery-bento-cluster' : 'gallery-bento-cluster-partial';
        const tilesHtml = chunk.map((item, offset) => createTileMarkup(item, i + offset)).join('');
        chunks.push(`<div class="${clusterClass}">${tilesHtml}</div>`);
      }

      galleryBentoContainer.innerHTML = chunks.join('');

      if (galleryCountLabel) {
        galleryCountLabel.textContent = `Showing ${shownItems.length} of ${filteredItems.length} architectural photographs`;
      }

      if (galleryLoadMoreWrap && galleryLoadMoreBtn) {
        const remaining = filteredItems.length - shownItems.length;
        if (remaining > 0) {
          galleryLoadMoreWrap.hidden = false;
          const nextBatch = Math.min(BATCH_SIZE, remaining);
          galleryLoadMoreBtn.textContent = `Load ${nextBatch} More Photos (${remaining} remaining)`;
        } else {
          galleryLoadMoreWrap.hidden = true;
        }
      }

      galleryBentoContainer.querySelectorAll('[data-dyn-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.openGalleryLightbox(filteredItems, Number(btn.dataset.dynIdx));
        });
      });
    }

    renderGalleryMosaic(true);

    galleryFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.galleryFilter || 'all';
        galleryFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        if (galleryActiveCatMobile) {
          const nameEl = btn.querySelector('.cat-name');
          galleryActiveCatMobile.textContent = nameEl ? nameEl.textContent : btn.textContent.trim();
        }
        if (gallerySidebar && window.innerWidth <= 960) {
          gallerySidebar.classList.remove('is-mobile-open');
          if (gallerySidebarToggle) gallerySidebarToggle.setAttribute('aria-expanded', 'false');
        }
        renderGalleryMosaic(true);
      });
    });

    if (galleryCatSearch && galleryCategoryList) {
      galleryCatSearch.addEventListener('input', () => {
        const q = galleryCatSearch.value.trim().toLowerCase();
        let visibleCount = 0;
        galleryCategoryList.querySelectorAll('.gallery-cat-item').forEach((itemBtn) => {
          const label = (itemBtn.querySelector('.cat-name')?.textContent || itemBtn.textContent).toLowerCase();
          const show = !q || label.includes(q);
          itemBtn.hidden = !show;
          if (show) visibleCount += 1;
        });
        if (galleryCatEmpty) galleryCatEmpty.hidden = visibleCount > 0;
      });
    }

    if (gallerySidebar && gallerySidebarToggle) {
      gallerySidebarToggle.addEventListener('click', () => {
        const open = !gallerySidebar.classList.contains('is-mobile-open');
        gallerySidebar.classList.toggle('is-mobile-open', open);
        gallerySidebarToggle.setAttribute('aria-expanded', String(open));
      });
    }

    if (galleryLoadMoreBtn) {
      galleryLoadMoreBtn.addEventListener('click', () => {
        visibleLimit += BATCH_SIZE;
        renderGalleryMosaic(false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Finalised Villas Page (villas.html) Dynamic Render & BHK Filter
     ------------------------------------------------------------------------ */
  const villasGrid = document.getElementById('villasGrid');
  const villaFilterBtns = document.querySelectorAll('[data-villa-filter]');

  if (villasGrid && data.villas.length) {
    function renderVillas(filter) {
      const list = filter === 'all'
        ? data.villas
        : data.villas.filter((v) => v.bhk.includes(filter));

      villasGrid.innerHTML = list.map((villa) => `
        <article class="villa-card">
          <div class="villa-card-media">
            <img src="${villa.heroImage}" alt="${villa.title}" loading="lazy" decoding="async">
            <span class="villa-status-pill">${villa.bhk} &middot; ${villa.year}</span>
          </div>
          <div class="villa-card-body">
            <div class="villa-loc">${villa.location}</div>
            <h3>${villa.title}</h3>
            <p>${villa.shortDesc}</p>
            <div class="villa-quick-specs">
              <div><span>Area (Sq. Ft.)</span><strong>${villa.sqft}</strong></div>
              <div><span>Plot Size</span><strong>${villa.plotSize}</strong></div>
            </div>
            <a href="details.html?id=${encodeURIComponent(villa.id)}" class="btn-solid-dark" style="width:100%;">
              View Details &amp; Floor Plan
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </a>
          </div>
        </article>
      `).join('');
    }

    renderVillas('all');
    villaFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.villaFilter || 'all';
        villaFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderVillas(f);
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Villa & Home Details Page (details.html) Dynamic Renderer
     ------------------------------------------------------------------------ */
  const villaDetailsRoot = document.getElementById('villaDetailsRoot');
  const villaSwitcher = document.getElementById('villaSwitcher');

  if (villaDetailsRoot && data.villas.length) {
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('id');
    let activeVilla = data.villas.find((v) => v.id === requestedId) || data.villas[0];

    function renderVillaSwitcher() {
      if (!villaSwitcher) return;
      villaSwitcher.innerHTML = data.villas.map((v) => `
        <button class="switcher-pill ${v.id === activeVilla.id ? 'active' : ''}" data-switch-villa="${v.id}">
          ${v.title} (${v.sqft})
        </button>
      `).join('');

      villaSwitcher.querySelectorAll('[data-switch-villa]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.dataset.switchVilla;
          activeVilla = data.villas.find((v) => v.id === targetId) || data.villas[0];
          const url = new URL(window.location);
          url.searchParams.set('id', activeVilla.id);
          window.history.replaceState({}, '', url);
          renderVillaSwitcher();
          renderVillaDetails();
        });
      });
    }

    function renderVillaDetails() {
      const v = activeVilla;
      document.title = `${v.title} — M Builders Details & Floor Plan`;

      const crumbEl = document.getElementById('detailBreadcrumbTitle');
      const bannerTitleEl = document.getElementById('detailBannerTitle');
      const bannerLocEl = document.getElementById('detailBannerSub');
      if (crumbEl) crumbEl.textContent = v.title;
      if (bannerTitleEl) bannerTitleEl.textContent = v.title;
      if (bannerLocEl) bannerLocEl.textContent = `${v.location} · ${v.sqft} · ${v.plotSize}`;

      let activeFloorIdx = 0;

      villaDetailsRoot.innerHTML = `
        <div class="details-hero-grid">
          <div>
            <div class="details-main-photo">
              <img id="detailMainImg" src="${v.images[0].src}" alt="${v.title}" decoding="async">
              <span class="details-photo-caption" id="detailPhotoCaption">${v.images[0].label}</span>
            </div>
            <div class="details-thumbs">
              ${v.images.map((img, i) => `
                <button class="detail-thumb-btn ${i === 0 ? 'active' : ''}" data-thumb-idx="${i}" aria-label="${img.label}">
                  <img src="${img.src}" alt="${img.label}" loading="lazy" decoding="async">
                </button>
              `).join('')}
            </div>
          </div>

          <div class="details-summary-card">
            <span class="section-kicker">${v.badge}</span>
            <h2>${v.title}</h2>
            <p class="villa-loc">${v.location} &middot; ${v.year}</p>
            <p style="color: var(--ink-secondary); font-size: 0.95rem;">${v.fullDesc}</p>

            <div class="details-specs-grid">
              <div class="spec-box"><span>Total Square Feet</span><strong>${v.sqft}</strong></div>
              <div class="spec-box"><span>Plot Size</span><strong>${v.plotSize}</strong></div>
              <div class="spec-box"><span>Bedrooms</span><strong>${v.bedrooms}</strong></div>
              <div class="spec-box"><span>Bathrooms</span><strong>${v.bathrooms}</strong></div>
              <div class="spec-box"><span>Floors</span><strong>${v.floors}</strong></div>
              <div class="spec-box"><span>Project Guide</span><strong>${v.priceGuide}</strong></div>
            </div>

            <h4 style="font-size: 0.82rem; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 12px;">Architectural Highlights</h4>
            <ul class="details-highlights">
              ${v.highlights.map((h) => `<li>${h}</li>`).join('')}
            </ul>

            <div style="display:flex; gap:12px; flex-wrap:wrap;">
              <a href="contact.html" class="btn-solid-dark">Enquire About This Plan</a>
              <a href="villas.html" class="btn-outline-gold">All Finalised Villas</a>
            </div>
          </div>
        </div>
      `;

      // Thumbnails click
      const mainImg = document.getElementById('detailMainImg');
      const mainCap = document.getElementById('detailPhotoCaption');
      const thumbBtns = villaDetailsRoot.querySelectorAll('.detail-thumb-btn');
      thumbBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.thumbIdx || 0);
          mainImg.src = v.images[i].src;
          mainCap.textContent = v.images[i].label;
          thumbBtns.forEach((b) => b.classList.toggle('active', b === btn));
        });
      });

      // Floor Plan Section Render
      const floorPlanRoot = document.getElementById('floorPlanRoot');
      if (floorPlanRoot && v.floorPlans.length) {
        function renderFloorPlan() {
          const fp = v.floorPlans[activeFloorIdx] || v.floorPlans[0];
          floorPlanRoot.innerHTML = `
            <div class="floorplan-tabs">
              ${v.floorPlans.map((plan, idx) => `
                <button class="filter-btn ${idx === activeFloorIdx ? 'active' : ''}" data-fp-idx="${idx}">
                  ${plan.level} (${plan.sqft})
                </button>
              `).join('')}
            </div>

            <div class="floorplan-grid">
              <div class="floorplan-canvas-card">
                <img src="${fp.image}" alt="${v.title} - ${fp.level}">
              </div>
              <div class="room-table-card">
                <h3>${fp.level}</h3>
                <span class="room-sqft-badge">Total Floor Area: ${fp.sqft}</span>
                <ul class="room-dimensions-list">
                  ${fp.rooms.map(([room, dim]) => `
                    <li><strong>${room}</strong><span>${dim}</span></li>
                  `).join('')}
                </ul>
              </div>
            </div>
          `;

          floorPlanRoot.querySelectorAll('[data-fp-idx]').forEach((btn) => {
            btn.addEventListener('click', () => {
              activeFloorIdx = Number(btn.dataset.fpIdx || 0);
              renderFloorPlan();
            });
          });
        }
        renderFloorPlan();
      }
    }

    renderVillaSwitcher();
    renderVillaDetails();
  }

  /* ------------------------------------------------------------------------
     12. Ongoing Works Page (ongoing-works.html) Render + Site Video Player
     ------------------------------------------------------------------------ */
  const ongoingGrid = document.getElementById('ongoingGrid');
  const ongoingPagination = document.getElementById('ongoingPagination');
  const videosGrid = document.getElementById('videosGrid');

  if (ongoingGrid && data.ongoingWorks.length) {
    const ONGOING_PER_PAGE = 3; // 3 cards in a row on desktop + sliding numbered pagination
    let currentOngoingPage = 1;
    const totalOngoingPages = Math.max(1, Math.ceil(data.ongoingWorks.length / ONGOING_PER_PAGE));

    function renderOngoingPage(scrollToGrid) {
      const start = (currentOngoingPage - 1) * ONGOING_PER_PAGE;
      const shown = data.ongoingWorks.slice(start, start + ONGOING_PER_PAGE);

      ongoingGrid.innerHTML = shown.map((site, idx) => {
        const numStr = String(start + idx + 1).padStart(2, '0');
        return `
          <article class="proj3-card">
            <a href="ongoing_details.html?id=${site.id}" class="proj3-link">
              <div class="proj3-media">
                <img src="${site.image}" alt="${site.title}" loading="lazy" decoding="async">
                <span class="proj3-sheen" aria-hidden="true"></span>
                <span class="proj3-tag">${site.stage}</span>
                <span class="proj3-index">${numStr}</span>
                <span class="proj3-arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
                </span>
              </div>
              <div class="proj3-body">
                <span class="proj3-rule" aria-hidden="true"></span>
                <div class="proj3-meta">${site.location} &middot; ${site.expectedHandover}</div>
                <h3>${site.title}</h3>
                <div class="proj3-specs">
                  <div><strong>${site.bedrooms || 'Custom'}</strong><span>Type</span></div>
                  <div><strong>${site.sqft}</strong><span>Built-Up</span></div>
                  <div><strong>${site.plot}</strong><span>Plot</span></div>
                </div>
                <span class="proj3-cta">View Details &amp; Plan <span>&rarr;</span></span>
              </div>
            </a>
          </article>
        `;
      }).join('');

      if (ongoingPagination) {
        renderSlidingPagination(
          ongoingPagination,
          currentOngoingPage,
          totalOngoingPages,
          (nextPage) => {
            currentOngoingPage = nextPage;
            renderOngoingPage(true);
          }
        );
      }

      if (scrollToGrid) {
        const sec = ongoingGrid.closest('.proj3-section') || ongoingGrid;
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    renderOngoingPage(false);
  }

  /* ------------------------------------------------------------------------
     12B. Ongoing Project Details Page (ongoing_details.html) Dynamic Renderer
     ------------------------------------------------------------------------ */
  const ongoingDetailsRoot = document.getElementById('ongoingDetailsRoot');
  if (ongoingDetailsRoot && data.ongoingWorks.length) {
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('id');
    const site = data.ongoingWorks.find((s) => s.id === requestedId) || data.ongoingWorks[0];

    document.title = `${site.title} — M Builders Ongoing Site Details & Plan`;
    const crumbEl = document.getElementById('ongoingDetailBreadcrumbTitle');
    const bannerTitleEl = document.getElementById('ongoingDetailBannerTitle');
    const bannerSubEl = document.getElementById('ongoingDetailBannerSub');
    if (crumbEl) crumbEl.textContent = site.title;
    if (bannerTitleEl) bannerTitleEl.textContent = site.title;
    if (bannerSubEl) bannerSubEl.textContent = `${site.location} · ${site.stage} · ${site.sqft}`;

    const galleryImgs = (site.images && site.images.length) ? site.images : [{ src: site.image, label: site.stage }];
    const plans = site.floorPlans || [];
    const highlights = site.highlights || [];
    let activeFloorIdx = 0;

    ongoingDetailsRoot.innerHTML = `
      <div class="details-hero-grid">
        <div>
          <div class="details-main-photo">
            <img id="ongoingMainImg" src="${galleryImgs[0].src}" alt="${site.title}" decoding="async">
            <span class="details-photo-caption" id="ongoingPhotoCaption">${galleryImgs[0].label}</span>
          </div>
          <div class="details-thumbs">
            ${galleryImgs.map((img, i) => `
              <button class="detail-thumb-btn ${i === 0 ? 'active' : ''}" data-ongoing-thumb="${i}" aria-label="${img.label}">
                <img src="${img.src}" alt="${img.label}" loading="lazy" decoding="async">
              </button>
            `).join('')}
          </div>
        </div>

        <div class="details-summary-card">
          <span class="section-kicker">${site.stage}</span>
          <h2>${site.title}</h2>
          <p class="villa-loc">${site.location} &middot; Target Handover: ${site.expectedHandover}</p>
          <p style="color: var(--ink-secondary); font-size: 0.95rem;">${site.fullDesc || site.summary}</p>

          <div class="details-specs-grid">
            <div class="spec-box"><span>Target Built-Up</span><strong>${site.sqft}</strong></div>
            <div class="spec-box"><span>Plot Size</span><strong>${site.plot}</strong></div>
            <div class="spec-box"><span>Configuration</span><strong>${site.bedrooms || 'Custom Residence'}</strong></div>
            <div class="spec-box"><span>Bathrooms</span><strong>${site.bathrooms || 'Attached Baths'}</strong></div>
            <div class="spec-box"><span>Floors</span><strong>${site.floors || 'G+1 Residence'}</strong></div>
            <div class="spec-box"><span>Expected Handover</span><strong>${site.expectedHandover}</strong></div>
          </div>

          <h4 style="font-size: 0.82rem; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 12px;">Site Engineering Highlights</h4>
          <ul class="details-highlights">
            ${highlights.map((h) => `<li>${h}</li>`).join('')}
          </ul>

          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <a href="contact.html" class="btn-solid-dark">Schedule Site Inspection</a>
            <a href="ongoing-works.html" class="btn-outline-gold">All Ongoing Works</a>
          </div>
        </div>
      </div>
    `;

    const mainImg = document.getElementById('ongoingMainImg');
    const mainCap = document.getElementById('ongoingPhotoCaption');
    const thumbBtns = ongoingDetailsRoot.querySelectorAll('[data-ongoing-thumb]');
    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.ongoingThumb || 0);
        mainImg.src = galleryImgs[i].src;
        mainCap.textContent = galleryImgs[i].label;
        thumbBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    const floorPlanRoot = document.getElementById('ongoingFloorPlanRoot');
    if (floorPlanRoot && plans.length) {
      function renderOngoingFloorPlan() {
        const fp = plans[activeFloorIdx] || plans[0];
        floorPlanRoot.innerHTML = `
          <div class="floorplan-tabs">
            ${plans.map((plan, idx) => `
              <button class="filter-btn ${idx === activeFloorIdx ? 'active' : ''}" data-ongoing-fp="${idx}">
                ${plan.level} (${plan.sqft})
              </button>
            `).join('')}
          </div>

          <div class="floorplan-grid">
            <div class="floorplan-canvas-card">
              <img src="${fp.image}" alt="${site.title} - ${fp.level}">
            </div>
            <div class="room-table-card">
              <h3>${fp.level}</h3>
              <span class="room-sqft-badge">Total Floor Area: ${fp.sqft}</span>
              <ul class="room-dimensions-list">
                ${fp.rooms.map(([room, dim]) => `
                  <li><strong>${room}</strong><span>${dim}</span></li>
                `).join('')}
              </ul>
            </div>
          </div>
        `;

        floorPlanRoot.querySelectorAll('[data-ongoing-fp]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFloorIdx = Number(btn.dataset.ongoingFp || 0);
            renderOngoingFloorPlan();
          });
        });
      }
      renderOngoingFloorPlan();
    }
  }

  const videoModal = document.getElementById('videoModal');
  const ongoingVideoPlayer = document.getElementById('ongoingVideoPlayer');
  const ongoingYoutubePlayer = document.getElementById('ongoingYoutubePlayer');
  const videoModalTitle = document.getElementById('videoModalTitle');
  const videoModalMeta = document.getElementById('videoModalMeta');
  const videoSearchInput = document.getElementById('videoSearchInput');
  const videosCountLabel = document.getElementById('videosCountLabel');
  const videosPageMeta = document.getElementById('videosPageMeta');
  const videosPagination = document.getElementById('videosPagination');

  function extractYoutubeId(video) {
    if (video.youtubeId) return video.youtubeId;
    const raw = video.youtubeUrl || video.videoSrc || '';
    const match = raw.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : '';
  }

  window.stopOngoingVideoReel = function () {
    if (ongoingVideoPlayer) {
      ongoingVideoPlayer.pause();
    }
    if (ongoingYoutubePlayer) {
      ongoingYoutubePlayer.src = '';
      ongoingYoutubePlayer.hidden = true;
    }
  };

  function startVideoReel(video) {
    if (videoModalTitle) videoModalTitle.textContent = video.title;
    if (videoModalMeta) videoModalMeta.textContent = `${video.stage} · ${video.location}`;

    const ytId = extractYoutubeId(video);
    if (ytId && ongoingYoutubePlayer) {
      if (ongoingVideoPlayer) {
        ongoingVideoPlayer.pause();
        ongoingVideoPlayer.hidden = true;
      }
      ongoingYoutubePlayer.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
      ongoingYoutubePlayer.hidden = false;
    } else if (ongoingVideoPlayer) {
      if (ongoingYoutubePlayer) {
        ongoingYoutubePlayer.src = '';
        ongoingYoutubePlayer.hidden = true;
      }
      ongoingVideoPlayer.hidden = false;
      ongoingVideoPlayer.poster = video.poster || 'images/ongoing-1.webp';
      ongoingVideoPlayer.src = video.videoSrc;
      ongoingVideoPlayer.load();
      ongoingVideoPlayer.play().catch(() => {});
    }
    openModal(videoModal);
  }

  /**
   * Build shared 3-number sliding pagination controls into any container.
   */
  function renderSlidingPagination(containerEl, currentPage, totalPages, onPageSelect) {
    if (!containerEl) return;
    if (totalPages < 1) {
      containerEl.innerHTML = '';
      return;
    }

    const end = Math.min(totalPages, Math.max(3, currentPage));
    const start = Math.max(1, end - 2);
    const pages = [];
    for (let i = start; i <= end; i += 1) pages.push(i);

    const pagesHtml = pages.map((num) =>
      `<button type="button" class="page-btn ${num === currentPage ? 'is-active' : ''}" data-page-num="${num}" ${num === currentPage ? 'aria-current="page"' : ''}>${num}</button>`
    ).join('');

    containerEl.innerHTML = `
      <button type="button" class="page-btn page-nav-btn" data-page-nav="prev" ${currentPage <= 1 ? 'disabled' : ''}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
        Prev
      </button>
      ${pagesHtml}
      <button type="button" class="page-btn page-nav-btn" data-page-nav="next" ${currentPage >= totalPages ? 'disabled' : ''}>
        Next
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    `;

    containerEl.querySelectorAll('[data-page-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.pageNum || 1);
        if (target !== currentPage) onPageSelect(target);
      });
    });

    const prevBtn = containerEl.querySelector('[data-page-nav="prev"]');
    const nextBtn = containerEl.querySelector('[data-page-nav="next"]');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) onPageSelect(currentPage - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) onPageSelect(currentPage + 1);
      });
    }
  }

  if (videosGrid && data.ongoingVideos.length) {
    const VIDEOS_PER_PAGE = 6; // 6 cards (2x3 rows) per page cleanly scales for 50+ videos
    let videoSearchTerm = '';
    let currentPage = 1;

    function renderVideosPage(scrollToGrid) {
      const filtered = data.ongoingVideos.filter((vid) => {
        const text = `${vid.title} ${vid.location} ${vid.stage}`.toLowerCase();
        return !videoSearchTerm || text.includes(videoSearchTerm);
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / VIDEOS_PER_PAGE));
      if (currentPage > totalPages) currentPage = totalPages;

      const startIdx = (currentPage - 1) * VIDEOS_PER_PAGE;
      const shown = filtered.slice(startIdx, startIdx + VIDEOS_PER_PAGE);

      if (!shown.length) {
        videosGrid.innerHTML = `<div class="videos-empty-msg">No matching walkthrough reels found. Try another keyword.</div>`;
      } else {
        videosGrid.innerHTML = shown.map((vid, idx) => {
          const ytId = extractYoutubeId(vid);
          const posterSrc = vid.poster || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : 'images/ongoing-1.webp');
          return `
            <button type="button" class="video-card" data-video-idx="${idx}">
              <div class="video-thumb">
                <img src="${posterSrc}" alt="${vid.title}" loading="lazy" decoding="async">
                <span class="video-card-sheen" aria-hidden="true"></span>
                <span class="video-stage-pill">${vid.stage}</span>
                <span class="video-play-pill">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><polygon points="8 5 19 12 8 19 8 5"/></svg>
                </span>
                <span class="video-duration">${vid.duration || 'HD Reel'}</span>
              </div>
              <div class="video-card-body">
                <span class="video-card-meta">${vid.location}</span>
                <h3>${vid.title}</h3>
                <div class="video-watch-row">
                  <strong>Watch Walkthrough Reel</strong>
                  <span>&rarr;</span>
                </div>
              </div>
            </button>
          `;
        }).join('');

        videosGrid.querySelectorAll('[data-video-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const vid = shown[Number(btn.dataset.videoIdx || 0)];
            if (vid) startVideoReel(vid);
          });
        });
      }

      if (videosCountLabel) {
        const rangeText = filtered.length
          ? `${startIdx + 1}–${startIdx + shown.length}`
          : '0';
        videosCountLabel.textContent = `Showing ${rangeText} of ${filtered.length} site walkthrough reels`;
      }

      if (videosPageMeta) {
        videosPageMeta.textContent = `Page ${currentPage} of ${totalPages}`;
      }

      renderSlidingPagination(
        videosPagination,
        currentPage,
        filtered.length ? totalPages : 0,
        (nextPage) => {
          currentPage = nextPage;
          renderVideosPage(true);
        }
      );

      if (scrollToGrid) {
        const toolbar = document.querySelector('.videos-toolbar');
        const targetEl = toolbar || videosGrid;
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    renderVideosPage(false);

    if (videoSearchInput) {
      videoSearchInput.addEventListener('input', () => {
        videoSearchTerm = videoSearchInput.value.trim().toLowerCase();
        currentPage = 1;
        renderVideosPage(false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     12C. Projects Page (projects.html) 3-Column Card Pagination
     ------------------------------------------------------------------------ */
  const projects3Grid = document.getElementById('projects3Grid');
  const projectsPagination = document.getElementById('projectsPagination');

  if (projects3Grid && projectsPagination) {
    const projectCards = Array.from(projects3Grid.querySelectorAll('.proj3-card'));
    const PROJECTS_PER_PAGE = 3; // 3 cards per row on desktop cleanly paginates across pages
    let currentProjPage = 1;
    const totalProjPages = Math.max(1, Math.ceil(projectCards.length / PROJECTS_PER_PAGE));

    function renderProjectsPage(scrollToSection) {
      const start = (currentProjPage - 1) * PROJECTS_PER_PAGE;
      const end = start + PROJECTS_PER_PAGE;

      projectCards.forEach((card, idx) => {
        const visible = idx >= start && idx < end;
        card.hidden = !visible;
      });

      renderSlidingPagination(
        projectsPagination,
        currentProjPage,
        totalProjPages,
        (nextPage) => {
          currentProjPage = nextPage;
          renderProjectsPage(true);
        }
      );

      if (scrollToSection) {
        const sec = projects3Grid.closest('.proj3-section') || projects3Grid;
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    renderProjectsPage(false);
  }

  /* ------------------------------------------------------------------------
     12D. Highlights / Events Page (business-events.html) Alternating Timeline
     ------------------------------------------------------------------------ */
  const eventsGrid = document.getElementById('eventsGrid');
  const eventsTotalCount = document.getElementById('eventsTotalCount');
  const eventModal = document.getElementById('eventModal');

  if (eventsGrid && data.businessEvents && data.businessEvents.length) {
    const eventsList = data.businessEvents;
    if (eventsTotalCount) eventsTotalCount.textContent = String(eventsList.length).padStart(2, '0');

    const eventModalMainImg = document.getElementById('eventModalMainImg');
    const eventModalThumbs = document.getElementById('eventModalThumbs');
    const eventModalMeta = document.getElementById('eventModalMeta');
    const eventModalTitle = document.getElementById('eventModalTitle');
    const eventModalDesc = document.getElementById('eventModalDesc');

    function openEventModal(evt, startIdx) {
      if (!eventModal) return;
      const photos = (evt.photos && evt.photos.length) ? evt.photos.slice(0, 5) : ['images/office-thumbs/studio-elevation.webp'];
      const initial = photos[startIdx] ? startIdx : 0;
      if (eventModalMainImg) {
        eventModalMainImg.src = photos[initial];
        eventModalMainImg.alt = evt.title;
      }
      if (eventModalThumbs) {
        if (photos.length > 1) {
          eventModalThumbs.innerHTML = photos.map((src, i) => `
            <button type="button" class="event-modal-thumb ${i === initial ? 'active' : ''}" data-evt-photo="${i}" aria-label="Event photo ${i + 1}">
              <img src="${src}" alt="${evt.title} photo ${i + 1}" loading="lazy" decoding="async">
            </button>
          `).join('');
          eventModalThumbs.querySelectorAll('[data-evt-photo]').forEach((tBtn) => {
            tBtn.addEventListener('click', () => {
              const idx = Number(tBtn.dataset.evtPhoto || 0);
              if (eventModalMainImg) eventModalMainImg.src = photos[idx];
              eventModalThumbs.querySelectorAll('.event-modal-thumb').forEach((b) => b.classList.toggle('active', b === tBtn));
            });
          });
        } else {
          eventModalThumbs.innerHTML = '';
        }
      }
      if (eventModalMeta) {
        eventModalMeta.innerHTML = `<span>${evt.date}</span><span>&bull;</span><span>${evt.location}</span>`;
      }
      if (eventModalTitle) eventModalTitle.textContent = evt.title;
      if (eventModalDesc) eventModalDesc.textContent = evt.description || '';
      openModal(eventModal);
    }

    eventsGrid.innerHTML = eventsList.map((evt, idx) => {
      const photos = (evt.photos && evt.photos.length) ? evt.photos.slice(0, 5) : ['images/office-thumbs/studio-elevation.webp'];
      const count = photos.length;
      const numStr = String(idx + 1).padStart(2, '0');
      const countLabel = count === 1 ? '1 Photo' : `${count} Photos`;
      return `
        <article class="hl-entry" data-index="${numStr}">
          <div class="hl-collage" data-count="${count}">
            ${photos.map((src, pIdx) => `
              <button type="button" class="hl-photo-btn" data-hl-open="${idx}:${pIdx}" aria-label="View ${evt.title} photo ${pIdx + 1}">
                <img src="${src}" alt="${evt.title} — Photo ${pIdx + 1}" loading="lazy" decoding="async">
              </button>
            `).join('')}
          </div>
          <div class="hl-details">
            <div class="hl-meta-top">
              <span class="hl-date-pill">${evt.date}</span>
              <span class="hl-count-pill">${countLabel}</span>
            </div>
            <div class="hl-location">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${evt.location}</span>
            </div>
            <h3>${evt.title}</h3>
            <p>${evt.description || ''}</p>
            <button type="button" class="hl-view-btn" data-hl-open="${idx}:0">
              View Event Gallery (${countLabel})
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </button>
          </div>
        </article>
      `;
    }).join('');

    eventsGrid.querySelectorAll('[data-hl-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [eIdx, pIdx] = (btn.dataset.hlOpen || '0:0').split(':').map(Number);
        const evt = eventsList[eIdx];
        if (evt) openEventModal(evt, pIdx);
      });
    });
  }

  /* ------------------------------------------------------------------------
     13. Testimonials Carousel
     ------------------------------------------------------------------------ */
  const testimonialsTrack = document.getElementById('testimonialsTrack');
  const testDots = document.querySelectorAll('[data-test-dot]');
  const testPrev = document.getElementById('testPrev');
  const testNext = document.getElementById('testNext');
  let currentTest = 0;
  const totalTests = testDots.length;

  function goToTestimonial(idx) {
    if (!testimonialsTrack || !totalTests) return;
    currentTest = (idx + totalTests) % totalTests;
    testimonialsTrack.style.transform = `translateX(-${currentTest * 100}%)`;
    testDots.forEach((dot, i) => dot.classList.toggle('active', i === currentTest));
  }

  if (testPrev) testPrev.addEventListener('click', () => goToTestimonial(currentTest - 1));
  if (testNext) testNext.addEventListener('click', () => goToTestimonial(currentTest + 1));
  testDots.forEach((dot) => {
    dot.addEventListener('click', () => goToTestimonial(Number(dot.dataset.testDot || 0)));
  });

  /* ------------------------------------------------------------------------
     14. Consultation Form Validation
     ------------------------------------------------------------------------ */
  const consultationForm = document.getElementById('consultationForm');
  const formFeedback = document.getElementById('formFeedback');

  if (consultationForm && formFeedback) {
    consultationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value.trim();
      const phone = document.getElementById('clientPhone').value.trim();
      const email = document.getElementById('clientEmail').value.trim();
      const projectType = document.getElementById('projectType').value;
      const message = document.getElementById('clientMessage').value.trim();

      if (!name || !phone || !email || !message) {
        formFeedback.textContent = 'Please complete all required fields before submitting.';
        formFeedback.className = 'form-feedback is-error';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formFeedback.textContent = 'Please enter a valid email address.';
        formFeedback.className = 'form-feedback is-error';
        return;
      }

      formFeedback.textContent = `Thank you, ${name}. Your ${projectType} inquiry has been received — our Calicut architectural team will reach out shortly.`;
      formFeedback.className = 'form-feedback is-success';
      consultationForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     15. Home Featured Projects 3D Perspective Tilt & Spotlight Animation
     ------------------------------------------------------------------------ */
  const showcaseGrid = document.getElementById('homeShowcaseGrid');

  if (showcaseGrid) {
    const showcaseCards = showcaseGrid.querySelectorAll('.showcase-card');

    showcaseCards.forEach((card) => {
      let tiltRaf = 0;
      card.addEventListener('pointermove', (e) => {
        if (tiltRaf) return;
        const cx = e.clientX;
        const cy = e.clientY;
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = 0;
          const rect = card.getBoundingClientRect();
          const px = (cx - rect.left) / rect.width;
          const py = (cy - rect.top) / rect.height;
          const rx = ((0.5 - py) * 14).toFixed(2);
          const ry = ((px - 0.5) * 14).toFixed(2);
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          card.style.setProperty('--rx', `${rx}deg`);
          card.style.setProperty('--ry', `${ry}deg`);
        });
      });

      card.addEventListener('pointerleave', () => {
        if (tiltRaf) {
          cancelAnimationFrame(tiltRaf);
          tiltRaf = 0;
        }
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
      });
    });
  }

  /* ------------------------------------------------------------------------
     16. Home Scattered Architectural & Studio Collage Lightbox Trigger
     ------------------------------------------------------------------------ */
  const lightboxBoards = document.querySelectorAll('[data-lightbox-board], #scatterBoard');
  if (lightboxBoards.length && typeof window.openGalleryLightbox === 'function') {
    const initializedBoards = new Set();
    lightboxBoards.forEach((board) => {
      if (initializedBoards.has(board)) return;
      initializedBoards.add(board);

      const cards = Array.from(board.querySelectorAll('.scatter-card'));
      const list = cards.map((btn) => {
        const img = btn.querySelector('img');
        return {
          src: img ? img.getAttribute('src') : 'images/hero-1.webp',
          caption: img ? img.getAttribute('alt') || 'M Builders' : 'M Builders'
        };
      });

      cards.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          window.openGalleryLightbox(list, idx);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     17. Radial Corner Share Button (Expands Circular Social Links)
     ------------------------------------------------------------------------ */
  const shareFab = document.getElementById('shareFab');
  const shareToggleBtn = document.getElementById('shareToggleBtn');

  if (shareFab && shareToggleBtn) {
    function setShareOpen(open) {
      shareFab.classList.toggle('is-open', open);
      shareToggleBtn.setAttribute('aria-expanded', String(open));
      const menu = shareFab.querySelector('.share-radial-menu');
      if (menu) menu.setAttribute('aria-hidden', String(!open));
    }

    shareToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setShareOpen(!shareFab.classList.contains('is-open'));
    });

    document.addEventListener('click', (e) => {
      if (shareFab.classList.contains('is-open') && !shareFab.contains(e.target)) {
        setShareOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && shareFab.classList.contains('is-open')) {
        setShareOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     18. Floating Architect Peeking Quote Callout Widget
     ------------------------------------------------------------------------ */
  const quotePeekWidget = document.getElementById('quotePeekWidget');
  const quotePeekClose = document.getElementById('quotePeekClose');

  if (quotePeekWidget) {
    if (sessionStorage.getItem('mbuildPeekDismissed') === '1') {
      quotePeekWidget.classList.add('is-hidden');
    }

    if (quotePeekClose) {
      quotePeekClose.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        quotePeekWidget.classList.add('is-hidden');
        sessionStorage.setItem('mbuildPeekDismissed', '1');
      });
    }
  }
});
