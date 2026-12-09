(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  /* pages: the address hash picks the page */
  var pages = ['home', 'programmes', 'about', 'apply', 'contact'];
  var navLinks = document.getElementById('nav-links');
  var menuBtn = document.querySelector('.menu-btn');
  function route() {
    var name = (location.hash || '').replace('#', '');
    if (pages.indexOf(name) < 0) name = 'home';
    document.querySelectorAll('.view').forEach(function (v) {
      v.classList.toggle('active', v.getAttribute('data-view') === name);
    });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  /* header state */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu */
  menuBtn.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  /* count-up numbers */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion || isNaN(target)) { el.textContent = target + suffix; return; }
    var start = performance.now(), dur = 1400;
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  function show(el) { el.classList.add('in'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });

    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });
  } else {
    reveals.forEach(show);
  }
  /* safety net: anything still hidden is shown after a short wait */
  setTimeout(function () { reveals.forEach(show); }, 3500);

  /* level tabs */
  var levels = {
    A1: { title: 'Foundation', text: 'Greetings, basic conversation and the German you need from day one.', goal: 'Introduce yourself and handle simple, everyday exchanges.' },
    A2: { title: 'Daily Use', text: 'Directions, shopping and simple everyday tasks in German.', goal: 'Manage routine situations such as shopping, travel and appointments.' },
    B1: { title: 'Practical', text: 'Work, travel and social situations, with more independence.', goal: 'Handle most situations during a stay in a German-speaking country.' },
    B2: { title: 'Advanced', text: 'Study, business and integration into German life.', goal: 'Communicate fluently on study, work and professional topics.' }
  };
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panel = document.getElementById('level-panel');
  var body = document.getElementById('lp-body');
  function setLevel(code, focus) {
    var d = levels[code];
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-level') === code;
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
      if (on && focus) t.focus();
    });
    panel.setAttribute('aria-labelledby', 'tab-' + code);
    document.getElementById('lp-code').textContent = code;
    document.getElementById('lp-title').textContent = d.title;
    document.getElementById('lp-text').textContent = d.text;
    document.getElementById('lp-goal').textContent = d.goal;
    body.classList.remove('panel-in');
    void body.offsetWidth;
    body.classList.add('panel-in');
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setLevel(t.getAttribute('data-level'), false); });
    t.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); setLevel(next.getAttribute('data-level'), true); }
    });
  });

  /* application form: four steps, a review, then submit */
  var app = document.getElementById('application');
  var aSteps = Array.prototype.slice.call(app.querySelectorAll('.astep'));
  var bars = Array.prototype.slice.call(app.querySelectorAll('.progress span'));
  var stepNames = ['Personal details', 'Contact details', 'Programme', 'Review and submit'];
  var backBtn = document.getElementById('a-back');
  var nextBtn = document.getElementById('a-next');
  var submitBtn = document.getElementById('a-submit');
  var aStatus = document.getElementById('a-status');
  var cur = 0;
  function checkField(el) {
    var good;
    if (el.type === 'radio') {
      good = !!app.querySelector("input[name='" + el.name + "']:checked");
      el.closest('.field').classList.toggle('invalid-group', !good);
    } else if (el.type === 'checkbox') {
      good = el.checked;
      el.closest('label').classList.toggle('invalid-group', !good);
    } else if (el.type === 'email') {
      good = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      el.classList.toggle('invalid', !good);
    } else {
      good = el.value.trim() !== '';
      el.classList.toggle('invalid', !good);
    }
    return good;
  }
  function firstInvalid(n) {
    var bad = null;
    aSteps[n].querySelectorAll('[data-req]').forEach(function (el) {
      if (!checkField(el) && !bad) bad = el;
    });
    return bad;
  }
  function showError(msg) { aStatus.className = 'form-status show err'; aStatus.textContent = msg; }
  function showStep(n) {
    cur = n;
    aSteps.forEach(function (s, i) { s.classList.toggle('active', i === n); });
    bars.forEach(function (b, i) { b.classList.toggle('on', i <= n); });
    document.getElementById('step-count').textContent = 'Step ' + (n + 1) + ' of 4: ' + stepNames[n];
    backBtn.hidden = n === 0;
    nextBtn.hidden = n === 3;
    submitBtn.hidden = n !== 3;
    aStatus.className = 'form-status';
    aStatus.textContent = '';
    if (n === 3) buildReview();
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function radioVal(name) { var el = app.querySelector("input[name='" + name + "']:checked"); return el ? el.value : ''; }
  function buildReview() {
    var rows = [
      ['Full name', (val('a-other') + ' ' + val('a-surname')).trim()],
      ['Sex', radioVal('sex')],
      ['Date of birth', val('a-dob')],
      ['Nationality', val('a-nat')],
      ['Marital status', val('a-marital')],
      ['Present address', val('a-address')],
      ['Telephone', val('a-phone')],
      ['Email', val('a-email')],
      ['Emergency contact', [val('a-emerg-name'), val('a-emerg-phone')].filter(Boolean).join(', ')],
      ['Programme', val('a-programme')],
      ['Format', radioVal('format')],
      ['Schedule', radioVal('schedule')],
      ['Reason for learning', val('a-goal')],
      ['Heard about us', val('a-source')]
    ];
    var dl = document.getElementById('review');
    dl.textContent = '';
    rows.forEach(function (r) {
      var dt = document.createElement('dt'); dt.textContent = r[0];
      var dd = document.createElement('dd'); dd.textContent = r[1] || '-';
      dl.appendChild(dt); dl.appendChild(dd);
    });
  }
  nextBtn.addEventListener('click', function () {
    var bad = firstInvalid(cur);
    if (bad) { showError('Please complete the highlighted fields to continue.'); bad.focus(); return; }
    showStep(cur + 1);
  });
  backBtn.addEventListener('click', function () { showStep(cur - 1); });
  app.addEventListener('submit', function (e) {
    e.preventDefault();
    for (var i = 0; i < 4; i++) {
      var bad = firstInvalid(i);
      if (bad) {
        showStep(i);
        showError(i === 3 ? 'Please confirm that your information is correct.' : 'Please complete the highlighted fields to continue.');
        bad.focus();
        return;
      }
    }
    aStatus.className = 'form-status show warn';
    aStatus.textContent = 'This application cannot be sent from this page yet. Please email info@imicacademyint.org or send the same details on WhatsApp at +233 591 320 653.';
  });

  /* enquiry form: validates in the page; no delivery service is connected yet */
  var form = document.getElementById('enquiry');
  var status = document.getElementById('form-status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('f-name');
    var email = document.getElementById('f-email');
    var ok = true;
    [name, email].forEach(function (f) { f.classList.remove('invalid'); });
    if (!name.value.trim()) { name.classList.add('invalid'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.classList.add('invalid'); ok = false; }
    status.className = 'form-status show ' + (ok ? 'warn' : 'err');
    if (!ok) {
      status.textContent = 'Please add your name and a valid email address so we can reply.';
      (name.classList.contains('invalid') ? name : email).focus();
      return;
    }
    status.textContent = 'This form cannot send your details yet. Please email info@imicacademyint.org or message us on WhatsApp at +233 591 320 653.';
  });
})();
