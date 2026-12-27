(function () {
  'use strict';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------ videos
     Nothing is fetched until it is needed: posters load one screen ahead, a clip gets its source only
     when it is on screen, gallery tiles download a few at a time, and clips far from the viewport give
     their buffers back. */
  var state = new Map(), frame = 0;
  var net = navigator.connection;
  function slow() {
    return !!net && (net.saveData || /(^|-)2g|3g/.test(net.effectiveType || '') || (net.downlink > 0 && net.downlink < 1));
  }
  function limit() { return slow() ? 1 : window.matchMedia('(max-width: 760px)').matches ? 2 : 4; }

  function release(v, s) {
    if (!v.paused) { s.auto = true; v.pause(); }
    if (v.getAttribute('src')) { v.removeAttribute('src'); v.load(); s.ready = false; }
  }
  function update() {
    frame = 0;
    var loading = 0, queue = [];
    state.forEach(function (s, v) { if (s.tile && v.getAttribute('src') && !s.ready) loading++; });
    state.forEach(function (s, v) {
      var want = s.visible && !document.hidden && !s.stopped && v.isConnected;
      if (!want) {
        if (!v.paused) { s.auto = true; v.pause(); }
        if (s.tile && !s.near) release(v, s);
        return;
      }
      if (!v.getAttribute('src')) {
        if (s.tile) { queue.push([s.ratio, v, s]); return; }
        v.src = v.dataset.src;
      }
      play(v, s);
    });
    queue.sort(function (a, b) { return b[0] - a[0]; });
    queue.slice(0, Math.max(0, limit() - loading)).forEach(function (q) { q[1].src = q[1].dataset.src; play(q[1], q[2]); });
  }
  function play(v, s) {
    if (!v.paused || s.pending) return;
    s.pending = true;
    var p = v.play();
    if (!p || !p.then) { s.pending = false; return; }
    p.catch(function (e) { if (e.name === 'NotAllowedError') { v.controls = true; s.stopped = true; } })
      .then(function () { s.pending = false; if (!s.visible) queueUpdate(); });
  }
  function queueUpdate() { if (!frame) frame = setTimeout(update, 60); }

  var seen = hasIO && new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var s = state.get(e.target);
      if (!s) return;
      s.ratio = e.intersectionRatio;
      s.visible = e.isIntersecting && e.intersectionRatio >= 0.2;
    });
    queueUpdate();
  }, { threshold: [0, 0.2, 0.6, 1] });
  var near = hasIO && new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target, s = state.get(v);
      if (e.isIntersecting && v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; }
      if (s) s.near = e.isIntersecting;
    });
    queueUpdate();
  }, { rootMargin: '100% 0px' });

  function watch(v, tile) {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    if (calm || !hasIO) {            /* no autoplay: the poster shows, the clip plays on request */
      v.controls = !tile;
      if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; }
      if (!tile) v.src = v.dataset.src;
      return;
    }
    var s = { tile: !!tile, visible: false, near: false, ratio: 0, ready: false, pending: false, auto: false, stopped: false };
    state.set(v, s);
    v.addEventListener('canplaythrough', function () { s.ready = true; queueUpdate(); });
    v.addEventListener('error', function () { s.ready = true; queueUpdate(); });
    v.addEventListener('pause', function () { if (s.auto) s.auto = false; else if (v.controls) s.stopped = true; });
    v.addEventListener('play', function () { s.stopped = false; });
    seen.observe(v); near.observe(v);
  }
  function unwatch(v) {
    var s = state.get(v);
    if (!s) return;
    seen.unobserve(v); near.unobserve(v); state.delete(v);
    v.removeAttribute('src'); v.load();
  }
  function swap(v, src, poster) {    /* change what a watched player shows */
    v.dataset.src = src; v.poster = poster; delete v.dataset.poster;
    var s = state.get(v);
    if (!s) { v.src = src; return; }
    s.ready = false; s.stopped = false;
    if (s.visible) v.src = src; else v.removeAttribute('src');
    queueUpdate();
  }
  document.addEventListener('visibilitychange', queueUpdate);
  if (net && net.addEventListener) net.addEventListener('change', queueUpdate);
  [].forEach.call(document.querySelectorAll('video[data-src]'), function (v) { watch(v, v.hasAttribute('data-tile')); });

  /* ------------------------------------------------------------------ blocks fade in once */
  if (!calm && hasIO) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { threshold: 0.06 });
    [].forEach.call(document.querySelectorAll('main h2, main h3, main .prose, main figure, .table-wrap, .explorer, .rollouts, .pair'), function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('reveal'); rio.observe(el); }
    });
  }

  /* ------------------------------------------------------------------ headline numbers count up once */
  if (!calm && hasIO) {
    var once = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        once.unobserve(e.target);
        var el = e.target, text = el.textContent, m = text.match(/^([\d.]+)(.*)$/);
        if (!m) return;
        var end = parseFloat(m[1]), places = (m[1].split('.')[1] || '').length, t0 = performance.now();
        (function step() {
          var k = Math.min(1, (performance.now() - t0) / 900), ease = 1 - Math.pow(1 - k, 3);
          el.textContent = k < 1 ? (end * ease).toFixed(places) + m[2] : text;
          if (k < 1) requestAnimationFrame(step);
        })();
      });
    }, { threshold: 0.6 });
    [].forEach.call(document.querySelectorAll('.count'), function (el) { once.observe(el); });
  }

  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function press(list, on) { [].forEach.call(list, function (x) { x.setAttribute('aria-pressed', x === on ? 'true' : 'false'); }); }

  /* ------------------------------------------------------------------ results for each task */
  var box = $('ex-tasks');
  if (box) {
    var tasks = JSON.parse($('task-data').textContent), video = $('ex-video'), rows = $('ex-rows');
    var methods = [['wam', '4D WAM'], ['rua', 'E5prit-RUA'], ['rsi', 'E5prit-RSI']], buttons = [];
    var show = function (task, b) {
      press(buttons, b);
      $('ex-dim').textContent = task.dim;
      $('ex-name').textContent = task.name;
      video.setAttribute('aria-label', task.name);
      swap(video, 'assets/rollouts/t_' + task.clip + '.mp4', 'assets/rollouts/t_' + task.clip + '.jpg');
      rows.textContent = '';
      methods.forEach(function (m) {
        var v = task[m[0]], tr = make('tr', 'm-' + m[0]);
        tr.appendChild(make('th', '', m[1])).scope = 'row';
        var bar = tr.appendChild(make('td', 'bar')), fill = bar.appendChild(make('i'));
        fill.style.width = Math.max(0, Math.min(100, parseFloat(v[0]))) + '%';
        tr.appendChild(make('td', 'n', v[0]));
        tr.appendChild(make('td', 'n', v[1]));
        tr.appendChild(make('td', 'n', v[2] === undefined ? '–' : v[2]));
        rows.appendChild(tr);
      });
    };
    var group = null, list = null, first = null;
    tasks.forEach(function (task) {
      if (task.dim !== group) {
        group = task.dim;
        box.appendChild(make('p', '', group));
        list = box.appendChild(make('div', 'chips'));
      }
      var b = list.appendChild(make('button', '', task.name));
      b.type = 'button';
      b.addEventListener('click', function () { show(task, b); });
      buttons.push(b);
      if (task.id === 'hang_mugs' || !first) first = [task, b];
    });
    show(first[0], first[1]);
  }

  /* ------------------------------------------------------------------ rollout gallery: filtered, paged, one player */
  var wall = $('wall');
  if (wall) {
    var clips = JSON.parse($('rollout-data').textContent), ro = $('ro-video'), more = $('wall-more');
    var filters = $('wall-filters').children, filter = 'all', PAGE = 12, shown = PAGE, current = null;
    var pick = function (c) { return filter === 'all' ? c.ok : filter === 'fail' ? !c.ok : c.ok && c.dim === filter; };
    var label = function (c) { return c.method + ' · ' + (c.ok ? 'success' : 'score ' + c.score) + ' · ' + c.layout; };
    var open = function (c, scroll) {
      current = c;
      press(wall.children, wall.querySelector('[data-id="' + c.id + '"]'));
      $('ro-name').textContent = c.name + '.';
      $('ro-meta').textContent = c.method + (c.ok ? ', success, ' : ', not fully successful (final score ' + c.score + ' of 100), ') + c.layout + ' layout.';
      ro.setAttribute('aria-label', c.name);
      swap(ro, 'assets/rollouts/' + c.id + '.mp4', 'assets/rollouts/' + c.id + '.jpg');
      if (scroll) {
        var r = ro.getBoundingClientRect();
        if (r.top < 56 || r.bottom > window.innerHeight) ro.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      }
    };
    var draw = function () {
      [].forEach.call(wall.querySelectorAll('video'), unwatch);
      wall.textContent = '';
      var list = clips.filter(pick);
      list.slice(0, shown).forEach(function (c) {
        var b = make('button', 'tile' + (c.ok ? '' : ' fail'));
        b.type = 'button'; b.dataset.id = c.id;
        b.setAttribute('aria-pressed', current && current.id === c.id ? 'true' : 'false');
        var v = b.appendChild(make('video'));
        v.dataset.src = 'assets/rollouts/t_' + c.id + '.mp4';
        v.dataset.poster = 'assets/rollouts/t_' + c.id + '.jpg';
        v.setAttribute('aria-label', c.name);
        b.appendChild(make('span', '', c.name)).appendChild(make('small', '', label(c)));
        b.addEventListener('click', function () { open(c, true); });
        wall.appendChild(b);
        watch(v, true);
      });
      more.hidden = list.length <= shown;
      more.textContent = 'Show more (' + Math.max(0, list.length - shown) + ' left)';
    };
    [].forEach.call(filters, function (b) {
      b.addEventListener('click', function () { filter = b.dataset.f; shown = PAGE; press(filters, b); draw(); });
    });
    more.addEventListener('click', function () { shown += PAGE; draw(); });
    draw();
    open(clips.filter(pick)[0], false);
  }

  /* ------------------------------------------------------------------ BibTeX */
  var copy = $('copy');
  if (copy) copy.addEventListener('click', function () {
    navigator.clipboard.writeText($('bibtex').textContent).then(function () {
      copy.textContent = 'Copied';
      setTimeout(function () { copy.textContent = 'Copy'; }, 1600);
    });
  });
})();
