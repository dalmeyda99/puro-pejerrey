(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];

  // Título del hero: palabra por palabra
  const h1 = document.querySelector('.hero h1');
  if (h1 && !reduce) {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t.trim()) { frag.append(t); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = t;
            s.style.transitionDelay = (0.15 + i++ * 0.09) + 's';
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
      });
    };
    wrap(h1);
    requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add('in')));
  }

  // Aparición al hacer scroll
  const els = $('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => {
      if (e.dataset.delay) e.style.transitionDelay = e.dataset.delay + 'ms';
      io.observe(e);
    });
  }

  // Scroll: barra de progreso, cabecera, parallax, velocidad de la franja
  const bar = document.querySelector('.progress');
  const top = document.querySelector('.top');
  const par = $('[data-parallax]');
  const track = document.querySelector('.strip-track');
  let ticking = false, lastY = scrollY, shift = 0;
  const pending = () => els.filter((e) => !e.classList.contains("in"));
  const update = () => {
    if (!reduce) pending().forEach((e) => { const r = e.getBoundingClientRect(); if (r.top < innerHeight * 0.88 && r.bottom > 0) e.classList.add("in"); });
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (top) {
      top.classList.toggle('scrolled', y > 30);
      top.classList.toggle('hide', y > lastY && y > 400);
    }
    if (!reduce) {
      par.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        el.style.transform = el.dataset.parallax === "shift"
          ? `translate3d(0,${Math.min(72, y * 0.24)}px,0)`
          : `translate3d(0,${p * -60}px,0) scale(1.15)`;
      });
      if (track) { shift += (y - lastY) * 0.5; track.style.setProperty('--shift', shift + 'px'); }
    }
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // Videos de shows: un solo video a la vez
  $(".reel").forEach((r) => {
    const v = r.querySelector("video"), b = r.querySelector(".play");
    b.addEventListener("click", () => {
      $("video").forEach((o) => { if (o !== v) o.pause(); });
      v.controls = true; v.play();
    });
    v.addEventListener("play", () => r.classList.add("playing"));
    v.addEventListener("pause", () => { r.classList.remove("playing"); v.controls = false; });
    v.addEventListener("ended", () => { r.classList.remove("playing"); v.controls = false; v.currentTime = 0; });
  });
})();
