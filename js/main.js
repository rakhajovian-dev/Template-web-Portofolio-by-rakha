/* =====================================================================
   NABIL RAKHA — PORTFOLIO · js/main.js
   Daftar isi:
   0. Konfigurasi        1. Utilitas          2. Web Audio (efek suara)
   3. Toast              4. Navbar & maskot   5. Hero (parallax, partikel)
   6. About (foto 2 lapis, tombol)            7. Folder 3D
   8. Portfolio (tab, filter)                 9. Modal (detail & CV)
   10. Galeri miring     11. Kontak           12. Guestbook (localStorage)
   13. Inisialisasi
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 0. KONFIGURASI (ubah sesuai kebutuhan) ---------- */
  const CONFIG = {
    // Nomor WhatsApp format internasional tanpa "+", contoh: '6281234567890'.
    // Jika diisi, pesan form otomatis terisi di chat. Jika kosong, tombol WhatsApp
    // membuka tautan pesan Rakha dan menyalin pesan ke clipboard.
    WA_PHONE: '',
    WA_LINK: 'https://wa.me/message/4IEI73LZUBSIA1',
    EMAIL: 'nabilrakha17@gmail.com',
    STORAGE_KEY: 'rakha_guestbook_v1', // kunci localStorage guestbook
    MAX_COMMENTS: 100,                 // komentar terlama dibuang jika melebihi batas
    AVATAR_SIZE: 96,                   // sisi avatar hasil resize Canvas (px)
    PARTICLES_DESKTOP: 28,
    PARTICLES_MOBILE: 14
  };

  /* ---------- 1. UTILITAS ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;
  const canHover = () => window.matchMedia('(hover: hover)').matches;
  const debounce = (fn, ms) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  };
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /* ---------- 2. WEB AUDIO — EFEK SUARA SINTETIS ---------- */
  const Sound = (() => {
    let ctx = null;
    let master = null;
    let lastHover = 0;

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = 0.35;
          master.connect(ctx.destination);
        } catch (e) { ctx = null; return null; }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    // freq (Hz), durasi (detik), tipe gelombang, volume, slideTo (Hz, opsional), delay (detik)
    function tone(freq, dur, type, vol, slideTo, delay) {
      const c = ensure();
      if (!c || c.state !== 'running') return;
      const t = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }

    return {
      unlock: ensure,
      hover() {
        const now = performance.now();
        if (now - lastHover < 90) return;
        lastHover = now;
        tone(1250, 0.05, 'sine', 0.05);
      },
      click() { tone(520, 0.09, 'triangle', 0.18, 340); },
      nav() { tone(660, 0.1, 'sine', 0.16, 900); },
      tab() { tone(440, 0.08, 'square', 0.05, 700); },
      open() { tone(420, 0.1, 'sine', 0.15, 520); tone(630, 0.14, 'sine', 0.13, 760, 0.07); },
      close() { tone(630, 0.09, 'sine', 0.13, 520); tone(420, 0.13, 'sine', 0.12, 330, 0.07); },
      success() {
        tone(523, 0.11, 'triangle', 0.15);
        tone(659, 0.11, 'triangle', 0.15, null, 0.09);
        tone(784, 0.18, 'triangle', 0.15, null, 0.18);
      },
      error() { tone(220, 0.2, 'sawtooth', 0.08, 150); }
    };
  })();

  /* ---------- 3. TOAST (notifikasi kecil) ---------- */
  let toastNode = null;
  let toastTimer = null;
  function toast(message) {
    if (!toastNode) {
      toastNode = el('div');
      toastNode.setAttribute('role', 'status');
      toastNode.setAttribute('aria-live', 'polite');
      Object.assign(toastNode.style, {
        position: 'fixed',
        top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
        left: '50%',
        transform: 'translate(-50%, -12px)',
        zIndex: '200',
        maxWidth: 'calc(100vw - 32px)',
        padding: '0.7rem 1.2rem',
        borderRadius: '999px',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        backdropFilter: 'blur(14px)',
        webkitBackdropFilter: 'blur(14px)',
        color: 'var(--text)',
        fontSize: '0.9rem',
        textAlign: 'center',
        boxShadow: '0 14px 34px rgba(0,0,0,.4)',
        opacity: '0',
        pointerEvents: 'none',
        transition: 'opacity .3s, transform .3s'
      });
      document.body.appendChild(toastNode);
    }
    toastNode.textContent = message;
    void toastNode.offsetWidth;
    toastNode.style.opacity = '1';
    toastNode.style.transform = 'translate(-50%, 0)';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNode.style.opacity = '0';
      toastNode.style.transform = 'translate(-50%, -12px)';
    }, 3200);
  }

  /* ---------- 4. NAVBAR, INDIKATOR & MASKOT ---------- */
  const navbar = $('#navbar');
  const indicator = $('#nav-indicator');
  const mascot = $('#nav-mascot');
  const navLinks = $$('.nav-link[data-target]');
  const sectionIds = navLinks.map((l) => l.dataset.target);
  let currentId = 'home';
  let spyLocked = false;
  let spyTimer = null;
  let mascotTimer = null;

  // Geser indikator pill (width + translateX) dan maskot (translateX) ke menu aktif
  function placeNav(instant) {
    const link = navLinks.find((l) => l.dataset.target === currentId);
    if (!link || !navbar || !indicator || !mascot) return;
    if (instant) { indicator.style.transition = 'none'; mascot.style.transition = 'none'; }
    const navRect = navbar.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const mascotX = linkRect.left - navRect.left + linkRect.width / 2 - mascot.offsetWidth / 2;
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    mascot.style.transform = 'translateX(' + Math.round(mascotX) + 'px)';
    if (instant) {
      void navbar.offsetWidth;
      indicator.style.transition = '';
      mascot.style.transition = '';
    }
  }

  // Reaksi maskot: home/contact melambai & tersenyum, about/portfolio melompat
  function reactMascot(id) {
    if (reduceMotion || !mascot) return;
    const cls = (id === 'home' || id === 'contact') ? 'is-wave' : 'is-jump';
    mascot.classList.remove('is-jump', 'is-wave');
    void mascot.offsetWidth; // restart animasi
    mascot.classList.add(cls);
    clearTimeout(mascotTimer);
    mascotTimer = setTimeout(() => mascot.classList.remove(cls), cls === 'is-wave' ? 1500 : 700);
  }

  function setActive(id, react) {
    if (!sectionIds.includes(id)) return;
    const changed = id !== currentId;
    currentId = id;
    navLinks.forEach((link) => {
      const on = link.dataset.target === id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    placeNav(false);
    if (react || changed) reactMascot(id);
  }

  // Kunci scrollspy selama smooth scroll agar menu tidak "loncat-loncat"
  function lockSpy() {
    spyLocked = true;
    clearTimeout(spyTimer);
    spyTimer = setTimeout(() => { spyLocked = false; }, 1100);
  }

  function scrollToId(id) {
    const target = document.getElementById(id);
    if (!target) return;
    lockSpy();
    const behavior = reduceMotion ? 'auto' : 'smooth';
    if (id === 'home') window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: 'start' });
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* abaikan */ }
  }

  function initNav() {
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.dataset.target;
        Sound.nav();
        scrollToId(id);
        setActive(id, true);
      });
    });
    const initial = (location.hash || '').replace('#', '');
    if (sectionIds.includes(initial)) currentId = initial;
    setActive(currentId, false);
    placeNav(true);
  }

  /* ---------- 5. HERO: PARALLAX, PARTIKEL, SCROLLSPY ---------- */
  const heroBg = $('[data-parallax]');
  let ticking = false;

  function updateOnScroll() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    if (heroBg && !reduceMotion && y < window.innerHeight * 1.3) {
      heroBg.style.transform = 'translate3d(0,' + Math.round(y * 0.25) + 'px,0)';
    }
    if (spyLocked) return;
    let active = sectionIds[0];
    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.4) active = id;
    });
    const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
    if (atBottom) active = sectionIds[sectionIds.length - 1];
    if (active !== currentId) setActive(active, false);
  }

  function onScroll() {
    if (spyLocked) {
      // buka kunci 160ms setelah scroll berhenti
      clearTimeout(spyTimer);
      spyTimer = setTimeout(() => { spyLocked = false; updateOnScroll(); }, 160);
    }
    if (!ticking) { ticking = true; requestAnimationFrame(updateOnScroll); }
  }

  function initParticles() {
    const box = $('#hero-particles');
    if (!box || reduceMotion) return;
    const count = isMobile() ? CONFIG.PARTICLES_MOBILE : CONFIG.PARTICLES_DESKTOP;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = el('span', 'particle');
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.top = (35 + Math.random() * 60).toFixed(1) + '%';
      p.style.setProperty('--d', (7 + Math.random() * 8).toFixed(1) + 's');
      p.style.setProperty('--delay', (-Math.random() * 12).toFixed(1) + 's');
      frag.appendChild(p);
    }
    box.appendChild(frag);
  }

  /* ---------- 6. ABOUT: FOTO 2 LAPIS & TOMBOL AKSI ---------- */
  function initProfilePhoto() {
    const box = $('#profile-photo-box');
    const top = $('#profile-layer-top');
    if (!box || !top) return;
    let hideTimer = null;

    // Variabel CSS di-set pada box agar terbaca oleh layer 1 (yang dilubangi) dan cincin cahaya
    const reveal = (e) => {
      const r = box.getBoundingClientRect();
      box.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      box.style.setProperty('--my', (e.clientY - r.top) + 'px');
      box.style.setProperty('--rad', Math.round(Math.max(110, r.width * 0.42)) + 'px');
    };
    const hide = () => box.style.setProperty('--rad', '0px');

    box.addEventListener('pointerenter', (e) => { clearTimeout(hideTimer); reveal(e); });
    box.addEventListener('pointerdown', (e) => { clearTimeout(hideTimer); reveal(e); });
    box.addEventListener('pointermove', (e) => { clearTimeout(hideTimer); reveal(e); });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
    box.addEventListener('pointercancel', hide);
    box.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse') { clearTimeout(hideTimer); hideTimer = setTimeout(hide, 700); }
    });
  }

  function initAboutButtons() {
    const btnProjects = $('#btn-projects');
    if (btnProjects) {
      btnProjects.addEventListener('click', () => {
        Sound.click();
        scrollToId('portfolio');
        setActive('portfolio', true);
      });
    }
  }

  /* ---------- 8. PORTFOLIO: TAB & FILTER ---------- */
  // (Diletakkan sebelum Folder karena folder memanggil activateTab)
  const tabBtns = $$('.tab-btn[data-filter]');
  const tabIndicator = $('#tab-indicator');
  const grid = $('#portfolio-grid');
  const cards = grid ? $$('.work-card', grid) : [];
  let currentTab = null;

  function placeTab(instant) {
    const btn = tabBtns.find((b) => b.dataset.filter === currentTab);
    if (!btn || !tabIndicator) return;
    if (instant) tabIndicator.style.transition = 'none';
    tabIndicator.style.width = btn.offsetWidth + 'px';
    tabIndicator.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    if (instant) { void tabIndicator.offsetWidth; tabIndicator.style.transition = ''; }
  }

  function activateTab(filter, opts) {
    const silent = !!(opts && opts.silent);
    if (!tabBtns.some((b) => b.dataset.filter === filter)) return;
    const changed = filter !== currentTab;
    currentTab = filter;
    tabBtns.forEach((b) => {
      const on = b.dataset.filter === filter;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    placeTab(silent);

    const visible = [];
    cards.forEach((card) => {
      const hidden = card.dataset.category !== filter;
      card.classList.toggle('is-hidden', hidden);
      card.setAttribute('aria-hidden', hidden ? 'true' : 'false');
      if (!hidden) visible.push(card);
    });

    if (changed && !silent) {
      Sound.tab();
      if (!reduceMotion && visible[0] && visible[0].animate) {
        visible.forEach((card, i) => {
          card.animate(
            [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
            { duration: 380, delay: i * 45, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' }
          );
        });
      }
    }
  }

  function initTabs() {
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => activateTab(btn.dataset.filter));
    });
    activateTab('projects', { silent: true });
  }

  /* ---------- 7. FOLDER 3D ---------- */
  function goToTab(tab) {
    activateTab(tab);
    scrollToId('portfolio');
    setActive('portfolio', true);
  }

  function initFolders() {
    const folders = $$('.folder-card[data-tab]');
    folders.forEach((folder) => {
      const go = () => goToTab(folder.dataset.tab);
      folder.addEventListener('click', () => {
        Sound.click();
        if (canHover()) { go(); return; }
        // Layar sentuh: buka folder dulu (.is-open) agar animasinya terlihat, lalu menggulir
        folders.forEach((f) => { if (f !== folder) f.classList.remove('is-open'); });
        folder.classList.add('is-open');
        setTimeout(() => {
          go();
          setTimeout(() => folder.classList.remove('is-open'), 1200);
        }, 550);
      });
      folder.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Sound.click(); go(); }
      });
    });
  }

  /* ---------- 9. MODAL: DETAIL & CV ---------- */
  const modalDetail = $('#modal-detail');
  const modalCV = $('#modal-cv');
  let openStack = [];
  let lastFocus = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    openStack.push(modal);
    const closeBtn = $('.modal-close', modal);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    Sound.open();
  }

  function closeModal(modal) {
    const target = modal || openStack[openStack.length - 1];
    if (!target || target.hidden) return;
    target.hidden = true;
    openStack = openStack.filter((m) => m !== target);
    if (!openStack.length) {
      document.body.classList.remove('modal-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    Sound.close();
  }

  function trapFocus(e) {
    const modal = openStack[openStack.length - 1];
    if (!modal) return;
    const items = $$('a[href], button:not([disabled]), iframe, input, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter((n) => n.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openDetail(card) {
    const d = card.dataset;
    const img = $('#modal-img');
    const media = img.parentElement;
    media.style.display = '';
    img.onload = () => { media.style.display = ''; };
    img.onerror = () => { media.style.display = 'none'; };
    img.alt = d.title || '';
    img.src = d.img || '';
    $('#modal-title').textContent = d.title || '';
    $('#modal-year').textContent = d.year || '';
    $('#modal-type').textContent = d.type || '';
    $('#modal-desc').textContent = d.desc || '';
    const tags = $('#modal-tags');
    tags.textContent = '';
    (d.tags || '').split(',').map((t) => t.trim()).filter(Boolean)
      .forEach((t) => tags.appendChild(el('span', 'tag', t)));
    openModal(modalDetail);
  }

  function initModals() {
    // Tutup lewat backdrop atau tombol [data-close]
    document.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-close]');
      if (closer) closeModal(closer.closest('.modal'));
    });
    document.addEventListener('keydown', (e) => {
      if (!openStack.length) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'Tab') trapFocus(e);
    });

    // Kartu portofolio -> modal detail (kartu dibuat bisa difokus dan dioperasikan keyboard)
    cards.forEach((card) => {
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', 'Lihat detail: ' + (card.dataset.title || ''));
    });
    if (grid) {
      grid.addEventListener('click', (e) => {
        const card = e.target.closest('.work-card');
        if (card) openDetail(card);
      });
      grid.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.work-card');
        if (card && e.target === card) { e.preventDefault(); openDetail(card); }
      });
    }

    // Modal CV: isi #cv-viewer dari data-src saat pertama kali dibuka
    const viewer = $('#cv-viewer');
    const btnCV = $('#btn-cv');
    if (viewer && btnCV) {
      const src = viewer.dataset.src || 'assets/cv-rakha.pdf#toolbar=0';
      const file = src.split('#')[0];
      const full = $('#cv-fullscreen');
      const dl = $('#cv-download');
      if (full) full.href = file;
      if (dl) dl.href = file;
      btnCV.addEventListener('click', () => {
        const current = viewer.getAttribute('src');
        if (!current || current === 'about:blank') viewer.src = src;
        openModal(modalCV);
      });
    }

    // Suara klik untuk tautan Find Me
    $$('.find-link').forEach((a) => a.addEventListener('click', () => Sound.click()));
  }

  /* ---------- 10. GALERI FOTO MIRING ---------- */
  function initGallery() {
    const items = $$('.polaroid');
    const clearAll = () => items.forEach((i) => i.classList.remove('is-active'));
    const toggle = (item) => {
      const turnOn = !item.classList.contains('is-active');
      clearAll();
      if (!turnOn) return;
      item.classList.add('is-active');
      Sound.click();
      if (isMobile()) item.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    };
    items.forEach((item) => {
      // Desktop memakai :hover, jadi ketukan hanya diperlukan di layar sentuh
      item.addEventListener('click', (e) => {
        if (canHover()) return;
        e.stopPropagation();
        toggle(item);
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(item); }
      });
    });
    document.addEventListener('click', clearAll);
  }

  /* ---------- 11. FORM KONTAK (WhatsApp / Email) ---------- */
  function initContact() {
    const form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) { Sound.error(); return; }
      const via = (e.submitter && e.submitter.dataset.via) || 'wa';
      const name = $('#contact-name').value.trim();
      const contact = $('#contact-email').value.trim();
      const message = $('#contact-message').value.trim();
      const text = 'Halo Rakha, saya ' + name + ' (' + contact + ').\n\n' + message;

      if (via === 'email') {
        const subject = 'Pesan dari portofolio — ' + name;
        window.location.href = 'mailto:' + CONFIG.EMAIL +
          '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
        toast('Membuka aplikasi email…');
      } else if (CONFIG.WA_PHONE) {
        window.open('https://wa.me/' + CONFIG.WA_PHONE + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
        toast('Membuka WhatsApp…');
      } else {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
        window.open(CONFIG.WA_LINK, '_blank', 'noopener');
        toast('Pesan disalin. Tempel di chat WhatsApp.');
      }
      Sound.success();
      form.reset();
    });
  }

  /* ---------- 12. GUESTBOOK (localStorage) ---------- */
  const guestForm = $('#guestbook-form');
  const guestList = $('#guestbook-list');
  const guestPreview = $('#guest-avatar-preview');
  const guestFile = $('#guest-avatar');
  const DEFAULT_AVATAR = guestPreview ? guestPreview.getAttribute('src') : '';
  let comments = [];
  let pendingAvatar = null;

  function loadComments() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter((c) => c && typeof c.name === 'string' && typeof c.msg === 'string').map((c) => ({
        id: String(c.id || ''),
        name: c.name,
        msg: c.msg,
        time: c.time,
        avatar: typeof c.avatar === 'string' && c.avatar.indexOf('data:image/') === 0 ? c.avatar : null
      }));
    } catch (e) { return []; }
  }

  function saveComments() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(comments));
      return true;
    } catch (e) {
      // Penyimpanan penuh: buang avatar komentar lama, simpan ulang
      comments = comments.map((c, i) => (i === 0 ? c : Object.assign({}, c, { avatar: null })));
      try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(comments)); return true; }
      catch (e2) { return false; }
    }
  }

  function formatTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try { return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(d); }
    catch (e) { return d.toLocaleString(); }
  }

  function renderComments() {
    if (!guestList) return;
    guestList.textContent = '';
    if (!comments.length) {
      guestList.appendChild(el('p', 'muted empty', 'Belum ada komentar. Jadilah yang pertama.'));
      return;
    }
    const frag = document.createDocumentFragment();
    comments.forEach((c) => {
      const item = el('article', 'guest-item');
      const avatar = el('img', 'guest-avatar');
      avatar.src = c.avatar || DEFAULT_AVATAR;
      avatar.alt = 'Foto profil ' + c.name;
      avatar.width = 44;
      avatar.height = 44;
      avatar.loading = 'lazy';
      const body = el('div', 'guest-body');
      const head = el('div', 'guest-head');
      head.appendChild(el('span', 'guest-name', c.name));
      head.appendChild(el('time', 'guest-time', formatTime(c.time)));
      body.appendChild(head);
      body.appendChild(el('p', 'guest-text', c.msg));
      item.appendChild(avatar);
      item.appendChild(body);
      frag.appendChild(item);
    });
    guestList.appendChild(frag);
  }

  // Resize + crop persegi lewat Canvas agar hemat memori localStorage
  function resizeAvatar(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const size = CONFIG.AVATAR_SIZE;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function initGuestbook() {
    if (!guestForm) return;
    comments = loadComments();
    renderComments();

    if (guestFile) {
      guestFile.addEventListener('change', () => {
        const file = guestFile.files && guestFile.files[0];
        pendingAvatar = null;
        if (guestPreview) guestPreview.src = DEFAULT_AVATAR;
        if (!file) return;
        if (!/^image\//.test(file.type) || file.size > 8 * 1024 * 1024) {
          guestFile.value = '';
          toast('Pilih file gambar dengan ukuran maksimal 8 MB.');
          Sound.error();
          return;
        }
        resizeAvatar(file).then((dataUrl) => {
          pendingAvatar = dataUrl;
          if (guestPreview) guestPreview.src = dataUrl;
        }).catch(() => {
          guestFile.value = '';
          toast('Gambar tidak bisa dibaca. Coba file lain.');
          Sound.error();
        });
      });
    }

    guestForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#guest-name').value.trim();
      const msg = $('#guest-message').value.trim();
      if (!name || !msg) { guestForm.reportValidity(); Sound.error(); return; }

      comments.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: name.slice(0, 40),
        msg: msg.slice(0, 300),
        time: new Date().toISOString(),
        avatar: pendingAvatar
      });
      if (comments.length > CONFIG.MAX_COMMENTS) comments.length = CONFIG.MAX_COMMENTS;
      const saved = saveComments();
      renderComments();

      guestForm.reset();
      pendingAvatar = null;
      if (guestPreview) guestPreview.src = DEFAULT_AVATAR;
      guestList.scrollTop = 0;
      toast(saved ? 'Komentar terkirim. Terima kasih!' : 'Komentar tampil, tetapi penyimpanan browser penuh.');
      Sound.success();
    });
  }

  /* ---------- SUARA HOVER (hanya perangkat dengan mouse) ---------- */
  function initHoverSounds() {
    const selector = '.btn, .btn-sm, .nav-link, .tab-btn, .folder-card, .work-card, .polaroid, .find-link, .modal-close';
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target.closest(selector);
      if (!target || (e.relatedTarget && target.contains(e.relatedTarget))) return;
      Sound.hover();
    });
    // Buka kunci AudioContext pada interaksi pertama (kebijakan autoplay browser)
    const unlock = () => Sound.unlock();
    ['pointerdown', 'keydown', 'touchstart'].forEach((type) =>
      window.addEventListener(type, unlock, { once: true, passive: true }));
  }

  /* ---------- 13. INISIALISASI ---------- */
  function relayout() {
    placeNav(true);
    placeTab(true);
  }

  function init() {
    initNav();
    initParticles();
    initProfilePhoto();
    initAboutButtons();
    initTabs();
    initFolders();
    initModals();
    initGallery();
    initContact();
    initGuestbook();
    initHoverSounds();

    window.addEventListener('scroll', onScroll, { passive: true });
    // Hitung ulang posisi indikator & maskot saat ukuran/orientasi layar berubah
    const onResize = debounce(relayout, 120);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(relayout, 250));
    window.addEventListener('load', relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

    updateOnScroll();
  }

  init();
})();
