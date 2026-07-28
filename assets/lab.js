/* ============================================================
   lab.js — shared chrome, utilities & interaction primitives
   ============================================================ */
(function () {
  const D = window.HUTAO || [];
  const C = window.CONCEPTS || [];
  const here = location.pathname.split('/').pop().replace('.html', '');

  /* ---------- scroll progress ---------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(bar));
  addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
  }, { passive: true });

  /* ---------- topbar ---------- */
  function chrome() {
    const idx = C.findIndex(c => c.slug === here);
    const cur = C[idx];
    const tb = document.createElement('nav');
    tb.className = 'topbar';
    tb.innerHTML = `
      <a class="brand" href="../index.html"><span class="mark">✦</span> Hu&nbsp;Tao Carousel Lab</a>
      <span class="spacer"></span>
      ${cur ? `<span class="tb-link tb-hide" style="font-family:var(--mono)">${cur.n} / 16</span>` : ''}
      <a class="tb-link tb-hide" href="../index.html#gallery">All concepts</a>
      ${idx > 0 ? `<a class="tb-link" href="./${C[idx - 1].slug}.html">←</a>` : ''}
      ${idx > -1 && idx < C.length - 1 ? `<a class="tb-link cta" href="./${C[idx + 1].slug}.html">Next →</a>` : ''}`;
    document.body.prepend(tb);

    if (idx > -1) {
      const f = document.createElement('footer');
      f.className = 'c-foot';
      const p = C[idx - 1], n = C[idx + 1];
      f.innerHTML =
        (p ? `<a class="nav-a" href="./${p.slug}.html"><span>← Previous</span><strong>${p.name}</strong></a>` : '<span></span>') +
        `<a class="nav-a" href="../index.html" style="text-align:center;align-items:center"><span>Index</span><strong>All 16 concepts</strong></a>` +
        (n ? `<a class="nav-a next" href="./${n.slug}.html"><span>Next →</span><strong>${n.name}</strong></a>` : '<span></span>');
      document.body.appendChild(f);
    }
  }

  /* ---------- lightbox ---------- */
  let lb, lbImg, lbCap, lbI = 0;
  function buildLB() {
    lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = `<button class="lb-x" aria-label="Close">✕</button>
      <button class="lb-nav prev" aria-label="Previous">‹</button>
      <img alt="">
      <button class="lb-nav next" aria-label="Next">›</button>
      <div class="lb-cap"></div>`;
    document.body.appendChild(lb);
    lbImg = lb.querySelector('img'); lbCap = lb.querySelector('.lb-cap');
    lb.querySelector('.lb-x').onclick = closeLB;
    lb.onclick = e => { if (e.target === lb) closeLB(); };
    lb.querySelector('.prev').onclick = e => { e.stopPropagation(); openLB(lbI - 1); };
    lb.querySelector('.next').onclick = e => { e.stopPropagation(); openLB(lbI + 1); };
  }
  function openLB(i) {
    if (!lb) buildLB();
    lbI = ((i % D.length) + D.length) % D.length;
    const d = D[lbI];
    lbImg.src = d.src; lbImg.alt = d.title;
    lbCap.textContent = `${d.title} — ${d.mood}`;
    lb.classList.add('open');
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
  }
  function closeLB() { lb && lb.classList.remove('open'); }
  addEventListener('keydown', e => {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') openLB(lbI - 1);
    if (e.key === 'ArrowRight') openLB(lbI + 1);
  });

  /* ---------- ripple on .btn ---------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const s = document.createElement('span');
    s.className = 'ripple';
    const size = Math.max(r.width, r.height);
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });

  /* ---------- helpers exposed to concept pages ---------- */
  const Lab = {
    data: D,
    concepts: C,
    lightbox: openLB,
    mod: (i, n) => ((i % n) + n) % n,
    lerp: (a, b, t) => a + (b - a) * t,
    clamp: (v, a, b) => Math.min(b, Math.max(a, v)),

    /* autoplay with pause-on-hover / hidden tab */
    autoplay(ms, fn, host) {
      let id = null, on = false;
      const tick = () => fn();
      const api = {
        get on() { return on; },
        start() { if (!on) { on = true; id = setInterval(tick, ms); } api.sync(); },
        stop() { on = false; clearInterval(id); api.sync(); },
        toggle() { on ? api.stop() : api.start(); return on; },
        sync() { document.querySelectorAll('[data-autoplay]').forEach(b => { b.classList.toggle('on', on); b.textContent = on ? '❚❚ Pause' : '▶ Auto-play'; }); }
      };
      if (host) {
        host.addEventListener('pointerenter', () => on && clearInterval(id));
        host.addEventListener('pointerleave', () => on && (id = setInterval(tick, ms)));
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) clearInterval(id); else if (on) id = setInterval(tick, ms);
      });
      document.querySelectorAll('[data-autoplay]').forEach(b => b.onclick = api.toggle);
      return api;
    },

    /* keyboard arrows */
    keys(prev, next) {
      addEventListener('keydown', e => {
        if (lb && lb.classList.contains('open')) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); prev(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); next(); }
      });
    },

    /* horizontal wheel / trackpad → step, throttled */
    wheel(el, prev, next, thresh = 24) {
      let lock = false;
      el.addEventListener('wheel', e => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(d) < thresh || lock) return;
        e.preventDefault();
        lock = true; setTimeout(() => lock = false, 420);
        d > 0 ? next() : prev();
      }, { passive: false });
    },

    /* pointer drag: onMove(dx,dy), onEnd(dx,dy,velocity) */
    drag(el, onMove, onEnd, onStart) {
      let sx = 0, sy = 0, lx = 0, lt = 0, v = 0, active = false;
      el.style.touchAction = 'pan-y';
      el.addEventListener('pointerdown', e => {
        if (e.target.closest('button,a')) return;
        active = true; sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); v = 0;
        el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing';
        onStart && onStart();
      });
      el.addEventListener('pointermove', e => {
        if (!active) return;
        const now = performance.now(), dt = now - lt || 16;
        v = (e.clientX - lx) / dt; lx = e.clientX; lt = now;
        onMove && onMove(e.clientX - sx, e.clientY - sy);
      });
      const up = e => {
        if (!active) return; active = false; el.style.cursor = '';
        onEnd && onEnd(e.clientX - sx, e.clientY - sy, v);
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    },

    /* mouse parallax on a container, sets --mx/--my (-1..1) */
    parallax(el, strength = 1) {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1) * strength);
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1) * strength);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); });
    },

    /* magnetic hover for buttons */
    magnetic(sel = '.btn', pull = .35) {
      document.querySelectorAll(sel).forEach(b => {
        b.addEventListener('pointermove', e => {
          const r = b.getBoundingClientRect();
          b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * pull}px,${(e.clientY - r.top - r.height / 2) * pull}px)`;
        });
        b.addEventListener('pointerleave', () => b.style.transform = '');
      });
    },

    /* dots + thumbnails builders */
    dots(host, n, go) {
      host.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const d = document.createElement('button');
        d.className = 'dot'; d.setAttribute('aria-label', 'Slide ' + (i + 1));
        d.onclick = () => go(i); host.appendChild(d);
      }
      return i => [...host.children].forEach((d, k) => d.classList.toggle('on', k === i));
    },
    thumbs(host, go) {
      host.innerHTML = '';
      D.forEach((d, i) => {
        const t = document.createElement('button');
        t.className = 'thumb'; t.title = d.title;
        t.innerHTML = `<img src="${d.src}" alt="${d.title}" loading="lazy">`;
        t.onclick = () => go(i); host.appendChild(t);
      });
      return i => [...host.children].forEach((t, k) => t.classList.toggle('on', k === i));
    },
    caption(host, i) {
      const d = D[i];
      host.innerHTML = `<h3>${d.title}</h3><p>${d.mood} · ${d.line}</p>`;
      host.style.animation = 'none'; void host.offsetWidth;
      host.style.animation = 'capIn .55s cubic-bezier(.16,1,.3,1)';
    },

    /* reveal-on-scroll */
    reveal(sel = '[data-reveal]') {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { threshold: .18 });
      document.querySelectorAll(sel).forEach(e => io.observe(e));
    },

    /* ember particle field on a canvas */
    embers(canvas, count = 60) {
      const ctx = canvas && canvas.getContext && canvas.getContext('2d');
      if (!ctx) return;
      let w, h, ps = [];
      const rs = () => {
        w = canvas.width = canvas.offsetWidth * devicePixelRatio;
        h = canvas.height = canvas.offsetHeight * devicePixelRatio;
      };
      rs(); addEventListener('resize', rs);
      for (let i = 0; i < count; i++) ps.push({
        x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + .5,
        s: Math.random() * .0009 + .0002, d: Math.random() * 6.28, o: Math.random() * .6 + .2
      });
      (function loop() {
        ctx.clearRect(0, 0, w, h);
        ps.forEach(p => {
          p.y -= p.s; p.d += .01;
          if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); }
          const x = (p.x + Math.sin(p.d) * .012) * w, y = p.y * h, r = p.r * devicePixelRatio;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
          g.addColorStop(0, `rgba(255,180,90,${p.o})`);
          g.addColorStop(.4, `rgba(255,106,61,${p.o * .4})`);
          g.addColorStop(1, 'rgba(255,106,61,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 6.284); ctx.fill();
        });
        requestAnimationFrame(loop);
      })();
    }
  };

  const st = document.createElement('style');
  st.textContent = '@keyframes capIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '[data-reveal]{opacity:0;transform:translateY(28px);transition:.9s cubic-bezier(.16,1,.3,1)}' +
    '[data-reveal].in{opacity:1;transform:none}';
  document.head.appendChild(st);

  window.Lab = Lab;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome);
  else chrome();
})();
