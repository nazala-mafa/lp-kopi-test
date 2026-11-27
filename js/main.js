(() => {
  'use strict';

  // Samakan dengan scss/_variables.scss
  const TEXT_OUT = 420;                      // $dur-text-out
  const AUTOPLAY = 5000;                     // jeda antar slide (ms)
  const NAV_LOCK = 1350;                     // jeda minimum antar navigasi (ms)

  // ---------- Koreografi gambar (meniru video referensi) ----------
  // 1. Objek lama mulai jatuh duluan, tiap objek dengan jeda & putaran sendiri.
  // 2. Latar baru menyapu masuk dari atas, mendorong latar lama ke bawah.
  // 3. Objek baru ikut masuk tapi tertinggal di belakang latarnya: sendok
  //    berputar ke posisi tegak, cangkir menyusul, daun muncul paling akhir.
  // y = jarak tambahan (× tinggi panel), r = putaran awal/akhir (derajat).
  const SWEEP = { delay: 260, duration: 1000, easing: 'cubic-bezier(.7, 0, .25, 1)' };

  const OUT = {
    duration: 950,
    easing: 'cubic-bezier(.4, 0, .6, 1)',
    objects: {
      leaf:           { delay: 0,   y: .42, r: 55 },
      'beans-top':    { delay: 30,  y: .46, r: 35 },
      spoon:          { delay: 60,  y: .40, r: 38 },
      cup:            { delay: 100, y: .34, r: 12 },
      'beans-right':  { delay: 130, y: .48, r: -28 },
      'beans-bottom': { delay: 160, y: .52, r: 24 },
    },
  };

  const IN = {
    duration: 1150,
    easing: 'cubic-bezier(.16, 1, .3, 1)',
    objects: {
      cup:            { delay: 380, y: .30, r: -10 },
      spoon:          { delay: 420, y: .45, r: -40 },
      'beans-top':    { delay: 450, y: .50, r: -30 },
      'beans-right':  { delay: 490, y: .38, r: 24 },
      'beans-bottom': { delay: 530, y: .42, r: -22 },
      leaf:           { delay: 720, y: .12, r: -70, scale: .55, fade: true },
    },
  };

  const hero = document.getElementById('hero');
  if (!hero) return;

  const slides = [...hero.querySelectorAll('.scene')];
  const products = [...hero.querySelectorAll('.product')];
  const dots = [...hero.querySelectorAll('.dot')];
  const media = hero.querySelector('.hero__media');
  const counter = hero.querySelector('.counter__current');
  const total = hero.querySelector('.counter__total');
  const progressBar = hero.querySelector('.progress__bar');
  const announcer = document.getElementById('announcer');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const count = slides.length;
  const pad = (n) => String(n).padStart(2, '0');

  let current = 0;
  let busy = false;
  let timer = null;
  let progressAnim = null;

  total.textContent = pad(count);

  // ---------- Transisi utama ----------
  function goTo(next, { dir, announce = false } = {}) {
    next = (next + count) % count;
    if (busy || next === current) return;

    // arah: 1 = turun (slide baru dari bawah), -1 = naik
    if (dir === undefined) dir = next > current ? 1 : -1;

    const prev = current;
    current = next;
    busy = true;

    animateMedia(prev, next, dir);
    animateText(prev, next);
    animateCounter(next, dir);
    updateDots(next);

    if (announce) {
      announcer.textContent = `${products[next].querySelector('.product__title').textContent.trim()}, ${next + 1} dari ${count}`;
    }

    const lock = reduceMotion.matches ? 400 : NAV_LOCK;
    setTimeout(() => { busy = false; }, lock);

    restartAutoplay();
  }

  const objectsOf = (scene) => [...scene.querySelectorAll('.obj')];
  let cleanupTimer = null;

  // Hentikan semua animasi yang masih berjalan dan rapikan kelasnya
  function settleScenes() {
    clearTimeout(cleanupTimer);
    slides.forEach((s) => {
      s.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      s.classList.remove('is-leaving');
    });
  }

  // Objek scene baru masuk (dipakai juga untuk animasi pembuka)
  function objectsIn(scene, dir) {
    const h = media.clientHeight;
    objectsOf(scene).forEach((el) => {
      const m = IN.objects[el.dataset.obj];
      if (!m) return;
      const from = {
        transform: `translateY(${-dir * m.y * h}px) rotate(${m.r}deg) scale(${m.scale ?? 1})`,
        opacity: m.fade ? 0 : 1,
      };
      el.animate([from, { transform: 'none', opacity: 1 }], {
        duration: IN.duration,
        delay: m.delay,
        easing: IN.easing,
        fill: 'backwards',
      });
    });
  }

  function animateMedia(prevIdx, nextIdx, dir) {
    const out = slides[prevIdx];
    const inn = slides[nextIdx];

    settleScenes();
    out.classList.remove('is-active');
    out.classList.add('is-leaving');
    inn.classList.add('is-active');

    if (reduceMotion.matches) {
      inn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      cleanupTimer = setTimeout(() => out.classList.remove('is-leaving'), 400);
      return;
    }

    const h = media.clientHeight;

    // Objek lama jatuh keluar lebih dulu, masing-masing dengan gayanya sendiri
    objectsOf(out).forEach((el) => {
      const m = OUT.objects[el.dataset.obj];
      if (!m) return;
      el.animate(
        [
          { transform: 'none' },
          { transform: `translateY(${dir * m.y * h}px) rotate(${m.r}deg)` },
        ],
        { duration: OUT.duration, delay: m.delay, easing: OUT.easing, fill: 'both' }
      );
    });

    // Latar: yang lama terdorong, yang baru menyapu masuk (arah next = dari atas)
    const sweep = { duration: SWEEP.duration, delay: SWEEP.delay, easing: SWEEP.easing, fill: 'both' };
    out.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${dir * 100}%)` }],
      sweep
    );
    inn.animate(
      [{ transform: `translateY(${-dir * 100}%)` }, { transform: 'translateY(0)' }],
      { ...sweep, fill: 'backwards' }
    );

    objectsIn(inn, dir);

    // Rapikan scene lama setelah semuanya selesai
    const longest = Math.max(
      SWEEP.delay + SWEEP.duration,
      ...Object.values(OUT.objects).map((m) => m.delay + OUT.duration)
    );
    cleanupTimer = setTimeout(() => {
      out.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      out.classList.remove('is-leaving');
    }, longest + 50);
  }

  function animateText(prevIdx, nextIdx) {
    const out = products[prevIdx];
    const inn = products[nextIdx];

    products.forEach((p) => p.classList.remove('is-leaving'));
    out.classList.remove('is-active');
    out.classList.add('is-leaving');
    inn.classList.add('is-active');

    setTimeout(() => out.classList.remove('is-leaving'), TEXT_OUT + 50);
  }

  function animateCounter(nextIdx, dir) {
    const value = pad(nextIdx + 1);
    if (reduceMotion.matches) {
      counter.textContent = value;
      return;
    }
    const half = { duration: 350, easing: 'cubic-bezier(.55, 0, 1, .45)', fill: 'forwards' };
    counter
      .animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 110}%)` }], half)
      .finished.then(() => {
        counter.textContent = value;
        counter.animate(
          [{ transform: `translateY(${dir * 110}%)` }, { transform: 'translateY(0)' }],
          { duration: 500, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' }
        );
      });
  }

  function updateDots(nextIdx) {
    dots.forEach((d, i) => {
      const active = i === nextIdx;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', active);
      d.tabIndex = active ? 0 : -1;
    });
  }

  // ---------- Autoplay ----------
  function restartAutoplay() {
    clearTimeout(timer);
    progressAnim?.cancel();
    if (reduceMotion.matches || document.hidden) return;

    timer = setTimeout(() => goTo(current + 1, { dir: 1 }), AUTOPLAY);
    progressAnim = progressBar?.animate(
      [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
      { duration: AUTOPLAY, easing: 'linear', fill: 'forwards' }
    );
  }

  function stopAutoplay() {
    clearTimeout(timer);
    progressAnim?.cancel();
  }

  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopAutoplay() : restartAutoplay();
  });

  // ---------- Input ----------
  const next = () => goTo(current + 1, { dir: 1, announce: true });
  const prev = () => goTo(current - 1, { dir: -1, announce: true });

  hero.querySelector('.arrow--next').addEventListener('click', next);
  hero.querySelector('.arrow--prev').addEventListener('click', prev);

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i, { announce: true }));
  });

  // Panah kiri/kanan berpindah antar titik (pola tablist)
  hero.querySelector('.dots').addEventListener('keydown', (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    e.stopPropagation();
    goTo(current + keys[e.key], { dir: keys[e.key], announce: true });
    dots[current].focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); next(); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); prev(); }
  });

  // Scroll mouse / trackpad (hanya desktop; di mobile halaman bisa di-scroll)
  const desktop = window.matchMedia('(min-width: 901px)');
  let wheelAcc = 0;
  let wheelReset = null;
  window.addEventListener('wheel', (e) => {
    if (!desktop.matches) return;
    e.preventDefault();
    if (busy) return;
    wheelAcc += e.deltaY;
    clearTimeout(wheelReset);
    wheelReset = setTimeout(() => { wheelAcc = 0; }, 200);
    if (Math.abs(wheelAcc) > 40) {
      wheelAcc > 0 ? next() : prev();
      wheelAcc = 0;
    }
  }, { passive: false });

  // Geser di layar sentuh (di area foto)
  let touchStart = null;
  media.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  media.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    const d = Math.abs(dy) > Math.abs(dx) ? dy : dx;
    if (Math.abs(d) < 40) return;
    d < 0 ? next() : prev();
  });

  // ---------- Mulai ----------
  // Muat ulang teks slide pertama agar animasi pembukanya berjalan
  const first = products[0];
  first.classList.remove('is-active');
  requestAnimationFrame(() => requestAnimationFrame(() => first.classList.add('is-active')));
  if (!reduceMotion.matches) objectsIn(slides[0], 1);
  restartAutoplay();
})();
