(() => {
  'use strict';

  // Samakan dengan scss/_variables.scss
  const MEDIA_DURATION = 1100;              // durasi geser foto (ms)
  const MEDIA_EASE = 'cubic-bezier(.76, 0, .24, 1)';
  const TEXT_OUT = 450;                      // $dur-text-out
  const AUTOPLAY = 5000;                     // jeda antar slide (ms)
  const PARALLAX = 40;                       // geser foto di dalam slide (%)

  const hero = document.getElementById('hero');
  if (!hero) return;

  const slides = [...hero.querySelectorAll('.slide')];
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

    const lock = reduceMotion.matches ? 300 : MEDIA_DURATION;
    setTimeout(() => { busy = false; }, lock);

    restartAutoplay();
  }

  function animateMedia(prevIdx, nextIdx, dir) {
    const out = slides[prevIdx];
    const inn = slides[nextIdx];
    const outImg = out.querySelector('img');
    const innImg = inn.querySelector('img');

    slides.forEach((s) => s.getAnimations().forEach((a) => a.finish()));

    out.classList.remove('is-active');
    inn.classList.add('is-active');

    if (reduceMotion.matches) {
      inn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      return;
    }

    const opts = { duration: MEDIA_DURATION, easing: MEDIA_EASE };

    // Slide baru naik dari bawah (atau turun dari atas saat mundur);
    // fotonya bergeser berlawanan arah sehingga terasa seperti tirai terbuka.
    inn.animate(
      [{ transform: `translateY(${dir * 100}%)` }, { transform: 'translateY(0)' }],
      opts
    );
    innImg.animate(
      [{ transform: `translateY(${-dir * PARALLAX}%)` }, { transform: 'translateY(0)' }],
      opts
    );

    // Slide lama terdorong keluar
    out.style.zIndex = 1;
    const outAnim = out.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 100}%)` }],
      { ...opts, fill: 'forwards' }
    );
    outImg.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${dir * PARALLAX}%)` }],
      { ...opts, fill: 'forwards' }
    );

    outAnim.onfinish = () => {
      out.style.zIndex = '';
      out.getAnimations().forEach((a) => a.cancel());
      outImg.getAnimations().forEach((a) => a.cancel());
    };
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
  restartAutoplay();
})();
