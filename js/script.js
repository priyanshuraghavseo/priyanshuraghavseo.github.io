
/* ==========================================================================
   SEO Portfolio — interactions
   Vanilla JavaScript, no dependencies.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Configuration ---------------------------------------------------- */
  const CONFIG = {
  formEndpoint: 'https://formspree.io/f/mbgyqqny',
  demoSeed: 20261023,
};

  /* ---- Helpers ---------------------------------------------------------- */
  const root = document.documentElement;
  root.classList.add('js');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); }
      catch (err) { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); }
      catch (err) { /* Storage blocked */ }
    },
  };

  function start(name, init) {
    try {
      init();
    } catch (err) {
      console.error(`[portfolio] ${name} failed to start`, err);
    }
  }

  /* ---- Theme ------------------------------------------------------------ */
  function initTheme() {
    const button = $('[data-theme-toggle]');
    if (!button) return;

    const lightQuery = window.matchMedia('(prefers-color-scheme: light)');
    const currentTheme = () =>
      root.getAttribute('data-theme') || (lightQuery.matches ? 'light' : 'dark');

    const sync = () => {
      const theme = currentTheme();
      button.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    };

    button.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      storage.set('theme', next);
      sync();
    });

    lightQuery.addEventListener('change', sync);
    new MutationObserver(sync).observe(root, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    sync();
  }

  /* ---- Navigation ------------------------------------------------------- */
  function initNav() {
    const nav = $('[data-nav]');
    const toggle = $('[data-menu-toggle]');
    const header = $('[data-header]');
    if (!nav || !toggle || !header) return;

    const links = $$('.site-nav__link', nav);
    const desktopQuery = window.matchMedia('(min-width: 1120px)');
    const outside = [$('#main'), $('.site-footer'), $('[data-to-top]')].filter(Boolean);

    function setOpen(open, returnFocus) {
      nav.classList.toggle('is-open', open);
      header.classList.toggle('menu-open', open);
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      outside.forEach((el) => { el.inert = open; });
      if (!open && returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', () =>
      setOpen(toggle.getAttribute('aria-expanded') !== 'true', false)
    );

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a') && !desktopQuery.matches) {
        setOpen(false, false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false, true);
      }
    });

    desktopQuery.addEventListener('change', (event) => {
      if (event.matches) setOpen(false, false);
    });

    if (!('IntersectionObserver' in window)) return;

    const sections = links
      .map((link) => document.getElementById(link.hash.slice(1)))
      .filter(Boolean);

    const setActive = (id) => {
      links.forEach((link) => {
        if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((section) => spy.observe(section));
  }

  /* ---- Scroll UI -------------------------------------------------------- */
  function initScrollUI() {
    const header = $('[data-header]');
    const progressBar = $('[data-scroll-progress]');
    const toTop = $('[data-to-top]');
    const timeline = $('[data-timeline]');
    const timelineItems = timeline ? $$('.timeline__item', timeline) : [];
    const process = $('[data-process]');
    const processSteps = process ? $$('.process__step', process) : [];
    const wideQuery = window.matchMedia('(min-width: 1024px)');
    let ticking = false;

    function update() {
      ticking = false;
      const scrollY = window.scrollY;
      const viewport = window.innerHeight;
      const scrollable = document.documentElement.scrollHeight - viewport;

      if (header) header.classList.toggle('is-scrolled', scrollY > 8);
      if (progressBar) {
        progressBar.style.setProperty(
          '--p',
          scrollable > 0 ? (scrollY / scrollable).toFixed(4) : '0'
        );
      }
      if (toTop) toTop.classList.toggle('is-visible', scrollY > viewport * 0.9);

      const line = viewport * 0.6;

      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        timeline.style.setProperty(
          '--progress',
          clamp((line - rect.top) / rect.height, 0, 1).toFixed(4)
        );
        timelineItems.forEach((item) => {
          item.classList.toggle('is-active', item.getBoundingClientRect().top + 28 < line);
        });
      }

      if (process) {
        const rect = process.getBoundingClientRect();

        if (wideQuery.matches) {
          const progress = clamp(
            (viewport * 0.9 - rect.top) / (viewport * 0.5), 0, 1
          );
          process.style.setProperty('--progress', progress.toFixed(4));
          const last = processSteps.length - 1;

          processSteps.forEach((step, index) => {
            step.classList.toggle(
              'is-active',
              progress > 0 && progress >= index / last - 0.001
            );
          });
        } else {
          process.style.setProperty(
            '--progress',
            clamp((line - rect.top) / rect.height, 0, 1).toFixed(4)
          );
          processSteps.forEach((step) => {
            step.classList.toggle('is-active', step.getBoundingClientRect().top + 20 < line);
          });
        }
      }
    }

    const requestUpdate = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  /* ---- Scroll reveals --------------------------------------------------- */
  function initReveal() {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;

    const targets = $$('[data-reveal]');

    $$('[data-reveal-group]').forEach((group) => {
      Array.from(group.children).forEach((child, index) => {
        child.style.setProperty('--i', String(index % 3));
        targets.push(child);
      });
    });

    const finish = (el) => el.classList.remove('is-revealing');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        observer.unobserve(el);
        el.classList.add('is-revealing');
        el.classList.remove('is-pending');
        el.addEventListener('transitionend', () => finish(el), { once: true });
        window.setTimeout(() => finish(el), 1600);
        el.dispatchEvent(new CustomEvent('reveal'));
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    let armed = false;

    const arm = () => {
      if (armed) return;
      armed = true;

      const viewport = window.innerHeight;
      targets.forEach((el) => {
        if (el.hidden) return;

        if (el.getBoundingClientRect().top > viewport) {
          el.classList.add('is-pending');
          observer.observe(el);
        }
      });
    };

    window.addEventListener('scroll', arm, { once: true, passive: true });
  }

  /* ---- Hero ------------------------------------------------------------- */
  function initHero() {
    const hero = $('[data-hero]');
    const serp = $('.serp');
    const query = $('[data-query]');

    if (serp && query) {
      if (prefersReducedMotion()) {
        serp.classList.add('is-typed');
      } else {
        const text = query.textContent.trim();
        query.textContent = '';
        let index = 0;

        const typeNext = () => {
          index += 1;
          query.textContent = text.slice(0, index);

          if (index < text.length) window.setTimeout(typeNext, 26);
          else window.setTimeout(() => serp.classList.add('is-typed'), 900);
        };

        window.setTimeout(typeNext, 600);
      }
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!hero || !finePointer.matches || prefersReducedMotion()) return;

    const layers = $$('[data-parallax]', hero);
    let frame = 0;
    let pointer = null;

    const render = () => {
      frame = 0;
      if (!pointer) return;

      const rect = hero.getBoundingClientRect();
      const x = pointer.x - rect.left;
      const y = pointer.y - rect.top;

      hero.style.setProperty('--mx', `${x.toFixed(0)}px`);
      hero.style.setProperty('--my', `${y.toFixed(0)}px`);

      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;

      layers.forEach((layer) => {
        const depth = Number(layer.dataset.parallax) || 0;
        layer.style.translate =
          `${(nx * depth).toFixed(2)}px ${(ny * depth).toFixed(2)}px`;
      });
    };

    hero.addEventListener('pointermove', (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      hero.classList.add('is-pointer');
      if (!frame) frame = window.requestAnimationFrame(render);
    });

    hero.addEventListener('pointerleave', () => {
      pointer = null;
      hero.classList.remove('is-pointer');
      layers.forEach((layer) => { layer.style.translate = '0px 0px'; });
    });
  }

  /* ---- Core Web Vitals -------------------------------------------------- */
  function initVitals() {
    const card = $('[data-vitals]');
    if (!card) return;

    const supported =
      (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [];

    const thresholds = {
      lcp: [2500, 4000],
      inp: [200, 500],
      cls: [0.1, 0.25],
    };

    const formatters = {
      lcp: (value) => `${(value / 1000).toFixed(2)} s`,
      inp: (value) => `${Math.round(value)} ms`,
      cls: (value) => value.toFixed(3),
    };

    function render(name, value, note) {
      const row = $(`[data-vital="${name}"]`, card);
      if (!row) return;

      const valueEl = $('.vital__value', row);
      const ratingEl = $('.vital__rating', row);
      if (!valueEl || !ratingEl) return;

      if (value === null) {
        valueEl.textContent = note;
        ratingEl.className = 'vital__rating';
        ratingEl.textContent = '';
        return;
      }

      const [good, poor] = thresholds[name];
      const [cls, label] =
        value <= good ? ['is-good', 'Good'] :
        value <= poor ? ['is-ni', 'Needs work'] :
        ['is-poor', 'Poor'];

      valueEl.textContent = formatters[name](value);
      ratingEl.className = `vital__rating ${cls}`;
      ratingEl.textContent = label;
    }

    const unsupported = 'Not reported here';

    if (supported.includes('largest-contentful-paint')) {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) render('lcp', last.renderTime || last.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } else {
      render('lcp', null, unsupported);
    }

    if (supported.includes('layout-shift')) {
      let worstWindow = 0;
      let windowValue = 0;
      let windowEntries = [];

      render('cls', 0);

      new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.hadRecentInput) return;

          const first = windowEntries[0];
          const last = windowEntries[windowEntries.length - 1];

          if (
            windowValue &&
            entry.startTime - last.startTime < 1000 &&
            entry.startTime - first.startTime < 5000
          ) {
            windowValue += entry.value;
            windowEntries.push(entry);
          } else {
            windowValue = entry.value;
            windowEntries = [entry];
          }

          worstWindow = Math.max(worstWindow, windowValue);
        });

        render('cls', worstWindow);
      }).observe({ type: 'layout-shift', buffered: true });
    } else {
      render('cls', null, unsupported);
    }

    if (supported.includes('event') || supported.includes('first-input')) {
      let slowest = 0;

      const record = (list) => {
        list.getEntries().forEach((entry) => {
          if (
            (entry.interactionId || entry.entryType === 'first-input') &&
            entry.duration > slowest
          ) {
            slowest = entry.duration;
            render('inp', slowest);
          }
        });
      };

      if (supported.includes('event')) {
        new PerformanceObserver(record).observe({
          type: 'event',
          buffered: true,
          durationThreshold: 16,
        });
      }

      if (supported.includes('first-input')) {
        new PerformanceObserver(record).observe({
          type: 'first-input',
          buffered: true,
        });
      }
    } else {
      render('inp', null, unsupported);
    }
  }

  /* ---- Projects: filters and case study dialog -------------------------- */
  function initProjects() {
    const buttons = $$('[data-filter]');
    const cards = $$('.project[data-category]');
    const count = $('#project-count');

    buttons.forEach((button) => {
      const badge = $('.filter__count', button);
      const filter = button.dataset.filter;

      if (badge) {
        badge.textContent = String(
          filter === 'all'
            ? cards.length
            : cards.filter((card) => card.dataset.category === filter).length
        );
      }
    });

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        let shown = 0;

        buttons.forEach((other) =>
          other.setAttribute('aria-pressed', String(other === button))
        );

        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.hidden = !match;
          card.classList.remove('is-pending');
          if (match) shown += 1;
        });

        if (count) {
          count.textContent =
            `Showing ${shown} ${shown === 1 ? 'case study' : 'case studies'}.`;
        }
      });
    });

    const dialog = $('#case-dialog');
    const openButtons = $$('[data-case-open]');

    if (!dialog || typeof dialog.showModal !== 'function') {
      openButtons.forEach((button) => {
        const card = button.closest('.project');
        const study = card && card.querySelector('.case-study');
        if (!study) return;

        button.setAttribute('aria-expanded', 'false');
        button.removeAttribute('aria-haspopup');

        button.addEventListener('click', () => {
          study.hidden = !study.hidden;
          button.setAttribute('aria-expanded', String(!study.hidden));
        });
      });
      return;
    }

    const titleEl = $('#case-dialog-title', dialog);
    const tagEl = $('#case-dialog-tag', dialog);
    const bodyEl = $('#case-dialog-body', dialog);
    let opener = null;

    function openCase(card, trigger) {
      if (!card || !bodyEl || !titleEl || !tagEl) return;

      const study = card.querySelector('.case-study');
      if (!study) return;

      const projectTitle = $('.project__title', card);
      const projectTag = $('.tag', card);

      titleEl.textContent = projectTitle ? projectTitle.textContent : '';
      tagEl.textContent = projectTag ? projectTag.textContent : '';

      bodyEl.replaceChildren(
        ...Array.from(study.children, (node) => node.cloneNode(true))
      );

      opener = trigger || null;
      dialog.showModal();
      root.classList.add('dialog-open');
      bodyEl.scrollTop = 0;
    }

    openButtons.forEach((button) => {
      button.addEventListener('click', () =>
        openCase(button.closest('.project'), button)
      );
    });

    dialog.addEventListener('close', () => {
      root.classList.remove('dialog-open');
      if (opener) opener.focus();
    });

    const closeButton = $('[data-case-close]', dialog);
    if (closeButton) {
      closeButton.addEventListener('click', () => dialog.close());
    }

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash.startsWith('case-')) {
      const card = document.getElementById(hash);
      if (card && card.matches('.project')) {
        openCase(card, card.querySelector('[data-case-open]'));
      }
    }
  }

  function initKeywords() {
        var dlg = document.getElementById('kw-dialog');
        var openBtn = document.getElementById('kw-open');
        var closeBtn = document.getElementById('kw-close');
        var search = document.getElementById('kw-search');
        var status = document.getElementById('kw-status');
        var empty = document.getElementById('kw-empty');
        if (!dlg || !openBtn || typeof dlg.showModal !== 'function') {
          if (openBtn) openBtn.hidden = true;
          return;
        }
        var groups = Array.prototype.slice.call(dlg.querySelectorAll('[data-kw-group]'));
        var totalCount = dlg.querySelectorAll('.kw-list li').length;

        function apply() {
          var q = search.value.trim().toLowerCase();
          var shown = 0;
          groups.forEach(function (g) {
            var visible = 0;
            g.querySelectorAll('li').forEach(function (li) {
              var match = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
              li.hidden = !match;
              if (match) visible++;
            });
            g.hidden = visible === 0;
            g.querySelector('[data-kw-count]').textContent = visible;
            shown += visible;
          });
          empty.hidden = shown !== 0;
          status.textContent = q ? shown + ' of ' + totalCount + ' keywords' : totalCount + ' keywords';
        }

        openBtn.addEventListener('click', function () {
          dlg.showModal();
          document.documentElement.style.overflow = 'hidden';
        });
        function close() { dlg.close(); }
        closeBtn.addEventListener('click', close);
        dlg.addEventListener('click', function (ev) { if (ev.target === dlg) close(); });
        dlg.addEventListener('close', function () {
          document.documentElement.style.overflow = '';
          search.value = '';
          apply();
          openBtn.focus();
        });
        search.addEventListener('input', apply);
      }
  /* ---- Dashboard (illustrative demo data) ------------------------------- */
  function initDashboard() {
    const dash = $('[data-dashboard]');
    const chartEl = $('#perf-chart');
    if (!dash || !chartEl) return;

    const tooltip = $('#chart-tooltip');
    const summary = $('#chart-summary');
    const live = $('#chart-live');
    const chartTitle = $('[data-chart-title]', dash);
    const periodLabelEl = $('[data-period-label]', dash);
    const tableBody = $('#chart-table-body');
    const deviceList = $('#device-bars');
    const queryRows = $('#query-rows');
    const chartPanel = chartEl.closest('[data-reveal]');

    if (
      !tooltip || !summary || !live || !chartTitle ||
      !periodLabelEl || !tableBody || !deviceList || !queryRows
    ) return;

    const METRICS = {
      clicks: { label: 'Clicks', unit: 'clicks', better: 'up' },
      impressions: { label: 'Impressions', unit: 'impressions', better: 'up' },
      ctr: { label: 'CTR', unit: 'CTR', better: 'up' },
      position: { label: 'Average position', unit: 'average position', better: 'down' },
    };

    const PERIOD_LABELS = { 28: '28 days', 91: '3 months', 182: '6 months' };
    const fmtInt = new Intl.NumberFormat('en-US');
    const fmtCompact = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    const fmtDate = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
    });
    const fmtDateLong = new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    function formatValue(metric, value, compact) {
      if (metric === 'ctr') return `${(value * 100).toFixed(1)}%`;
      if (metric === 'position') return value.toFixed(1);
      if (compact && value >= 100000) return fmtCompact.format(value);
      return fmtInt.format(Math.round(value));
    }

    function seeded(seed) {
      let a = seed;
      return function next() {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const random = seeded(CONFIG.demoSeed);
    const ease = (t) => t * t * (3 - 2 * t);
    const DAYS = 364;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];

    for (let i = 0; i < DAYS; i += 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - (DAYS - i));

      const t = ease(i / (DAYS - 1));
      const weekend = date.getDay() === 0 || date.getDay() === 6;
      const impressions = Math.round(
        (2300 + 2100 * t) * (weekend ? 0.76 : 1) * (0.9 + random() * 0.2)
      );
      const ctr = (0.019 + 0.017 * t) * (0.9 + random() * 0.2);
      const clicks = Math.round(impressions * ctr);
      const position = 18.6 - 7.4 * t + (random() - 0.5) * 1.4;

      days.push({ date, impressions, clicks, position });
    }

    const state = { period: 28, metric: 'clicks', index: null };

    const sliceFor = (period) => ({
      current: days.slice(DAYS - period),
      previous: days.slice(DAYS - 2 * period, DAYS - period),
    });

    function aggregate(list) {
      const clicks = list.reduce((sum, d) => sum + d.clicks, 0);
      const impressions = list.reduce((sum, d) => sum + d.impressions, 0);
      const weightedPosition = list.reduce(
        (sum, d) => sum + d.position * d.impressions, 0
      );

      return {
        clicks,
        impressions,
        ctr: impressions ? clicks / impressions : 0,
        position: impressions ? weightedPosition / impressions : 0,
      };
    }

    const dailyValue = (day, metric) =>
      metric === 'ctr' ? day.clicks / day.impressions : day[metric];

    /* Metric tiles */
    function renderTiles() {
      const { current, previous } = sliceFor(state.period);
      const now = aggregate(current);
      const before = aggregate(previous);

      Object.keys(METRICS).forEach((metric) => {
        const valueEl = $(`[data-metric-value="${metric}"]`, dash);
        const deltaEl = $(`[data-metric-delta="${metric}"]`, dash);
        if (!valueEl || !deltaEl) return;

        valueEl.textContent = formatValue(metric, now[metric], true);

        let change;
        let text;

        if (metric === 'position') {
          change = before.position - now.position;
          text = `${Math.abs(change).toFixed(1)}`;
        } else {
          change = before[metric]
            ? (now[metric] - before[metric]) / before[metric]
            : 0;
          text = `${Math.abs(change * 100).toFixed(1)}%`;
        }

        const flat = Math.abs(change) < 0.0005;
        const improved = change > 0;
        deltaEl.className =
          `metric__delta ${flat ? 'is-flat' : improved ? 'is-good' : 'is-bad'}`;

        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = flat ? '–' : improved ? '▲' : '▼';

        const words = document.createElement('span');
        words.className = 'sr-only';
        words.textContent = flat
          ? 'no change'
          : improved
            ? (metric === 'position' ? 'improved by' : 'up')
            : (metric === 'position' ? 'worse by' : 'down');

        const value = document.createTextNode(` ${text}`);
        const suffix = document.createElement('span');
        suffix.className = 'sr-only';
        suffix.textContent = metric === 'position'
          ? ' places versus the previous period'
          : ' versus the previous period';

        deltaEl.replaceChildren(arrow, words, value, suffix);
      });

      return { now, before };
    }

    /* Chart */
    let geometry = null;

    function niceStep(range, count) {
      const raw = range / count;
      const power = Math.pow(10, Math.floor(Math.log10(raw)));
      const n = raw / power;
      const nice =
        n <= 1 ? 1 :
        n <= 2 ? 2 :
        n <= 2.5 ? 2.5 :
        n <= 5 ? 5 : 10;

      return nice * power;
    }

    function renderChart(animate) {
      const { current, previous } = sliceFor(state.period);
      const metric = state.metric;
      const values = current.map((d) => dailyValue(d, metric));
      const prevValues = previous.map((d) => dailyValue(d, metric));
      const width = chartEl.clientWidth;
      const height = chartEl.clientHeight;
      if (!width || !height || !values.length) return;

      const margin = {
        top: 12,
        right: 14,
        bottom: 28,
        left: metric === 'impressions' ? 46 : 40,
      };

      const innerW = width - margin.left - margin.right;
      const innerH = height - margin.top - margin.bottom;
      const all = values.concat(prevValues);
      const minValue = Math.min(...all);
      const maxValue = Math.max(...all);
      const inverted = metric === 'position';

      let lo;
      let hi;
      let step;

      if (inverted) {
        step = niceStep(Math.max(1, maxValue - minValue), 4);
        lo = Math.max(1, Math.floor(minValue / step) * step);
        hi = Math.ceil(maxValue / step) * step;
      } else {
        step = niceStep(maxValue, 4);
        lo = 0;
        hi = Math.ceil(maxValue / step) * step;
      }

      const ticks = [];
      for (let v = lo; v <= hi + step / 1000; v += step) {
        ticks.push(Number(v.toFixed(6)));
      }

      const n = values.length;
      const x = (i) =>
        margin.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);

      const y = (v) => {
        const ratio = (v - lo) / (hi - lo || 1);
        return inverted
          ? margin.top + ratio * innerH
          : margin.top + innerH - ratio * innerH;
      };

      const tickLabel = (v) => {
        if (metric === 'ctr') {
          return `${(v * 100).toFixed(step * 100 < 1 ? 1 : 0)}%`;
        }
        if (metric === 'position') return String(Math.round(v * 10) / 10);
        return v >= 1000 ? `${Number((v / 1000).toFixed(1))}K` : String(v);
      };

      const pathFor = (list) =>
        list.map((v, i) =>
          `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`
        ).join('');

      const labelCount = width < 480 ? 3 : 5;
      const labelIndexes = [];

      for (let k = 0; k < labelCount; k += 1) {
        labelIndexes.push(Math.round((k / (labelCount - 1)) * (n - 1)));
      }

      const baselineY = inverted ? margin.top + innerH : y(lo);

      let svg =
        `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false">`;

      ticks.forEach((tick) => {
        const ty = y(tick).toFixed(1);

        svg += `<line class="${!inverted && tick === lo ? 'c-baseline' : 'c-grid'}" x1="${margin.left}" x2="${width - margin.right}" y1="${ty}" y2="${ty}"/>`;

        svg += `<text class="c-label" x="${margin.left - 8}" y="${ty}" text-anchor="end" dominant-baseline="middle">${tickLabel(tick)}</text>`;
      });

      labelIndexes.forEach((i, k) => {
        const anchor =
          k === 0 ? 'start' :
          k === labelIndexes.length - 1 ? 'end' : 'middle';

        svg += `<text class="c-label" x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="${anchor}">${fmtDate.format(current[i].date)}</text>`;
      });

      svg += `<path class="c-prev" d="${pathFor(prevValues)}"/>`;

      if (!inverted) {
        svg += `<path class="c-area" d="${pathFor(values)}L${x(n - 1).toFixed(1)} ${baselineY.toFixed(1)}L${x(0).toFixed(1)} ${baselineY.toFixed(1)}Z"/>`;
      }

      svg += `<path class="c-line" d="${pathFor(values)}"/>`;
      svg += `<circle class="c-dot c-end" r="4.5" cx="${x(n - 1).toFixed(1)}" cy="${y(values[n - 1]).toFixed(1)}"/>`;
      svg += `<g class="c-hover" visibility="hidden"><line class="c-cross" y1="${margin.top}" y2="${margin.top + innerH}"/>`;
      svg += '<circle class="c-dot c-dot--prev" r="4"/><circle class="c-dot c-dot--cur" r="4.5"/></g>';
      svg += '</svg>';

      const existing = chartEl.querySelector('svg');
      const wrapper = document.createElement('div');
      wrapper.innerHTML = svg;

      if (existing) existing.replaceWith(wrapper.firstChild);
      else chartEl.insertBefore(wrapper.firstChild, tooltip);

      geometry = {
        x, y, n, values, prevValues, current, previous,
        metric, width, margin, innerW,
      };

      if (animate && !prefersReducedMotion()) {
        drawLine(animate === 'reveal' ? '1.4s' : '0.7s');
      }

      if (state.index !== null) showPoint(Math.min(state.index, n - 1));
    }

    function drawLine(duration) {
      const line = chartEl.querySelector('.c-line');
      if (!line || typeof line.getTotalLength !== 'function') return;

      const length = Math.ceil(line.getTotalLength());
      line.style.setProperty('--len', String(length));
      line.style.setProperty('--draw-dur', duration);
      line.classList.remove('is-drawing');
      void line.getBoundingClientRect();
      line.classList.add('is-drawing');

      line.addEventListener(
        'animationend',
        () => line.classList.remove('is-drawing'),
        { once: true }
      );
    }

    function showPoint(index) {
      if (!geometry) return;

      const { x, y, values, prevValues, current, previous, metric, width } = geometry;
      state.index = index;

      const group = chartEl.querySelector('.c-hover');
      if (!group) return;

      const cx = x(index);
      group.setAttribute('visibility', 'visible');

      const cross = group.querySelector('.c-cross');
      cross.setAttribute('x1', cx.toFixed(1));
      cross.setAttribute('x2', cx.toFixed(1));

      const dotCur = group.querySelector('.c-dot--cur');
      dotCur.setAttribute('cx', cx.toFixed(1));
      dotCur.setAttribute('cy', y(values[index]).toFixed(1));

      const dotPrev = group.querySelector('.c-dot--prev');
      dotPrev.setAttribute('cx', cx.toFixed(1));
      dotPrev.setAttribute('cy', y(prevValues[index]).toFixed(1));

      const date = document.createElement('p');
      date.className = 'tip__date';
      date.textContent = fmtDateLong.format(current[index].date);

      const row = (valueText, labelText, isPrev) => {
        const p = document.createElement('p');
        p.className = 'tip__row';

        const key = document.createElement('span');
        key.className = isPrev ? 'tip__key tip__key--prev' : 'tip__key';

        const strong = document.createElement('strong');
        strong.textContent = valueText;

        const label = document.createElement('span');
        label.textContent = labelText;

        p.append(key, strong, label);
        return p;
      };

      tooltip.replaceChildren(
        date,
        row(formatValue(metric, values[index]), 'this period', false),
        row(
          formatValue(metric, prevValues[index]),
          `on ${fmtDate.format(previous[index].date)}`,
          true
        )
      );

      tooltip.hidden = false;

      const tipWidth = tooltip.offsetWidth;
      const left = cx + 14 + tipWidth > width
        ? cx - tipWidth - 14
        : cx + 14;

      tooltip.style.transform = `translate(${Math.max(0, left).toFixed(0)}px, 8px)`;
    }

    function hidePoint() {
      state.index = null;
      const group = chartEl.querySelector('.c-hover');
      if (group) group.setAttribute('visibility', 'hidden');
      tooltip.hidden = true;
    }

    function indexFromPointer(event) {
      if (!geometry) return 0;

      const rect = chartEl.getBoundingClientRect();
      const ratio =
        (event.clientX - rect.left - geometry.margin.left) / geometry.innerW;

      return clamp(Math.round(ratio * (geometry.n - 1)), 0, geometry.n - 1);
    }

    chartEl.addEventListener('pointermove', (event) =>
      showPoint(indexFromPointer(event))
    );
    chartEl.addEventListener('pointerdown', (event) =>
      showPoint(indexFromPointer(event))
    );
    chartEl.addEventListener('pointerleave', () => {
      if (document.activeElement !== chartEl) hidePoint();
    });
    chartEl.addEventListener('focus', () =>
      showPoint(state.index === null && geometry ? geometry.n - 1 : state.index || 0)
    );
    chartEl.addEventListener('blur', hidePoint);

    chartEl.addEventListener('keydown', (event) => {
      if (!geometry) return;

      const keys = {
        ArrowLeft: -1,
        ArrowRight: 1,
        Home: -Infinity,
        End: Infinity,
      };

      if (!(event.key in keys)) return;
      event.preventDefault();

      const start = state.index === null ? geometry.n - 1 : state.index;
      const next = clamp(start + keys[event.key], 0, geometry.n - 1);

      showPoint(next);

      const { metric, values, prevValues, current } = geometry;
      live.textContent =
        `${fmtDate.format(current[next].date)}: ${formatValue(metric, values[next])} ${METRICS[metric].unit}, previous period ${formatValue(metric, prevValues[next])}.`;
    });

    /* Data table */
    function renderTable() {
      const { current, previous } = sliceFor(state.period);
      const metric = state.metric;
      const rows = [];

      for (let start = 0; start < current.length; start += 7) {
        const week = current.slice(start, start + 7);
        const weekBefore = previous.slice(start, start + 7);
        const now = aggregate(week);
        const before = aggregate(weekBefore);
        const tr = document.createElement('tr');

        [
          fmtDate.format(week[0].date),
          formatValue(metric, now[metric]),
          formatValue(metric, before[metric]),
        ].forEach((text, i) => {
          const cell = document.createElement(i === 0 ? 'th' : 'td');
          if (i === 0) cell.scope = 'row';
          cell.textContent = text;
          tr.append(cell);
        });

        rows.push(tr);
      }

      tableBody.replaceChildren(...rows);
    }

    /* Device split */
    const DEVICE_SHARES = {
      28: [['Mobile', 0.646], ['Desktop', 0.321], ['Tablet', 0.033]],
      91: [['Mobile', 0.633], ['Desktop', 0.331], ['Tablet', 0.036]],
      182: [['Mobile', 0.619], ['Desktop', 0.342], ['Tablet', 0.039]],
    };

    function renderDevices(totalClicks) {
      const items = DEVICE_SHARES[state.period].map(([name, share]) => {
        const li = document.createElement('li');
        li.className = 'bar';

        const label = document.createElement('span');
        label.className = 'bar__name';
        label.textContent = name;

        const track = document.createElement('span');
        track.className = 'bar__track';

        const fill = document.createElement('span');
        fill.className = 'bar__fill';
        fill.style.setProperty('--w', `${(share * 100).toFixed(1)}%`);
        track.append(fill);

        const value = document.createElement('span');
        value.className = 'bar__value';
        value.textContent = `${(share * 100).toFixed(1)}%`;

        const sub = document.createElement('span');
        sub.className = 'bar__sub';
        sub.textContent = `${fmtInt.format(Math.round(totalClicks * share))} clicks`;

        li.append(label, track, value, sub);
        return li;
      });

      deviceList.replaceChildren(...items);
    }

    /* Visa-topic query examples: illustrative demo data, not GSC results. */
    const QUERIES = [
      ['Dubai visitor visa cost', 0.19, 4.2],
      ['Dubai visa status check by passport number', 0.13, 1.1],
      ['Dubai visa from Singapore', 0.1, 2.6],
      ['Dubai transit visa 48 hours price', 0.08, 3.4],
      ['Freelance visa Dubai', 0.06, 6.8],
      ['UAE visa for Nepalese', 0.05, 8.9],
    ];

    const expectedCtr = (position) =>
      clamp(0.3 / Math.pow(position, 0.95), 0.01, 0.45);

    function renderQueries(totalClicks) {
      const drift = (state.period - 28) / 154;

      const rows = QUERIES.map(([query, share, position]) => {
        const pos = position * (1 + drift * 0.12);
        const clicks = Math.round(totalClicks * share);
        const ctr = expectedCtr(pos);
        const impressions = Math.round(clicks / ctr);
        const tr = document.createElement('tr');

        [
          query,
          fmtInt.format(clicks),
          fmtInt.format(impressions),
          `${(ctr * 100).toFixed(1)}%`,
          pos.toFixed(1),
        ].forEach((text) => {
          const td = document.createElement('td');
          td.textContent = text;
          tr.append(td);
        });

        return tr;
      });

      queryRows.replaceChildren(...rows);
    }

    function renderSummary(now, before) {
      const metric = state.metric;
      const periodText = PERIOD_LABELS[state.period];
      let comparison;

      if (metric === 'position') {
        const diff = before.position - now.position;
        comparison =
          `${diff >= 0 ? 'an improvement' : 'a drop'} of ${Math.abs(diff).toFixed(1)} places`;
      } else {
        const change = before[metric]
          ? (now[metric] - before[metric]) / before[metric]
          : 0;
        comparison =
          `${change >= 0 ? 'up' : 'down'} ${Math.abs(change * 100).toFixed(1)}%`;
      }

      summary.textContent =
        `${METRICS[metric].label}, last ${periodText}: ${formatValue(metric, now[metric])}, ${comparison} compared with the previous ${periodText}. Illustrative demo data.`;
    }

    function renderAll(animate) {
      const { now, before } = renderTiles();
      chartTitle.textContent = METRICS[state.metric].label;
      periodLabelEl.textContent = PERIOD_LABELS[state.period];

      renderChart(animate);
      renderTable();
      renderDevices(now.clicks);
      renderQueries(now.clicks);
      renderSummary(now, before);
    }

    dash.addEventListener('change', (event) => {
      const input = event.target;

      if (input.name === 'period') state.period = Number(input.value);
      else if (input.name === 'metric') state.metric = input.value;
      else return;

      if (!PERIOD_LABELS[state.period] || !METRICS[state.metric]) return;

      hidePoint();
      renderAll('change');
    });

    let resizeFrame = 0;

    if ('ResizeObserver' in window) {
      let lastWidth = chartEl.clientWidth;

      new ResizeObserver(() => {
        if (chartEl.clientWidth === lastWidth) return;

        lastWidth = chartEl.clientWidth;
        window.cancelAnimationFrame(resizeFrame);
        resizeFrame = window.requestAnimationFrame(() => renderChart(false));
      }).observe(chartEl);
    }

    if (chartPanel) {
      chartPanel.addEventListener('reveal', () => drawLine('1.4s'));
    }

    renderAll(false);
  }

  /* ---- Contact form ----------------------------------------------------- */
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    const status = $('#cf-status');
    const submit = $('[data-submit]', form);
    const recipient = (form.dataset.recipient || '').trim();

    if (!status || !submit) return;

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const FIELDS = ['name', 'email', 'company', 'message'];
    const rules = {
      name: (v) =>
        !v ? 'Enter your full name.' :
        v.length < 2 ? 'Enter at least 2 characters for your name.' : '',

      email: (v) =>
        !v ? 'Enter your email address.' :
        EMAIL_PATTERN.test(v) ? '' :
        'Enter an email address in the format name@company.com.',

      company: (v) =>
        v.length > 120 ? 'Shorten the company name to 120 characters or fewer.' : '',

      message: (v) => {
        if (!v) return 'Enter a message.';
        if (v.length < 20) {
          return `Add a little more detail: at least 20 characters (currently ${v.length}).`;
        }
        if (v.length > 3000) return 'Shorten the message to 3,000 characters or fewer.';
        return '';
      },
    };

    const touched = new Set();

    function validate(name) {
      const input = form.elements[name];
      const error = $(`#cf-${name}-error`, form);
      if (!input || !error) return false;

      const message = rules[name](input.value.trim());

      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');

      error.textContent = message;
      return !message;
    }

    function setStatus(text, tone) {
      status.textContent = text;
      status.className = `form__status${tone ? ` is-${tone}` : ''}`;
    }

    function setBusy(busy) {
      submit.setAttribute('aria-busy', String(busy));
      submit.disabled = busy;
    }

    FIELDS.forEach((name) => {
      const input = form.elements[name];
      if (!input) return;

      input.addEventListener('blur', () => {
        if (input.value.trim() || touched.has(name)) {
          touched.add(name);
          validate(name);
        }
      });

      input.addEventListener('input', () => {
        if (touched.has(name)) validate(name);
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (submit.getAttribute('aria-busy') === 'true') return;

      FIELDS.forEach((name) => touched.add(name));
      const invalid = FIELDS.filter((name) => !validate(name));

      if (invalid.length) {
        setStatus(
          `Fix ${invalid.length === 1 ? 'the highlighted field' : `the ${invalid.length} highlighted fields`} and send again.`,
          'error'
        );
        form.elements[invalid[0]].focus();
        return;
      }

      if (form.elements.website && form.elements.website.value) {
        form.reset();
        return;
      }

      const data = {};
      FIELDS.forEach((name) => {
        data[name] = form.elements[name].value.trim();
      });

      if (CONFIG.formEndpoint) {
        setBusy(true);
        setStatus('Sending your message…', 'info');

        try {
          const response = await fetch(CONFIG.formEndpoint, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new FormData(form),
          });

          if (!response.ok) {
            throw new Error(`Form service responded with ${response.status}`);
          }

          form.reset();
          touched.clear();
          setStatus('Message sent. I will reply by email.', 'success');
        } catch (err) {
          console.error('[portfolio] Contact form submission failed', err);
          setStatus(
            `Your message was not sent. Try again, or email ${recipient} directly.`,
            'error'
          );
        } finally {
          setBusy(false);
        }

        return;
      }

      if (!EMAIL_PATTERN.test(recipient)) {
        setStatus(
          'This form has no recipient yet. Add your email address to data-recipient on the form in index.html.',
          'error'
        );
        return;
      }

      const subject =
        `Portfolio enquiry from ${data.name}${data.company ? ` (${data.company})` : ''}`;

      const body =
        `${data.message}\n\n${data.name}\n${data.email}${data.company ? `\n${data.company}` : ''}`;

      window.location.href =
        `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      setStatus(
        `Your email app should open with this message ready. It is not sent until you press Send there. If nothing opened, email ${recipient} directly.`,
        'info'
      );
    });
  }

  /* ---- Copy email address ----------------------------------------------- */
  function initCopy() {
    const status = $('#copy-status');
    let timer = 0;

    $$('[data-copy]').forEach((button) => {
      button.addEventListener('click', async () => {
        const text = button.dataset.copy;

        try {
          await navigator.clipboard.writeText(text);
          if (status) status.textContent = 'Email address copied.';
        } catch (err) {
          const target = button.parentElement.querySelector('[data-email]');

          if (target) {
            const range = document.createRange();
            range.selectNodeContents(target);

            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
          }

          if (status) {
            status.textContent = 'Address selected. Press Ctrl+C or ⌘C to copy it.';
          }
        }

        window.clearTimeout(timer);

        timer = window.setTimeout(() => {
          if (status) status.textContent = '';
        }, 4000);
      });
    });
  }

  /* ---- Small things ----------------------------------------------------- */
  function initYear() {
    $$('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function reportPlaceholders() {
    const host = window.location.hostname;
    const local =
      window.location.protocol === 'file:' ||
      host === 'localhost' ||
      host === '127.0.0.1';

    if (!local) return;

    const found = new Set(
      document.body.textContent.match(/\[[A-Z][A-Z0-9 ,.'/&()-]{2,}\]/g) || []
    );

    const head = document.head.innerHTML;
    if (head.includes('example.com')) found.add('example.com URLs in <head>');

    if (found.size) {
      console.info(
        `[portfolio] ${found.size} placeholder types left to replace before publishing:`,
        Array.from(found)
      );
    }
  }

  /* ---- Initialize all features ----------------------------------------- */
  start('theme', initTheme);
  start('navigation', initNav);
  start('scroll UI', initScrollUI);
  start('reveals', initReveal);
  start('hero', initHero);
  start('core web vitals', initVitals);
  start('projects', initProjects);
  start('keywords', initKeywords);
  start('dashboard', initDashboard);
  start('contact form', initContactForm);
  start('copy email', initCopy);
  start('year', initYear);
  start('placeholder report', reportPlaceholders);

})();
