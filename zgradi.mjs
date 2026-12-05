// Sestavi stran iz map vsebina/ in slike/ v mapo _site/.
//   node zgradi.mjs            -> samo zgradi
//   node zgradi.mjs --streznik -> zgradi in odpre predogled na http://localhost:8080
// Kode za navadno urejanje ni treba spreminjati – glej NAVODILA.md.

import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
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

const IKONE = {
  facebook: 'M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5v4h3v7h4v-7h3l1-4h-4V7.5c0-.3.2-.5.5-.5H15z',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
  naslov: 'M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z M12 12.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z',
  telefon: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  eposta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
};
const ikona = (ime) => {
  const d = IKONE[ime];
  const notranjost = d.startsWith('<') ? d : `<path d="${d}"/>`;
  return `<svg class="ikona" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${notranjost}</svg>`;
};

const pot = (p = '') => String(p).replace(/^\/+/, '');
const zunanja = (url) => /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';

// Iz izvorne slike naredi WebP različice podanih širin. Vrne {src, srcset, sirina, visina, velika}.
const narejene = new Map();
async function slika(izvor, sirine) {
  if (!izvor || !String(izvor).trim()) return null;   // polje s sliko je prazno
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
    let meta;
    try { meta = await sharp(polna).metadata(); } catch { console.warn(`Slike ni mogoče prebrati (podprte so JPG, PNG, WebP, GIF, SVG): ${izvor}`); return null; }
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

// vpisana povezava brez začetka (www.firma.si) dobi https://, da ne vodi na neobstoječo stran
const celaPovezava = (u) => { u = String(u || '').trim(); return !u || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(u) ? u : `https://${u}`; };

function gumb(besedilo, povezava, razred = 'gumb') {
  povezava = celaPovezava(povezava);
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
  const druzbena = await beri('druzbena.json');
  const objave = druzbena.objave || [];
  const naslovDruzbena = (druzbena.naslov || '').trim() || 'Sledite nam';   // naslov razdelka in povezava v meniju
  const sponzorjiVsebina = await beri('sponzorji.json');
  const sponzorji = sponzorjiVsebina.sponzorji || [];

  const pokaziAktualno = aktualno.prikazi === true;
  const pokaziSolo = sola.prikazi === true;
  const pokaziSponzorje = sponzorjiVsebina.prikazi === true;
  if (pokaziSponzorje && !sponzorji.length) console.warn('Opozorilo: razdelek Sponzorji je vklopljen, vendar seznam sponzorjev je prazen, zato se ne pokaže.');

  // statične datoteke
  await fs.copyFile(path.join(KOREN, 'oblika', 'stran.js'), path.join(IZHOD, 'stran.js'));
  await fs.copyFile(path.join(KOREN, 'slike', 'ikona.png'), path.join(IZHOD, 'ikona.png'));
  const pisaveCss = await kopirajPisave();
  // en sam slogovni list: žig, pisave, žetoni, osnova, nato stran
  const beriStil = (f) => fs.readFile(path.join(KOREN, 'oblika', f), 'utf8');
  const stil = await beriStil('stil.css');
  const iz = stil.indexOf('@import url("./tokens.css");');
  const zaImport = stil.indexOf(String.fromCharCode(10), stil.indexOf('@import url("./base.css");')) + 1;
  const NL = String.fromCharCode(10);
  const stilVse = stil.slice(0, iz) + pisaveCss + (await beriStil('tokens.css')) + NL + (await beriStil('base.css')) + NL + stil.slice(zaImport);
  await fs.writeFile(path.join(IZHOD, 'stil.css'), stilVse);
  // številka različice v povezavi: brskalnik po objavi vedno dobi novo obliko, ne stare iz predpomnilnika
  const razlicica = (vsebina) => crypto.createHash('sha1').update(vsebina).digest('hex').slice(0, 8);
  const cssV = razlicica(stilVse);
  const jsV = razlicica(await fs.readFile(path.join(KOREN, 'oblika', 'stran.js')));

  const naslovna = await slika(stran.naslovna_slika, [900, 1600, 2400]);
  const logo = await slika('slike/logo.png', [320]);
  const oNasSlika = stran.o_nas_slika ? await slika(stran.o_nas_slika, [900]) : null;

  // slika za deljenje na Facebooku (1200 × 630, JPG)
  let ogSlika = '';
  if (sharp && stran.naslovna_slika && existsSync(path.join(KOREN, pot(stran.naslovna_slika)))) {
    await sharp(path.join(KOREN, pot(stran.naslovna_slika))).rotate().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(IZHOD, 'deljenje.jpg'));
    ogSlika = `${stran.spletni_naslov.replace(/\/$/, '')}/deljenje.jpg`;
  }

  const h2 = (t) => `<h2>${e(t)}</h2>`;
  // --- Aktualno ---
  let htmlAktualno = '';
  if (pokaziAktualno) {
    const plakat = await slika(aktualno.plakat, [500, 1000]);
    const sedezni = aktualno.sedezni_red ? await slika(aktualno.sedezni_red, [1600]) : null;
    const vrstice = [['Kdaj', aktualno.kdaj], ['Kje', aktualno.kje], ['Vstopnice', aktualno.vstopnice]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('');
    htmlAktualno = `
<section id="aktualno" class="razdelek razdelek-rumen">
  <div class="container">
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
    // 4 stolpci, prva slika zavzame 2 x 2 polji; nekaj slik razširimo, da zadnja vrstica ni nepopolna
    const polja = 4 + (galerija.length - 1);
    const dodatno = (4 - (polja % 4)) % 4;
    const sirokeIndeksi = new Set();
    for (let k = 0, i = 4; k < dodatno; k++, i += 3) sirokeIndeksi.add(i);
    let i = 0;
    for (const g of galerija) {
      const s = await slika(g.slika, [640, 1600]);
      const razred = i === 0 ? ' class="velik"' : sirokeIndeksi.has(i) ? ' class="sirok"' : '';
      // velika slika dobi vse različice, majhne le najmanjšo
      const slikaHtml = i === 0 ? img(s, g.opis || 'Godba Vodice', '(min-width: 960px) 50vw, 100vw', ' loading="lazy"') : img({ ...s, srcset: '' }, g.opis || 'Godba Vodice', '', ' loading="lazy"');
      if (s) kos.push(`<a${razred} href="${s.velika}" data-povecaj="galerija">${slikaHtml}</a>`);
      i++;
    }
    htmlGalerija = `
<section id="galerija" class="razdelek %%T%%">
  <div class="container">
    ${h2('Galerija')}
    <div class="galerija">${kos.join('')}</div>
  </div>
</section>`;
  }

  // --- Družbena omrežja ---
  const omrezja = [['Facebook', stran.facebook, 'facebook'], ['Instagram', stran.instagram, 'instagram'], ['YouTube', stran.youtube, 'youtube']].filter(([, u]) => u);
  let htmlObjave = '';
  const fbVtic = druzbena.prikazi_facebook === true && stran.facebook;
  if (objave.length || fbVtic) {
    const kos = [];
    for (const o of objave) {
      const s = await slika(o.slika, [480]);
      if (s) kos.push(`<a href="${e(o.povezava || stran.facebook)}" target="_blank" rel="noopener">${img(s, o.opis || 'Objava Godbe Vodice', '', ' loading="lazy"')}</a>`);
    }
    const dSlika = druzbena.slika ? await slika(druzbena.slika, [900]) : null;
    const fbUrl = fbVtic ? `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(stran.facebook)}&tabs=timeline&width=500&height=800&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false` : '';
    htmlObjave = `
<section id="druzbena" class="razdelek %%B%%${dSlika ? ' s-podlago podlaga-levo' : ''}"${dSlika ? ` style="--podlaga: url('${dSlika.src}')"` : ''}>
  <div class="container druzbena">
    <div class="druzbena-glava">
      ${h2(naslovDruzbena)}
      <div class="omrezja-gumbi">${omrezja.map(([n, u, i], k) => `<a class="gumb${k === 0 ? '' : ' gumb-obroba'}" href="${e(u)}" target="_blank" rel="noopener">${ikona(i)}${n}</a>`).join('')}</div>
    </div>
    <div class="druzbena-telo">
      ${fbVtic ? `<div class="fb-rama"><iframe class="fb-okno" src="${e(fbUrl)}" title="Objave Godbe Vodice na Facebooku" width="500" height="800" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ''}
      ${kos.length ? `<div class="objave">${kos.join('')}</div>` : ''}
    </div>
  </div>
</section>`;
  }

  // --- Glasbena šola ---
  let htmlSola = '';
  if (pokaziSolo) {
    const s = sola.slika ? await slika(sola.slika, [500, 1000]) : null;
    htmlSola = `
<section id="sola" class="razdelek %%B%%">
  <div class="container">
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
  if (pokaziSponzorje && sponzorji.length) {
    const kos = [];
    for (const sp of sponzorji) {
      const s = await slika(sp.logo, [360]);
      const logoHtml = s ? img(s, sp.ime, '', ' loading="lazy"') : `<span>${e(sp.ime)}</span>`;
      const povezava = celaPovezava(sp.povezava);
      kos.push(povezava ? `<a href="${e(povezava)}" target="_blank" rel="noopener">${logoHtml}</a>` : `<div>${logoHtml}</div>`);
    }
    htmlSponzorji = `
<section id="sponzorji" class="razdelek %%B%%">
  <div class="container">
    ${h2(sponzorjiVsebina.naslov || 'Sponzorji in podporniki')}
    ${sponzorjiVsebina.uvod ? `<p>${e(sponzorjiVsebina.uvod)}</p>` : ''}
    <div class="sponzorji">${kos.join('')}</div>
  </div>
</section>`;
  }

  const tel = stran.telefon ? `+386${stran.telefon.replace(/\D/g, '').replace(/^0/, '')}` : '';
  const lat = stran.zemljevid_lat, lon = stran.zemljevid_lon;
  // povezava »Odpri zemljevid« vodi v Google Zemljevide (kot na uradni strani); vgrajeni zemljevid je OpenStreetMap (brez Googlovih piškotkov)
  const zemljevid = stran.zemljevid_povezava || (lat ? `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lon}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stran.naslov)}`);

  // meni v glavi: povezave do razdelkov, ki so na strani, in ikone omrežij na desni
  const meni = [
    pokaziAktualno && ['#aktualno', 'Aktualno'],
    ['#o-nas', 'O nas'],
    galerija.length && ['#galerija', 'Galerija'],
    htmlObjave && ['#druzbena', naslovDruzbena],
    pokaziSolo && ['#sola', 'Glasbena šola'],
    htmlSponzorji && ['#sponzorji', 'Sponzorji'],
    ['#kontakt', 'Kontakt'],
  ].filter(Boolean);
  const ikoneGlava = [...omrezja.map(([n, u, i]) => [n, u, i, true]), ...(stran.eposta ? [['E-pošta', `mailto:${stran.eposta}`, 'eposta', false]] : [])]
    .map(([n, u, i, zunaj]) => `<a href="${e(u)}"${zunaj ? ' target="_blank" rel="noopener"' : ''} aria-label="${n}">${ikona(i)}</a>`).join('');
  const zemljevidVgrajen = lat ? `https://www.openstreetmap.org/export/embed.html?bbox=${(lon - 0.001).toFixed(5)}%2C${(lat - 0.0007).toFixed(5)}%2C${(lon + 0.001).toFixed(5)}%2C${(lat + 0.0007).toFixed(5)}&layer=mapnik&marker=${lat}%2C${lon}` : '';

  const osnova = stran.spletni_naslov.replace(/\/$/, '') + '/';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: 'Godba Vodice',
    alternateName: 'Godbeno društvo Vodice',
    description: stran.opis_za_deljenje,
    url: osnova,
    foundingDate: '1922',
    ...(ogSlika ? { image: ogSlika } : {}),
    ...(tel ? { telephone: tel } : {}),
    ...(stran.eposta ? { email: stran.eposta } : {}),
    address: { '@type': 'PostalAddress', streetAddress: 'Kopitarjev trg 1', postalCode: '1217', addressLocality: 'Vodice', addressCountry: 'SI' },
    ...(lat ? { geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lon } } : {}),
    sameAs: [stran.facebook, stran.instagram].filter(Boolean),
  };

  const hrbet = `<!doctype html>
<html lang="sl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${TESTNA ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<title>Godba Vodice: pihalni orkester od leta 1922</title>
<meta name="description" content="${e(stran.opis_za_deljenje)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="sl_SI">
<meta property="og:site_name" content="Godba Vodice">
<meta property="og:title" content="Godba Vodice">
<meta property="og:description" content="${e(stran.opis_za_deljenje)}">
<meta property="og:url" content="${e(stran.spletni_naslov)}">
${ogSlika ? `<meta property="og:image" content="${ogSlika}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">` : ''}
${TESTNA ? '' : `<link rel="canonical" href="${e(osnova)}">
`}<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
<link rel="icon" href="ikona.png">
<link rel="stylesheet" href="stil.css?v=${cssV}">
</head>
<body>

<header class="glava glava-n${Math.min(Math.max(meni.length, 4), 6)}">
  <div class="container glava-notranjost">
    <a class="glava-logo" href="#vrh">${logo ? img(logo, 'Godba Vodice 1922', '', '') : 'Godba Vodice'}</a>
    <nav aria-label="Glavni meni">${meni.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
    ${ikoneGlava ? `<div class="glava-ikone">${ikoneGlava}</div>` : ''}
  </div>
</header>

<main>
<section id="vrh" class="vrh na-temnem">
  <div class="container vrh-notranjost">
    <div class="vrh-besedilo">
      <h1>Godba<br>Vodice</h1>
      <div class="gumbi">
        <a class="gumb gumb-velik" href="#kontakt">Kontakt</a>
        ${pokaziAktualno ? '<a class="gumb gumb-obroba" href="#aktualno">Naslednji koncert</a>' : ''}
      </div>
    </div>
  </div>
  <div class="vrh-slika">${img(naslovna, stran.naslovna_opis, '(min-width: 960px) 75vw, 100vw', ' fetchpriority="high"')}</div>
</section>
${htmlAktualno}
<section id="o-nas" class="razdelek %%B%%${oNasSlika ? ' s-podlago podlaga-desno' : ''}"${oNasSlika ? ` style="--podlaga: url('${oNasSlika.src}')"` : ''}>
  <div class="container o-nas">
    ${h2('O nas')}
    <div class="o-nas-besedilo">
      ${odstavki(stran.o_nas)}
      ${stran.o_nas_vec ? `<details class="vec"><summary>Preberi več</summary><div class="vec-besedilo">${odstavki(stran.o_nas_vec)}</div></details>` : ''}
    </div>
  </div>
</section>
${htmlGalerija}${htmlObjave}${htmlSola}${htmlSponzorji}
</main>

<footer id="kontakt" class="kontakt">
  <div class="container">
    <div class="kontakt-mreza">
      <div class="kontakt-glava">
        <h2>Kontakt</h2>
        <a class="gumb" href="mailto:${e(stran.eposta)}">Pišite nam</a>
      </div>
      <dl class="kontakt-podatki">
        <div><dt>${ikona('naslov')}Naslov</dt><dd>${e(stran.naslov)}<br><a class="manjse" href="${e(zemljevid)}" target="_blank" rel="noopener">Odpri v Google Zemljevidih</a></dd></div>
        ${tel ? `<div><dt>${ikona('telefon')}Telefon</dt><dd><a href="tel:${tel}">${e(stran.telefon)}</a></dd></div>` : ''}
        <div><dt>${ikona('eposta')}E-pošta</dt><dd><a href="mailto:${e(stran.eposta)}">${e(stran.eposta)}</a></dd></div>
        ${omrezja.length ? `<div><dt>${ikona('facebook')}Spremljajte nas</dt><dd class="omrezja">${omrezja.map(([n, u]) => `<a href="${e(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</dd></div>` : ''}
      </dl>
      ${zemljevidVgrajen ? `<div class="kontakt-zemljevid"><iframe src="${e(zemljevidVgrajen)}" title="Zemljevid: ${e(stran.naslov)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ''}
    </div>
    <div class="noga"><span>© Godbeno društvo Vodice</span></div>
  </div>
</footer>

<dialog class="povecava" aria-label="Povečana slika">
  <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">
  <button class="povecava-zapri" aria-label="Zapri"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <button class="povecava-nazaj" aria-label="Prejšnja slika"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
  <button class="povecava-naprej" aria-label="Naslednja slika"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
</dialog>
<script src="stran.js?v=${jsV}" defer></script>
</body>
</html>
`;
  // izmenični ozadji razdelkov (bela / siva), glede na to, kateri razdelki so vklopljeni
  let n = 0;
  const html = hrbet.replace(/%%([BT])%%/g, (_, v) => (v === 'T' ? ((n = 0), 'razdelek-temen') : (n++ % 2 ? 'razdelek-siv' : '')));
  await fs.writeFile(path.join(IZHOD, 'index.html'), html);
  await fs.writeFile(path.join(IZHOD, '.nojekyll'), '');
  if (TESTNA) await fs.writeFile(path.join(IZHOD, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  else {
    await fs.writeFile(path.join(IZHOD, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${osnova}sitemap.xml\n`);
    await fs.writeFile(path.join(IZHOD, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${osnova}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
  }
  console.log(`Stran zgrajena v _site/ (${narejene.size} slik).`);
}

// Pisave Barlow so na strežniku strani (brez klicev na Google).
async function kopirajPisave() {
  const cilj = path.join(IZHOD, 'pisave');
  await fs.mkdir(cilj, { recursive: true });
  const nabor = [['barlow', [400, 600]], ['barlow-condensed', [700]]];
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
        css += `@font-face{font-family:'${druzina}';font-style:normal;font-weight:${d};font-display:swap;src:url(pisave/${f}) format('woff2');unicode-range:${obseg}}\n`;
      }
    }
  }
  return css;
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
