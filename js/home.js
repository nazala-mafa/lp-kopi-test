(() => {
  'use strict';

  if (typeof window.lottie === 'undefined') {
    console.warn('[home] lottie-web gagal dimuat.');
    return;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Muat setiap wadah .lottie yang punya data-src
  document.querySelectorAll('.lottie[data-src]').forEach((el) => {
    const path = el.dataset.src;
    if (!path) return;

    const anim = window.lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      path,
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
})();
