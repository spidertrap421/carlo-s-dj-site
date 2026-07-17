(function () {
  var css = [
    '#page-loader{',
      'position:fixed;inset:0;z-index:9999;',
      'background:#0D0D0D;',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;',
      'gap:2rem;',
      'opacity:1;',
      'transition:opacity .55s cubic-bezier(.4,0,.2,1);',
    '}',
    '#page-loader.ldr-out{opacity:0;pointer-events:none;}',
    '.ldr-logo{',
      "font-family:'Segoe UI',system-ui,-apple-system,sans-serif;",
      'font-size:clamp(1.8rem,7vw,3.2rem);',
      'font-weight:900;letter-spacing:.22em;text-transform:uppercase;',
      'background:linear-gradient(90deg,#8b5cf6,#ec4899);',
      '-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;',
      'filter:drop-shadow(0 0 18px rgba(139,92,246,.7)) drop-shadow(0 0 38px rgba(236,72,153,.35));',
      'animation:ldr-pulse 1.6s ease-in-out infinite;',
    '}',
    '@keyframes ldr-pulse{',
      '0%,100%{filter:drop-shadow(0 0 18px rgba(139,92,246,.7)) drop-shadow(0 0 38px rgba(236,72,153,.35));}',
      '50%{filter:drop-shadow(0 0 30px rgba(139,92,246,1)) drop-shadow(0 0 60px rgba(236,72,153,.6));}',
    '}',
    '.ldr-track{',
      'width:220px;height:3px;',
      'background:rgba(255,255,255,.07);',
      'border-radius:99px;overflow:hidden;',
    '}',
    '.ldr-fill{',
      'height:100%;width:0%;',
      'background:linear-gradient(90deg,#8b5cf6,#ec4899);',
      'border-radius:99px;',
      'animation:ldr-bar 1.1s cubic-bezier(.4,0,.2,1) .1s forwards;',
    '}',
    '@keyframes ldr-bar{from{width:0%}to{width:100%}}'
  ].join('');

  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  var el = document.createElement('div');
  el.id = 'page-loader';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="ldr-logo">DJ Carlos</div>' +
    '<div class="ldr-track"><div class="ldr-fill"></div></div>';
  document.body.appendChild(el);

  var minMs = 1500;
  var t0 = Date.now();

  function dismiss() {
    var remaining = minMs - (Date.now() - t0);
    setTimeout(function () {
      el.classList.add('ldr-out');
      el.addEventListener('transitionend', function () {
        el.remove();
        styleEl.remove();
      }, { once: true });
    }, Math.max(0, remaining));
  }

  if (document.readyState === 'complete') {
    dismiss();
  } else {
    window.addEventListener('load', dismiss);
  }
}());
