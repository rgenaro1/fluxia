document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Año en footer ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Fecha en dashboard ---------- */
  const dashDate = document.getElementById('dashDate');
  if (dashDate) {
    const today = new Date();
    const opts = { day: '2-digit', month: 'short', year: 'numeric' };
    dashDate.textContent = today.toLocaleDateString('es-PE', opts).replace('.', '');
  }

  /* ---------- Menú móvil ---------- */
  const burger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Contador animado (KPIs del dashboard) ---------- */
  function animateValue(el, start, end, duration, formatter) {
    if (!el) return;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = start + (end - start) * eased;
      el.textContent = formatter(value);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  animateValue(document.getElementById('kpiProd'), 0, 12840, 1400, v => Math.round(v).toLocaleString('es-PE'));
  animateValue(document.getElementById('kpiComp'), 0, 98.6, 1400, v => v.toFixed(1) + '%');
  animateValue(document.getElementById('kpiOrders'), 0, 43, 1200, v => Math.round(v).toString());
  animateValue(document.getElementById('kpiEff'), 0, 94, 1600, v => Math.round(v) + '%');

  /* ---------- Gráfico de línea (producción diaria) ---------- */
  const chartData = [8200, 9100, 8700, 10200, 11400, 10800, 12840];
  const chartLine = document.getElementById('chartLine');
  const chartArea = document.getElementById('chartArea');
  const chartPeak = document.getElementById('chartPeak');

  if (chartLine && chartArea) {
    const w = 320, h = 120, pad = 6;
    const max = Math.max(...chartData);
    const min = Math.min(...chartData);
    const range = max - min || 1;
    const stepX = (w - pad * 2) / (chartData.length - 1);

    const points = chartData.map((val, i) => {
      const x = pad + stepX * i;
      const y = h - pad - ((val - min) / range) * (h - pad * 2);
      return [x, y];
    });

    const linePoints = points.map(p => p.join(',')).join(' ');
    const areaPoints = `${pad},${h} ` + linePoints + ` ${w - pad},${h}`;

    chartLine.setAttribute('points', linePoints);
    chartArea.setAttribute('points', areaPoints);

    if (chartPeak) {
      chartPeak.textContent = `${max.toLocaleString('es-PE')} pares`;
    }
  }

  /* ---------- Donut chart (producción por área) ---------- */
  const donut = document.getElementById('donutChart');
  if (donut) {
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    const segments = [
      { pct: 28, color: '#3E8EF7' },
      { pct: 24, color: '#2CE8B9' },
      { pct: 30, color: '#F0A942' },
      { pct: 18, color: '#7C6CF0' }
    ];
    let offsetAcc = 0;
    segments.forEach(seg => {
      const dash = (seg.pct / 100) * circumference;
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '60');
      circle.setAttribute('cy', '60');
      circle.setAttribute('r', radius);
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', seg.color);
      circle.setAttribute('stroke-width', '14');
      circle.setAttribute('stroke-dasharray', `0 ${circumference}`);
      circle.setAttribute('stroke-dashoffset', -offsetAcc);
      circle.setAttribute('transform', 'rotate(-90 60 60)');
      circle.classList.add('seg');
      donut.appendChild(circle);

      // animate in after a short delay
      requestAnimationFrame(() => {
        setTimeout(() => {
          circle.setAttribute('stroke-dasharray', `${dash} ${circumference - dash}`);
        }, 200);
      });

      offsetAcc += dash;
    });
  }

  /* ---------- Contadores de la sección de stats ---------- */
  const statEls = document.querySelectorAll('.stat__num[data-count]');
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const end = parseFloat(el.dataset.count);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        animateValue(el, 0, end, 1200, v => prefix + Math.round(v) + suffix);
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.4 });
  statEls.forEach(el => statObserver.observe(el));

  /* ---------- Scroll reveal genérico ---------- */
  const revealTargets = document.querySelectorAll(
    '.problem-card, .module-card, .h2, .section-sub'
  );
  revealTargets.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- Botón "Ver video" (placeholder de intención) ---------- */
  const playBtn = document.getElementById('playVideo');
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      alert('Aquí puedes enlazar tu video de demostración (YouTube, Vimeo, etc).');
    });
  }

});
