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
