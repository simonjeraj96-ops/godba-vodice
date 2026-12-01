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

// Vgrajene vsebine (zemljevid, Facebook) se naložijo šele na klik, zato brez klika ni piškotkov tretjih strani
(function () {
  document.querySelectorAll('.vgradnja').forEach(function (okvir) {
    var gumb = okvir.querySelector('button');
    if (!gumb) return;
    gumb.addEventListener('click', function () {
      var okno = document.createElement('iframe');
      okno.src = okvir.dataset.src;
      okno.title = okvir.dataset.naslov;
      okno.loading = 'lazy';
      okno.referrerPolicy = 'strict-origin-when-cross-origin';
      okno.style.height = okvir.dataset.visina + 'px';
      okvir.classList.add('nalozeno');
      okvir.replaceChildren(okno);
    });
  });
})();
