// Sestavi stran iz map vsebina/ in slike/ v mapo _site/.
//   node zgradi.mjs            -> samo zgradi
//   node zgradi.mjs --streznik -> zgradi in odpre predogled na http://localhost:8080
// Kode za navadno urejanje ni treba spreminjati – glej NAVODILA.md.

import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const KOREN = path.dirname(fileURLToPath(import.meta.url));
const IZHOD = path.join(KOREN, '_site');
const PREDPOMNILNIK = path.join(KOREN, '.predpomnilnik');
// TESTNA=1: testna različica (GitHub Pages) – Google je ne indeksira.
const TESTNA = process.env.TESTNA === '1';

let sharp = null;
try { sharp = (await import('sharp')).default; } catch { console.warn('Opozorilo: sharp ni nameščen, slike bodo kopirane brez pomanjšanja (zaženite npm install).'); }

// ---------- pomožne funkcije ----------

const e = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function beri(ime) {
  const besedilo = await fs.readFile(path.join(KOREN, 'vsebina', ime), 'utf8');
  return JSON.parse(besedilo.replace(/^﻿/, ''));
}

// Besedilo -> odstavki. Prazna vrstica loči odstavka, povezave in e-pošta postanejo klikljive.
function odstavki(besedilo = '') {
  return String(besedilo).trim().split(/\n\s*\n/).filter(Boolean).map((o) => {
    let h = e(o.trim()).replace(/\n/g, '<br>');
    h = h.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1">$1</a>');
    h = h.replace(/(^|[\s(>])([\w.+-]+@[\w-]+\.[\w.-]+\w)/g, '$1<a href="mailto:$2">$2</a>');
    return `<p>${h}</p>`;
  }).join('\n');
}

const pot = (p = '') => String(p).replace(/^\/+/, '');
const zunanja = (url) => /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';

// Iz izvorne slike naredi WebP različice podanih širin. Vrne {src, srcset, sirina, visina, velika}.
const narejene = new Map();
async function slika(izvor, sirine) {
  izvor = pot(izvor);
  const kljuc = izvor + sirine.join(',');
  if (narejene.has(kljuc)) return narejene.get(kljuc);
  const polna = path.join(KOREN, izvor);
  if (!existsSync(polna)) { console.warn(`Manjka slika: ${izvor}`); return null; }

  const ime = izvor.replace(/^slike\//, '').replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-');
  let rezultat;
  if (!sharp) {
    const cilj = path.join(IZHOD, izvor);
    await fs.mkdir(path.dirname(cilj), { recursive: true });
    await fs.copyFile(polna, cilj);
    rezultat = { src: izvor, srcset: '', sirina: '', visina: '', velika: izvor };
  } else {
    const meta = await sharp(polna).metadata();
    const casSpremembe = (await fs.stat(polna)).mtimeMs | 0;
    const izhodi = [];
    for (const w of sirine) {
      const sirina = Math.min(w, meta.width);
      const datoteka = `s/${ime}-${sirina}.webp`;
      const predp = path.join(PREDPOMNILNIK, `${ime}-${sirina}-${casSpremembe}.webp`);
      if (!existsSync(predp)) {
        await fs.mkdir(PREDPOMNILNIK, { recursive: true });
        await sharp(polna).rotate().resize({ width: sirina, withoutEnlargement: true }).webp({ quality: 78 }).toFile(predp);
      }
      await fs.mkdir(path.join(IZHOD, 's'), { recursive: true });
      await fs.copyFile(predp, path.join(IZHOD, datoteka));
      if (!izhodi.some((x) => x.sirina === sirina)) izhodi.push({ datoteka, sirina });
    }
    const visina = Math.round(meta.height * (izhodi[0].sirina / meta.width));
    rezultat = {
      src: izhodi[0].datoteka,
      srcset: izhodi.map((x) => `${x.datoteka} ${x.sirina}w`).join(', '),
      sirina: izhodi[0].sirina,
      visina,
      velika: izhodi[izhodi.length - 1].datoteka,
    };
  }
  narejene.set(kljuc, rezultat);
  return rezultat;
}

function img(s, alt, sizes, dodatno = '') {
  if (!s) return '';
  const mere = s.sirina ? ` width="${s.sirina}" height="${s.visina}"` : '';
  const srcset = s.srcset ? ` srcset="${s.srcset}" sizes="${sizes}"` : '';
  return `<img src="${s.src}"${srcset}${mere} alt="${e(alt)}"${dodatno}>`;
}

function gumb(besedilo, povezava, razred = 'gumb') {
  if (!besedilo || !povezava) return '';
  return `<a class="${razred}" href="${e(povezava)}"${zunanja(povezava)}>${e(besedilo)}</a>`;
}

// ---------- gradnja ----------

async function zgradi() {
  await fs.rm(IZHOD, { recursive: true, force: true });
  await fs.mkdir(IZHOD, { recursive: true });

  const stran = await beri('stran.json');
  const aktualno = await beri('aktualno.json');
  const sola = await beri('sola.json');
  const galerija = (await beri('galerija.json')).slike || [];
  const objave = (await beri('druzbena.json')).objave || [];
  const sponzorji = (await beri('sponzorji.json')).sponzorji || [];

  const pokaziAktualno = aktualno.prikazi === true;
  const pokaziSolo = sola.prikazi === true;

  // statične datoteke
  for (const f of ['stil.css', 'stran.js']) await fs.copyFile(path.join(KOREN, 'oblika', f), path.join(IZHOD, f));
  await fs.copyFile(path.join(KOREN, 'slike', 'ikona.png'), path.join(IZHOD, 'ikona.png'));
  await kopirajPisave();

  const naslovna = await slika(stran.naslovna_slika, [900, 1600]);
  const logo = await slika('slike/logo.png', [320]);

  // slika za deljenje na Facebooku (1200 × 630, JPG)
  let ogSlika = '';
  if (sharp && stran.naslovna_slika && existsSync(path.join(KOREN, pot(stran.naslovna_slika)))) {
    await sharp(path.join(KOREN, pot(stran.naslovna_slika))).rotate().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(IZHOD, 'deljenje.jpg'));
    ogSlika = `${stran.spletni_naslov.replace(/\/$/, '')}/deljenje.jpg`;
  }

  const h2 = (t) => `<h2>${e(t)}</h2>`;
  const meni = [
    pokaziAktualno && ['#aktualno', 'Aktualno'],
    ['#o-nas', 'O nas'],
    galerija.length && ['#galerija', 'Galerija'],
    pokaziSolo && ['#sola', 'Glasbena šola'],
    ['#kontakt', 'Kontakt'],
  ].filter(Boolean);

  // --- Aktualno ---
  let htmlAktualno = '';
  if (pokaziAktualno) {
    const plakat = await slika(aktualno.plakat, [500, 1000]);
    const sedezni = aktualno.sedezni_red ? await slika(aktualno.sedezni_red, [1600]) : null;
    const vrstice = [['Kdaj', aktualno.kdaj], ['Kje', aktualno.kje], ['Vstopnice', aktualno.vstopnice]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('');
    htmlAktualno = `
<section id="aktualno" class="razdelek">
  <div class="vsebnik">
    ${h2('Aktualno')}
    <div class="aktualno">
      ${plakat ? `<a class="plakat" href="${plakat.velika}" data-povecaj="aktualno">${img(plakat, `Plakat: ${aktualno.naslov}`, '(min-width: 760px) 380px, 100vw')}</a>` : ''}
      <div class="aktualno-besedilo">
        <h3>${e(aktualno.naslov)}</h3>
        ${vrstice ? `<dl class="podatki">${vrstice}</dl>` : ''}
        ${odstavki(aktualno.opis)}
        <div class="gumbi">
          ${sedezni ? `<a class="gumb gumb-temen" href="${sedezni.velika}" data-povecaj="sedezni">Sedežni red</a>` : ''}
          ${gumb(aktualno.gumb_besedilo, aktualno.gumb_povezava, 'gumb gumb-temen')}
        </div>
      </div>
    </div>
  </div>
</section>`;
  }

  // --- Galerija ---
  let htmlGalerija = '';
  if (galerija.length) {
    const kos = [];
    for (const g of galerija) {
      const s = await slika(g.slika, [480, 1600]);
      if (s) kos.push(`<a href="${s.velika}" data-povecaj="galerija">${img({ ...s, srcset: '' }, g.opis || 'Godba Vodice', '', ' loading="lazy"')}</a>`);
    }
    htmlGalerija = `
<section id="galerija" class="razdelek razdelek-siv">
  <div class="vsebnik">
    ${h2('Galerija')}
    <div class="galerija">${kos.join('')}</div>
  </div>
</section>`;
  }

  // --- Družbena omrežja ---
  const omrezja = [['Facebook', stran.facebook], ['Instagram', stran.instagram], ['YouTube', stran.youtube]].filter(([, u]) => u);
  let htmlObjave = '';
  if (objave.length) {
    const kos = [];
    for (const o of objave) {
      const s = await slika(o.slika, [480]);
      if (s) kos.push(`<a href="${e(o.povezava || stran.facebook)}" target="_blank" rel="noopener">${img(s, o.opis || 'Objava Godbe Vodice', '', ' loading="lazy"')}</a>`);
    }
    htmlObjave = `
<section id="druzbena" class="razdelek">
  <div class="vsebnik">
    <div class="naslov-vrstica">${h2('Pri nas se dogaja')}<div class="povezave">${omrezja.map(([n, u]) => `<a href="${e(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div>
    <div class="objave">${kos.join('')}</div>
  </div>
</section>`;
  }

  // --- Glasbena šola ---
  let htmlSola = '';
  if (pokaziSolo) {
    const s = sola.slika ? await slika(sola.slika, [500, 1000]) : null;
    htmlSola = `
<section id="sola" class="razdelek ${objave.length ? 'razdelek-siv' : ''}">
  <div class="vsebnik">
    ${h2('Godbena glasbena šola')}
    <div class="aktualno">
      ${s ? `<a class="plakat" href="${s.velika}" data-povecaj="sola">${img(s, sola.naslov, '(min-width: 760px) 380px, 100vw', ' loading="lazy"')}</a>` : ''}
      <div class="aktualno-besedilo">
        <h3>${e(sola.naslov)}</h3>
        ${odstavki(sola.opis)}
        <div class="gumbi">${gumb(sola.gumb_besedilo, sola.gumb_povezava, 'gumb gumb-temen')}<a class="gumb gumb-obroba" href="mailto:${e(stran.eposta)}">Pišite nam za vpis</a></div>
      </div>
    </div>
  </div>
</section>`;
  }

  // --- Sponzorji ---
  let htmlSponzorji = '';
  if (sponzorji.length) {
    const kos = [];
    for (const sp of sponzorji) {
      const s = await slika(sp.logo, [360]);
      const logoHtml = s ? img(s, sp.ime, '', ' loading="lazy"') : `<span>${e(sp.ime)}</span>`;
      kos.push(sp.povezava ? `<a href="${e(sp.povezava)}" target="_blank" rel="noopener">${logoHtml}</a>` : `<div>${logoHtml}</div>`);
    }
    htmlSponzorji = `
<section id="sponzorji" class="razdelek">
  <div class="vsebnik">
    ${h2('Sponzorji in podporniki')}
    <p>Za podporo pri delovanju godbe se iskreno zahvaljujemo:</p>
    <div class="sponzorji">${kos.join('')}</div>
  </div>
</section>`;
  }

  const tel = stran.telefon ? `+386${stran.telefon.replace(/\D/g, '').replace(/^0/, '')}` : '';
  const zemljevid = `https://www.openstreetmap.org/search?query=${encodeURIComponent(stran.naslov)}`;

  const html = `<!doctype html>
<html lang="sl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${TESTNA ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<title>Godba Vodice – pihalni orkester od leta 1922</title>
<meta name="description" content="${e(stran.opis_za_deljenje)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="sl_SI">
<meta property="og:site_name" content="Godba Vodice">
<meta property="og:title" content="Godba Vodice">
<meta property="og:description" content="${e(stran.opis_za_deljenje)}">
<meta property="og:url" content="${e(stran.spletni_naslov)}">
${ogSlika ? `<meta property="og:image" content="${ogSlika}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="ikona.png">
<link rel="stylesheet" href="pisave/pisave.css">
<link rel="stylesheet" href="stil.css">
</head>
<body>

<header class="glava">
  <div class="vsebnik glava-notranjost">
    <a class="glava-logo" href="#vrh">${logo ? img(logo, 'Godba Vodice 1922', '', '') : 'Godba Vodice'}</a>
    <nav aria-label="Glavni meni">${meni.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  </div>
</header>

<main>
<section id="vrh" class="vrh">
  <div class="vsebnik vrh-notranjost">
    <div class="vrh-besedilo">
      <h1>Godba<br>Vodice</h1>
      <p>${e(stran.uvod)}</p>
      <div class="gumbi">
        <a class="gumb" href="#kontakt">Povabite nas na prireditev</a>
        ${pokaziAktualno ? '<a class="gumb gumb-svetla-obroba" href="#aktualno">Naslednji koncert</a>' : ''}
      </div>
    </div>
    <div class="vrh-slika">${img(naslovna, stran.naslovna_opis, '(min-width: 900px) 60vw, 100vw', ' fetchpriority="high"')}</div>
  </div>
  <div class="crte" aria-hidden="true"></div>
</section>
${htmlAktualno}
<section id="o-nas" class="razdelek ${pokaziAktualno ? 'razdelek-siv' : ''}">
  <div class="vsebnik">
    ${h2('O nas')}
    <div class="o-nas">
      <div class="o-nas-besedilo">${odstavki(stran.o_nas)}</div>
      <dl class="dejstva">${(stran.dejstva || []).map((d) => `<div><dt>${e(d.oznaka)}</dt><dd>${e(d.vrednost)}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>

<section id="nastopi" class="razdelek ${pokaziAktualno ? '' : 'razdelek-siv'}">
  <div class="vsebnik">
    ${h2('Kje nas slišite')}
    <ul class="nastopi">${(stran.nastopi || []).map((n) => `<li><strong>${e(n.naziv)}</strong><span>${e(n.opis)}</span></li>`).join('')}</ul>
  </div>
</section>
${htmlGalerija}${htmlObjave}${htmlSola}${htmlSponzorji}
</main>

<footer id="kontakt" class="kontakt">
  <div class="vsebnik">
    <div class="kontakt-notranjost">
      <div class="kontakt-uvod">
        <h2>Kontakt</h2>
        <p>${e(stran.kontakt_uvod)}</p>
        <a class="gumb" href="mailto:${e(stran.eposta)}">Pošljite povpraševanje</a>
      </div>
      <dl class="kontakt-podatki">
        <div><dt>Naslov</dt><dd>${e(stran.naslov)}<br><a class="manjse" href="${zemljevid}" target="_blank" rel="noopener">Odpri zemljevid</a></dd></div>
        ${tel ? `<div><dt>Telefon</dt><dd><a href="tel:${tel}">${e(stran.telefon)}</a></dd></div>` : ''}
        <div><dt>E-pošta</dt><dd><a href="mailto:${e(stran.eposta)}">${e(stran.eposta)}</a></dd></div>
        ${omrezja.length ? `<div><dt>Spremljajte nas</dt><dd class="omrezja">${omrezja.map(([n, u]) => `<a href="${e(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</dd></div>` : ''}
      </dl>
    </div>
    <div class="noga"><span>© Godbeno društvo Vodice</span><span>${e(stran.naslov)}</span></div>
  </div>
</footer>

<dialog class="povecava" aria-label="Povečana slika">
  <img alt="">
  <button class="povecava-zapri" aria-label="Zapri">×</button>
  <button class="povecava-nazaj" aria-label="Prejšnja slika">‹</button>
  <button class="povecava-naprej" aria-label="Naslednja slika">›</button>
</dialog>
<script src="stran.js" defer></script>
</body>
</html>
`;
  await fs.writeFile(path.join(IZHOD, 'index.html'), html);
  await fs.writeFile(path.join(IZHOD, '.nojekyll'), '');
  if (TESTNA) await fs.writeFile(path.join(IZHOD, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  console.log(`Stran zgrajena v _site/ (${narejene.size} slik).`);
}

// Pisave Barlow so na strežniku strani (brez klicev na Google).
async function kopirajPisave() {
  const cilj = path.join(IZHOD, 'pisave');
  await fs.mkdir(cilj, { recursive: true });
  const nabor = [['barlow', [400, 500, 600]], ['barlow-condensed', [600, 700]]];
  let css = '';
  for (const [ime, debeline] of nabor) {
    const mapa = path.join(KOREN, 'node_modules', '@fontsource', ime, 'files');
    if (!existsSync(mapa)) { console.warn(`Pisava ${ime} ni nameščena (npm install).`); continue; }
    const druzina = ime === 'barlow' ? 'Barlow' : 'Barlow Condensed';
    for (const d of debeline) {
      for (const [podnabor, obseg] of [
        ['latin-ext', 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'],
        ['latin', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
      ]) {
        const f = `${ime}-${podnabor}-${d}-normal.woff2`;
        await fs.copyFile(path.join(mapa, f), path.join(cilj, f));
        css += `@font-face{font-family:'${druzina}';font-style:normal;font-weight:${d};font-display:swap;src:url(${f}) format('woff2');unicode-range:${obseg}}\n`;
      }
    }
  }
  await fs.writeFile(path.join(cilj, 'pisave.css'), css);
}

await zgradi();

// ---------- predogled ----------
if (process.argv.includes('--streznik')) {
  const vrste = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  http.createServer(async (zahteva, odgovor) => {
    let p = decodeURIComponent(new URL(zahteva.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const datoteka = path.join(IZHOD, path.normalize(p).replace(/^([.][.][\/\\])+/, ''));
    try {
      const vsebina = await fs.readFile(datoteka);
      odgovor.writeHead(200, { 'Content-Type': vrste[path.extname(datoteka)] || 'application/octet-stream' });
      odgovor.end(vsebina);
    } catch { odgovor.writeHead(404); odgovor.end('Ni najdeno'); }
  }).listen(8080, () => console.log('Predogled: http://localhost:8080  (ustavite s Ctrl+C)'));
}
