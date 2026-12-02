// Povečava slik: klik na sliko z data-povecaj jo odpre čez cel zaslon, puščici listata po skupini.
(function () {
  var okno = document.querySelector('.povecava');
  if (!okno || !okno.showModal) return;
  var slika = okno.querySelector('img');
  var skupina = [], indeks = 0;

  function pokazi(i) {
    indeks = (i + skupina.length) % skupina.length;
    var povezava = skupina[indeks];
    var predogled = povezava.querySelector('img');
    slika.src = povezava.href;
    slika.alt = predogled ? predogled.alt : povezava.textContent;
    var vec = skupina.length > 1;
    okno.querySelector('.povecava-nazaj').hidden = !vec;
    okno.querySelector('.povecava-naprej').hidden = !vec;
  }

  document.addEventListener('click', function (d) {
    var povezava = d.target.closest('[data-povecaj]');
    if (!povezava) return;
    d.preventDefault();
    skupina = Array.prototype.slice.call(document.querySelectorAll('[data-povecaj="' + povezava.dataset.povecaj + '"]'));
    pokazi(skupina.indexOf(povezava));
    okno.showModal();
  });

  okno.querySelector('.povecava-zapri').addEventListener('click', function () { okno.close(); });
  okno.querySelector('.povecava-nazaj').addEventListener('click', function () { pokazi(indeks - 1); });
  okno.querySelector('.povecava-naprej').addEventListener('click', function () { pokazi(indeks + 1); });
  okno.addEventListener('click', function (d) { if (d.target === okno) okno.close(); });
  okno.addEventListener('keydown', function (d) {
    if (d.key === 'ArrowLeft') pokazi(indeks - 1);
    if (d.key === 'ArrowRight') pokazi(indeks + 1);
  });
})();

// »Preberi več« postane »Skrij«, ko je besedilo odprto
(function () {
  var vec = document.querySelector('.vec');
  if (!vec) return;
  var povzetek = vec.querySelector('summary');
  var odprto = povzetek.textContent;
  vec.addEventListener('toggle', function () { povzetek.textContent = vec.open ? 'Skrij' : odprto; });
})();

// Višina menija: če se povezave zlomijo v dve vrstici, se skok na razdelek še vedno ujame pod meni
(function () {
  var glava = document.querySelector('.glava');
  if (!glava || !window.ResizeObserver) return;
  new ResizeObserver(function () {
    document.documentElement.style.setProperty('--nav-h', glava.offsetHeight + 'px');
  }).observe(glava);
})();

// Mehko drsenje: klik na povezavo do razdelka (meni, gumbi) zapelje na razdelek v pol sekunde, ne skoči.
// Cilj je enak kot pri navadnem skoku (scroll-margin in scroll-padding). Pri »zmanjšanem gibanju« ostane skok.
(function () {
  var manjGibanja = window.matchMedia('(prefers-reduced-motion: reduce)');
  var tek = 0;

  function cilj(el) {
    var y = el ? el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) : 0;
    return Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
  }

  function prekini() { tek++; }

  function drsi(el) {
    var id = ++tek, od = window.scrollY, t0 = null;
    var trajanje = Math.min(800, 350 + Math.sqrt(Math.abs(cilj(el) - od)) * 8);
    function korak(t) {
      if (id !== tek) return;
      if (t0 === null) t0 = t;
      var d = Math.min(1, (t - t0) / trajanje);
      var ease = d < 0.5 ? 4 * d * d * d : 1 - Math.pow(-2 * d + 2, 3) / 2;
      window.scrollTo(0, od + (cilj(el) - od) * ease);
      if (d < 1) requestAnimationFrame(korak);
    }
    requestAnimationFrame(korak);
  }

  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (d) { window.addEventListener(d, prekini, { passive: true }); });

  document.addEventListener('click', function (d) {
    if (d.defaultPrevented || d.button !== 0 || d.metaKey || d.ctrlKey || d.shiftKey || d.altKey) return;
    var a = d.target.closest('a[href^="#"]');
    if (!a || a.target === '_blank' || manjGibanja.matches) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1));
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    d.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    drsi(el);
  });
})();
