(function () {

  /* ── Inject animation CSS ── */
  var styleEl = document.createElement('style');
  styleEl.textContent = [
    /* Generic fade-up (class toggle) */
    '.anim-ready{',
      'opacity:0;transform:translateY(26px);',
      'transition:opacity .65s cubic-bezier(.25,1,.5,1),transform .65s cubic-bezier(.25,1,.5,1);',
    '}',
    '.anim-ready.anim-in{opacity:1;transform:translateY(0);}',

    /*
     * Gig-card entrance uses @keyframes so the "to" state matches the
     * existing carousel CSS exactly — no snap when we remove the class.
     */
    '@keyframes gig-enter{',
      'from{opacity:0;transform:scale(.86) translateY(22px)}',
      'to{opacity:.52;transform:scale(.86)}',
    '}',
    '@keyframes gig-enter-active{',
      'from{opacity:0;transform:scale(1) translateY(22px)}',
      'to{opacity:1;transform:scale(1)}',
    '}',
    '.gig-card.gig-entering{animation:gig-enter .65s cubic-bezier(.25,1,.5,1) both;}',
    '.gig-card.active.gig-entering{animation:gig-enter-active .65s cubic-bezier(.25,1,.5,1) both;}',
  ].join('');
  document.head.appendChild(styleEl);

  /* ── triggerIn: fires fade-up transition, cleans up on completion ── */
  function triggerIn(el, delay) {
    setTimeout(function () {
      el.classList.add('anim-in');
      el.addEventListener('transitionend', function done(e) {
        if (e.propertyName !== 'opacity') return;
        el.classList.remove('anim-ready', 'anim-in');
        el.removeEventListener('transitionend', done);
      });
    }, delay || 0);
  }

  /* ── triggerGigIn: keyframe entrance for gig cards ── */
  function triggerGigIn(el, delay) {
    el.style.animationDelay = delay + 'ms';
    el.classList.add('gig-entering');
    /* Remove after animation finishes so carousel CSS takes full control again */
    setTimeout(function () {
      el.style.animationDelay = '';
      el.classList.remove('gig-entering');
    }, delay + 750);
  }

  var IO_OPTS = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

  /* ── once: fire callback the first time el enters the viewport ── */
  function once(el, cb) {
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      cb();
      io.disconnect();
    }, IO_OPTS);
    io.observe(el);
  }

  /* ── hideAll: stamp anim-ready on every target element ── */
  function hideAll() {
    /* Section / page headings */
    document.querySelectorAll('.section-header, .page-header').forEach(function (el) {
      el.classList.add('anim-ready');
    });

    /* Cards */
    document.querySelectorAll('.player-card, .playlist-card, .form-card').forEach(function (el) {
      el.classList.add('anim-ready');
    });

    /* Hero children (index.html) */
    var hero = document.querySelector('.hero-content');
    if (hero) Array.from(hero.children).forEach(function (el) { el.classList.add('anim-ready'); });

    /* Mix cards (index.html) */
    document.querySelectorAll('.mix-card').forEach(function (el) { el.classList.add('anim-ready'); });

    /* Book CTA inner children (index.html) */
    var bookSec = document.querySelector('#book');
    if (bookSec) {
      var inner = bookSec.querySelector('div');
      if (inner) Array.from(inner.children).forEach(function (el) { el.classList.add('anim-ready'); });
    }

    /* Booking page: h1 + sub (form-card already caught above) */
    var main = document.querySelector('main');
    if (main) {
      [main.querySelector('h1'), main.querySelector('.page-sub')].forEach(function (el) {
        if (el) el.classList.add('anim-ready');
      });
    }
  }

  /* ── setupObservers: wire every IntersectionObserver ── */
  function setupObservers() {

    /* Section / page headings — individual fade-ups */
    document.querySelectorAll('.section-header, .page-header').forEach(function (el) {
      once(el, function () { triggerIn(el, 0); });
    });

    /* Player / playlist cards (mixes page) — individual */
    document.querySelectorAll('.player-card, .playlist-card').forEach(function (el) {
      once(el, function () { triggerIn(el, 0); });
    });

    /* Hero stagger: children appear one after another */
    var hero = document.querySelector('.hero-content');
    if (hero) {
      var heroKids = Array.from(hero.children);
      once(hero, function () {
        heroKids.forEach(function (el, i) { triggerIn(el, i * 90); });
      });
    }

    /* Gig cards stagger — triggered when the section enters view
       (cards are horizontal, so we can't observe each card individually) */
    var gigsSec = document.querySelector('#gigs');
    if (gigsSec) {
      var gigCards = Array.from(gigsSec.querySelectorAll('.gig-card'));
      if (gigCards.length) {
        once(gigsSec, function () {
          gigCards.forEach(function (el, i) { triggerGigIn(el, i * 120); });
        });
      }
    }

    /* Mix cards stagger — trigger when section enters view */
    var mixSec = document.querySelector('#mixes');
    if (mixSec) {
      var mixCards = Array.from(mixSec.querySelectorAll('.mix-card'));
      if (mixCards.length) {
        once(mixSec, function () {
          mixCards.forEach(function (el, i) { triggerIn(el, i * 90); });
        });
      }
    }

    /* Book CTA stagger */
    var bookSec = document.querySelector('#book');
    if (bookSec) {
      var inner = bookSec.querySelector('div');
      if (inner) {
        var kids = Array.from(inner.children);
        once(bookSec, function () {
          kids.forEach(function (el, i) { triggerIn(el, i * 85); });
        });
      }
    }

    /* Booking page: stagger h1 → .page-sub → .form-card */
    var main = document.querySelector('main');
    if (main) {
      var targets = [
        main.querySelector('h1'),
        main.querySelector('.page-sub'),
        main.querySelector('.form-card'),
      ].filter(Boolean);
      if (targets.length >= 2) {
        once(targets[0], function () {
          targets.forEach(function (el, i) { triggerIn(el, i * 90); });
        });
      }
    }
  }

  /* ── Boot: hide immediately at DOM-ready, reveal after loader exits ── */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    hideAll();
    /* Delay observers until the page loader finishes fading out (~1.7 s).
       For pages without a loader, a single rAF is enough to avoid FOUC. */
    var ms = document.getElementById('page-loader') ? 1700 : 50;
    setTimeout(setupObservers, ms);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

}());
