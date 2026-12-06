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
  // listanje s potegom prsta levo/desno
  var dotik = null;
  okno.addEventListener('touchstart', function (d) {
    dotik = d.touches.length === 1 ? { x: d.touches[0].clientX, y: d.touches[0].clientY } : null;
  }, { passive: true });
  okno.addEventListener('touchend', function (d) {
    if (!dotik || skupina.length < 2) return;
    var dx = d.changedTouches[0].clientX - dotik.x, dy = d.changedTouches[0].clientY - dotik.y;
    dotik = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) pokazi(indeks + (dx < 0 ? 1 : -1));
  }, { passive: true });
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

// Višina menija: --nav-h je višina dela, ki ostane viden na vrhu (skok na razdelek se ujame pod meni).
// Na telefonu vrstica z logotipom odrsi z zaslona, ostane lepljiva samo vrstica z naslovi (--glava-vrh je višina odrinjenega dela).
(function () {
  var glava = document.querySelector('.glava');
  var meni = glava && glava.querySelector('nav');
  if (!meni || !window.ResizeObserver) return;
  var telefon = window.matchMedia('(max-width: 40rem)');
  function izmeri() {
    var vrh = telefon.matches ? glava.offsetHeight - meni.offsetHeight : 0;
    var koren = document.documentElement.style;
    koren.setProperty('--glava-vrh', vrh + 'px');
    koren.setProperty('--nav-h', (glava.offsetHeight - vrh) + 'px');
  }
  new ResizeObserver(izmeri).observe(glava);
  if (telefon.addEventListener) telefon.addEventListener('change', izmeri);
  izmeri();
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

// Okno s Facebooka: širina okna se prilagodi zaslonu (Facebook jo mora poznati vnaprej), pri širini pod 960 px pa je okno
// zaklenjeno, da drsenje strani gre mimo njega. Dotik ga odklene, klik ali dotik kjer koli zunaj okna ga spet zaklene.
(function () {
  var rama = document.querySelector('.fb-rama');
  var okno = rama && rama.querySelector('iframe');
  if (!okno) return;

  function prilagodi() {
    var sirina = Math.max(180, Math.min(500, Math.round(okno.clientWidth)));
    var naslov;
    try { naslov = new URL(okno.src); } catch (napaka) { return; }
    if (Number(naslov.searchParams.get('width')) === sirina) return;
    naslov.searchParams.set('width', sirina);
    naslov.searchParams.set('height', Math.max(130, Math.round(okno.clientHeight)));
    okno.src = naslov.toString();
  }
  prilagodi();
  var cakaj;
  window.addEventListener('resize', function () { clearTimeout(cakaj); cakaj = setTimeout(prilagodi, 250); });

  var odklep = document.createElement('button');
  odklep.type = 'button';
  odklep.className = 'fb-odklep';
  odklep.innerHTML = '<span>Dotakni se za listanje objav</span>';
  rama.appendChild(odklep);

  var zaklepaj = window.matchMedia('(max-width: 59.9375rem)');   // manj kot 960 px
  function zakleniOkno() { rama.classList.add('fb-zaklenjen'); }
  function odkleniOkno() { rama.classList.remove('fb-zaklenjen'); okno.focus(); }
  function uporabi() { if (zaklepaj.matches) zakleniOkno(); else rama.classList.remove('fb-zaklenjen'); }
  uporabi();
  if (zaklepaj.addEventListener) zaklepaj.addEventListener('change', uporabi);
  odklep.addEventListener('click', odkleniOkno);
  function zunaj(d) { if (zaklepaj.matches && !rama.contains(d.target)) zakleniOkno(); }
  document.addEventListener('pointerdown', zunaj, { passive: true });
  document.addEventListener('focusin', zunaj);
})();
