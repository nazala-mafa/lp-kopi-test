(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  // ---------- Lottie: muat setiap wadah .lottie yang punya data-src ----------
  function initLottie() {
    const boxes = [...document.querySelectorAll('.lottie[data-src]')].filter((el) => el.dataset.src);
    if (!boxes.length) return;
    if (typeof window.lottie === 'undefined') {
      console.warn('[home] lottie-web gagal dimuat.');
      return;
    }
    boxes.forEach((el) => {
      const anim = window.lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        path: el.dataset.src,
        loop: el.dataset.loop === 'true' && !reduceMotion,
        autoplay: el.dataset.autoplay === 'true' && !reduceMotion,
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
      });
      // Gerak dikurangi: tampilkan frame terakhir saja
      if (reduceMotion) {
        anim.addEventListener('DOMLoaded', () => anim.goToAndStop(anim.totalFrames - 1, true));
      }
      el.lottieAnimation = anim;
    });
  }

  // ---------- Navigasi: garis bawah saat halaman di-scroll ----------
  function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    const update = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // ---------- Muncul saat masuk layar, bertahap per grup ----------
  function initReveal() {
    const items = [...document.querySelectorAll('.reveal')];
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    // jeda bertahap untuk elemen .reveal yang bersaudara
    items.forEach((el) => {
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${siblings.indexOf(el) * 0.1}s`);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    items.forEach((el) => io.observe(el));
  }

  // ---------- Karusel 3 slot (prev | current | next) ----------
  function initCarousel(root) {
    const items = [...root.querySelectorAll('.carousel__track > li')];
    const currentEl = root.querySelector('[data-current]');
    const totalEl = root.querySelector('[data-total]');
    const n = items.length;
    if (n < 2) return;

    let index = Math.max(0, items.findIndex((li) => li.dataset.slot === 'current'));
    totalEl.textContent = pad(n);

    function render(animate) {
      items.forEach((li, i) => {
        const offset = (i - index + n) % n;
        let slot = 'hidden';
        if (offset === 0) slot = 'current';
        else if (offset === 1) slot = 'next';
        else if (offset === n - 1) slot = 'prev';

        if (animate && li.dataset.slot !== slot && slot !== 'hidden') {
          li.classList.remove('is-entering');
          void li.offsetWidth; // mulai ulang animasi
          li.classList.add('is-entering');
        }
        li.dataset.slot = slot;
        li.setAttribute('aria-hidden', slot !== 'current');
      });
      currentEl.textContent = pad(index + 1);
    }

    const go = (step) => {
      index = (index + step + n) % n;
      render(!reduceMotion);
    };

    root.querySelector('[data-prev]').addEventListener('click', () => go(-1));
    root.querySelector('[data-next]').addEventListener('click', () => go(1));

    items.forEach((li) => {
      li.addEventListener('animationend', () => li.classList.remove('is-entering'));
      // klik item samping untuk memajukannya ke tengah
      li.addEventListener('click', (e) => {
        if (li.dataset.slot === 'prev') { e.preventDefault(); go(-1); }
        if (li.dataset.slot === 'next') { e.preventDefault(); go(1); }
      });
    });

    // geser di layar sentuh
    let startX = null;
    root.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    });

    render(false);
  }

  // ---------- Form diskon (belum tersambung ke layanan email) ----------
  function initSubscribe() {
    const form = document.querySelector('.subscribe');
    if (!form) return;
    const input = form.querySelector('input');
    const msg = form.querySelector('.subscribe__msg');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.checkValidity()) {
        input.setAttribute('aria-invalid', 'true');
        msg.textContent = 'Masukkan alamat email yang valid.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      msg.textContent = 'Terima kasih! Kode diskon akan dikirim ke email kamu.';
      form.reset();
    });

    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      msg.textContent = '';
    });
  }

  initLottie();
  initNav();
  initReveal();
  document.querySelectorAll('[data-carousel]').forEach(initCarousel);
  initSubscribe();
})();
