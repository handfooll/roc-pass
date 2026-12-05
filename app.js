(function () {
  'use strict';
  document.documentElement.classList.add('js'); // set here, not inline: if this file never loads, nothing stays hidden
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (/MicroMessenger/i.test(navigator.userAgent)) document.documentElement.classList.add('wx');
  var touch = matchMedia('(pointer: coarse)').matches;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = $('#bar'), hero = $('.hero'), sticky = $('#sticky'), contact = $('#contact');
  var book = $('.book'), stamps = $$('.doc-stamps .stamp'), pages = $$('.pages');
  /* the passport scene runs on wide screens with a mouse, outside WeChat, with motion allowed */
  var scene = !still && !/MicroMessenger/i.test(navigator.userAgent) && matchMedia('(min-width: 60em) and (pointer: fine)').matches;
  if (scene) document.documentElement.classList.add('scene');
  else setTimeout(function () { book.classList.add('open'); }, 400);
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var ease = function (k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  function sceneTick(vh) {
    if (!scene) return;
    var top = hero.getBoundingClientRect(), p = clamp(-top.top / Math.max(1, top.height - vh));
    book.parentNode.style.setProperty('--o', ease(clamp((p - 0.04) / 0.36)).toFixed(4));
    stamps.forEach(function (s, i) {
      var on = p > 0.48 + i * 0.12;
      if (on && !s.classList.contains('on')) { s.classList.add('on'); book.classList.toggle('thud', false); void book.offsetWidth; book.classList.add('thud'); }
      else if (!on && p < 0.4 + i * 0.12) s.classList.toggle('on', false);
    });
  }
  function routeTick(vh) {
    pages.forEach(function (ol) {
      if (ol.offsetParent === null) return;
      var box = ol.getBoundingClientRect();
      ol.style.setProperty('--lp', (still ? 1 : clamp((vh * 0.75 - box.top) / (box.height + vh * 0.25))).toFixed(3));
    });
  }

  /* reveals and stamp presses: once, on enter; everything stays visible without script or observer */
  var reveal = function (el) { el.classList.add('in'); };
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      reveal(e.target); io.unobserve(e.target);
      if (e.target.classList.contains('stat')) count(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;
  $$('.rv').forEach(function (el) { if (io) io.observe(el); else { reveal(el); count(el); } });

  /* CountUp port: 0 → n with the same ease-out as the primitive (approximated as cubic out) */
  function count(stat) {
    var b = $('[data-count]', stat);
    if (!b || b.getAttribute('data-done')) return;
    b.setAttribute('data-done', '1');
    var to = +b.getAttribute('data-count');
    if (still || !window.requestAnimationFrame) { b.textContent = to; return; }
    var t0 = null, dur = 1600;
    b.textContent = '0';
    requestAnimationFrame(function step(t) {
      t0 = t0 || t;
      var k = Math.min(1, (t - t0) / dur);
      b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    });
  }

  /* header turns solid after the hero; the mobile CTA shows between hero and form */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var vh = innerHeight, hb = hero.getBoundingClientRect().bottom;
      bar.classList.toggle('solid', scrollY > 8);
      var ct = contact.getBoundingClientRect().top;
      sticky.classList.toggle('show', hb < vh * 0.4 && ct > vh * 0.75);
      sceneTick(vh); routeTick(vh);
    });
  }
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  addEventListener('resize', onScroll);

  /* mobile menu: opens under the bar, closes on a pick */
  var menuBtn = $('#menu-btn');
  function menu(open) { bar.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); }
  menuBtn.addEventListener('click', function () { menu(!bar.classList.contains('open')); });
  $$('.nav a, .nav button').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });

  /* university filters (logic from the client draft) */
  var list = $('#unis'), more = $('#uni-more'), empty = $('#uni-empty'), result = $('#uni-count');
  var state = { city: 'all', profile: 'all' };
  function applyFilter() {
    var filtered = state.city !== 'all' || state.profile !== 'all';
    var shown = 0;
    $$('.uni', list).forEach(function (li) {
      var ok = (state.city === 'all' || li.getAttribute('data-city').split(' ').indexOf(state.city) >= 0) &&
               (state.profile === 'all' || li.getAttribute('data-profile') === state.profile);
      li.classList.toggle('off', !ok);
      if (ok) shown++;
    });
    if (filtered) list.classList.add('all');
    else list.classList.toggle('all', more.getAttribute('aria-expanded') === 'true');
    more.parentNode.hidden = filtered;
    var visible = list.classList.contains('all') ? shown : $$('.uni[data-top]:not(.off)', list).length;
    // "9 / 39 вузов" while folded, "2 вуза" when everything that matches is on screen (Russian plural forms)
    var forms = result.getAttribute('data-unis').split('|'), n = shown % 100, n1 = n % 10;
    var word = forms[n > 10 && n < 20 ? 2 : n1 === 1 ? 0 : n1 > 1 && n1 < 5 ? 1 : 2] || forms[0];
    result.textContent = result.getAttribute('data-shown') + ': ' + (visible < shown ? visible + ' / ' + shown : visible) + ' ' + word;
    if (!vt) { list.classList.remove('swap'); void list.offsetWidth; list.classList.add('swap'); }
    empty.hidden = shown > 0;
  }
  /* view transitions where supported: cards that stay glide to their new place, the rest fade */
  var vt = !still && typeof document.startViewTransition === 'function';
  if (vt) {
    $$('.uni', list).forEach(function (li, i) { li.style.viewTransitionName = 'uni-' + i; });
    // named cards paint above the page during a transition: name the fixed bars so they stay on top
    bar.style.viewTransitionName = 'bar'; sticky.style.viewTransitionName = 'cta';
  }
  function filterTo(fn) {
    if (!vt) return fn();
    document.startViewTransition(fn).ready.catch(function () {}); // a quick second tap skips the first animation; its update still runs
  }
  ['city', 'profile'].forEach(function (group) {
    $$('.chip[data-' + group + ']').forEach(function (b) {
      b.addEventListener('click', function () {
        filterTo(function () {
          state[group] = b.getAttribute('data-' + group);
          $$('.chip[data-' + group + ']').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          applyFilter();
        });
      });
    });
  });
  more.addEventListener('click', function () {
    filterTo(function () {
      var open = more.getAttribute('aria-expanded') !== 'true'; // read here: a quick second tap must see the first one
      more.setAttribute('aria-expanded', String(open));
      more.textContent = more.getAttribute(open ? 'data-less' : 'data-more');
      applyFilter();
      if (!open) $('#universities').scrollIntoView();
    });
  });
  applyFilter();

  /* tabs; without script both step lists simply show */
  var tabs = $$('[role=tab]');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
      if (on) $$('.rv', panel).forEach(reveal);
    });
    if (focus) tab.focus();
    onScroll();
  }
  if (tabs.length) {
    $('.tabs').hidden = false;
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectTab(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, j = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if (j < 0) return;
        e.preventDefault();
        selectTab(tabs[j], true);
      });
    });
    selectTab(tabs[0]);
  }

  /* lead forms (this experiment has no server: submit shows the preview note) */
  function bind(box) {
    var form = $('form', box), status = $('.status', form);
    function check() {
      var first = null;
      $$('.fld', form).forEach(function (f) {
        var i = $('input[required]', f);
        if (!i) return;
        var bad = i.type === 'checkbox' ? !i.checked : !i.value.trim();
        f.classList.toggle('bad', bad);
        $('.err', f).textContent = bad ? form.getAttribute(i.type === 'checkbox' ? 'data-err-consent' : 'data-err-required') : '';
        if (bad) { i.setAttribute('aria-invalid', 'true'); first = first || i; } else i.removeAttribute('aria-invalid');
      });
      if (first) first.focus();
      return !first;
    }
    $$('input,select', form).forEach(function (i) {
      i.addEventListener('input', function () {
        var f = i.closest('.fld'); if (f) { f.classList.remove('bad'); var e = $('.err', f); if (e) e.textContent = ''; }
        i.removeAttribute('aria-invalid');
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.hidden = true;
      if (!check()) return;
      status.textContent = form.getAttribute('data-preview'); status.hidden = false;
    });
    return {
      reset: function (dir, label) {
        form.reset(); form.hidden = false; $('.ok', box).hidden = true; status.hidden = true;
        $$('.fld', form).forEach(function (f) { f.classList.remove('bad'); var e = $('.err', f); if (e) e.textContent = ''; });
        var sel = form.direction, picked = $('.picked', box);
        picked.textContent = dir ? (/^[^:：]{1,5}[:：]/.test(dir) ? dir : form.getAttribute('data-picked') + dir) : '';
        sel.closest('.fld').hidden = !!dir;
        var lab = $('label[data-default]', form);
        lab.textContent = (label || lab.getAttribute('data-default')) + ' *';
        form.contact.setAttribute('autocomplete', label ? 'email' : 'tel');
        if (dir) {
          var has = $$('option', sel).some(function (o) { return o.value === dir || o.text === dir; });
          if (!has) { var o = document.createElement('option'); o.text = dir; o.setAttribute('data-added', ''); sel.add(o); }
          sel.value = dir;
        }
      }
    };
  }
  bind($('#formbox'));

  /* modal: a copy of the page form with its own ids */
  var modal = $('#modal'), body = $('.modal-body', modal);
  var copy = $('#formbox').cloneNode(true);
  copy.removeAttribute('id'); copy.classList.remove('rv'); copy.classList.add('in');
  $$('[id]', copy).forEach(function (el) { el.id = 'm-' + el.id; });
  $$('[for]', copy).forEach(function (el) { el.htmlFor = 'm-' + el.htmlFor; });
  $$('[aria-describedby]', copy).forEach(function (el) { el.setAttribute('aria-describedby', 'm-' + el.getAttribute('aria-describedby')); });
  body.appendChild(copy);
  var mform = bind(copy), opener = null;
  function close() { if (modal.open) modal.close(); }
  modal.addEventListener('close', function () {
    document.body.classList.remove('locked');
    $$('option[data-added]', copy).forEach(function (o) { o.remove(); });
    if (opener) opener.focus();
  });
  $('#modal-x').addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      opener = b;
      mform.reset(b.getAttribute('data-open'), b.getAttribute('data-label'));
      if (typeof modal.showModal === 'function') {
        modal.showModal();
        document.body.classList.add('locked');
        if (!touch) $('input[name=name]', copy).focus();
      } else {
        location.hash = '#contact';
      }
    });
  });
  onScroll();
})();
