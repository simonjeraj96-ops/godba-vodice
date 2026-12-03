# Navodila za urejanje strani Godbe Vodice

Stran je preprosta: besedila so v mapi `vsebina/`, fotografije v mapi `slike/`. Kode ni treba spreminjati.
Vse urejate v brskalniku prek **Pages CMS**: https://app.pagescms.org (prijava z GitHub računom, izberete repozitorij strani).
Ko shranite spremembo, se testna stran v 1 do 2 minutah sama posodobi: https://simonjeraj96-ops.github.io/godba-vodice/ (skrita pred Googlom).

**Kazalo**

1. [Stikala: Aktualno, Glasbena šola, Sponzorji](#1-stikala-aktualno-glasbena-šola-sponzorji)
2. [Fotografije: dodajanje, zamenjava, brisanje](#2-fotografije-dodajanje-zamenjava-brisanje)
3. [Opisi fotografij (besedilo ob slikah)](#3-opisi-fotografij-besedilo-ob-slikah)
4. [Razdelek Glasbena šola](#4-razdelek-glasbena-šola)
5. [Razdelek Sponzorji](#5-razdelek-sponzorji)
6. [Aktualno (koncert)](#6-aktualno-koncert)
7. [Druga besedila, kontakt, zemljevid](#7-druga-besedila-kontakt-zemljevid)
8. [Kako stran pride na strežnik (Neoserv)](#8-kako-stran-pride-na-strežnik-neoserv)
9. [Za tehnično osebo](#9-za-tehnično-osebo)

---

## 1. Stikala: Aktualno, Glasbena šola, Sponzorji

Trije razdelki so že pripravljeni: Aktualno stoji takoj pod naslovno fotografijo, Glasbena šola in Sponzorji pa pred Kontaktom. Vsak ima stikalo **Prikaži razdelek**. Ko ga vklopite, se razdelek pokaže na strani **in** se samodejno doda v zgornjo lepljivo vrstico. Ko ga izklopite, izgine tudi iz vrstice.

| Kaj | Pages CMS | Kdaj vklopiti |
|---|---|---|
| Aktualno (koncert) | **Aktualno (koncert)** | ko je napovedan koncert; po koncertu izklopite |
| Glasbena šola | **Godbena glasbena šola** | v času vpisa |
| Sponzorji | **Sponzorji in podporniki** | ko imate seznam sponzorjev |

Postopek: Pages CMS → izberete razdelek → stikalo **Prikaži razdelek** → **Save**.

Priporočilo: naj bosta Glasbena šola in Sponzorji vklopljena ločeno (ne oba hkrati). Če so vklopljeni vsi trije izbirni razdelki, je v vrstici sedem povezav; na ožjih zaslonih se vrstica takrat zlomi v dve vrstici. Deluje, a je manj pregledno.

---

## 2. Fotografije: dodajanje, zamenjava, brisanje

**Kje so slike:** v mapi `slike/`. V Pages CMS jih izbirate pri poljih s slikami (npr. Galerija, Velika fotografija na vrhu).

**Zamenjaj fotografijo, ki je že na strani**
1. Pages CMS → ustrezen razdelek (npr. **Galerija** ali **Splošno**).
2. Kliknite na sliko → **izberite novo ali naložite novo** fotografijo.
3. Posodobite **opis** slike (glejte poglavje 3).
4. **Save**.

**Dodaj fotografijo v galerijo:** Pages CMS → **Galerija** → **Add an entry** → naložite fotografijo → napišite opis → **Save**.
**Odstrani:** pri vnosu kliknite koš → **Save**. Datoteka ostane v mapi `slike/` (na strani je ni več); po želji jo izbrišete v zavihku z mediji.
**Vrstni red:** vnose povlecite gor/dol. Prva fotografija v galeriji je velika, zgoraj levo.

**Kakšne fotografije**
- Oblika: JPG, PNG, WebP, GIF ali SVG. Fotografije iz iPhona v obliki HEIC pretvorite v JPG (v nastavitvah kamere izberite najbolj združljivo obliko); HEIC stran ne more prikazati in je preskoči.
- Velikost: najbolje do približno 5 MB. Stran iz vsake slike sama naredi manjše različice, zato hitrost ni odvisna od tega, kako veliko sliko naložite.
- **Velika fotografija na vrhu:** široka (ležeča) fotografija, vsaj 2400 px široka, brez pomembnih podrobnosti ob robovih (na telefonu se obreže).
- **Galerija:** v mreži se slike obrežejo na enako obliko, ob kliku se odprejo cele. Za prvo (veliko) sliko izberite ležečo fotografijo.
- **Ozadje pri O nas in Sledite nam:** zelo svetla črno-bela fotografija, razblini se proti besedilu; najbolje deluje široka fotografija godbe.

---

## 3. Opisi fotografij (besedilo ob slikah)

Opis je kratko besedilo, ki pove, kaj je na sliki. Berejo ga bralniki zaslona (za slepe in slabovidne), uporabljajo ga iskalniki (tudi Google slike), vidi pa se tudi, če se slika ne naloži. **Na sami strani ob sliki se ne izpiše.** Če bi radi vidno podnapisno besedilo ob povečani sliki, povejte in ga dodamo.

**Kje vpišete opis**

| Slika | Kje | Polje |
|---|---|---|
| Fotografija v galeriji | **Galerija** | **Kratek opis (kaj je na sliki)**, pri vsaki sliki posebej |
| Velika fotografija na vrhu | **Splošno** | **Opis velike fotografije** |
| Dodatne slike z objav | **Sledite nam** | **Kratek opis** |
| Plakat pri Aktualno | | samodejno: »Plakat: « in naslov koncerta (zato naslov dobro napišite) |
| Letak pri Glasbeni šoli | | samodejno naslov razdelka; pomembne podatke z letaka (datum, kraj, rok) vpišite tudi v **Opis** razdelka kot navadno besedilo |
| Logotip sponzorja | **Sponzorji in podporniki** | polje **Ime** |
| Prosojni fotografiji v ozadju | | opisa ni treba pisati (sta samo okras) |

**Kako napišete dober opis**
- Napišite, kaj je na sliki, tako kot bi jo opisali nekomu po telefonu: kdo, kje, kdaj. Primer: »Godba Vodice v sprevodu na prazniku češenj 2025« ali »Dirigent Igor Dajčman pred godbo med koncertom v cerkvi sv. Marjete«.
- Dolžina: ena krajša poved, približno 5 do 15 besed.
- Ne začnite z »Slika« ali »Fotografija«, bralnik to že pove sam.
- Vsaka slika naj ima svoj opis. Ponavljajoče »Godba Vodice, marec 2025« pri vseh slikah ni uporabno (tako so zdaj nastavljeni začasni opisi, ki jih zamenjajte).
- Če na sliki ni nič pomembnega (samo okras), ostane opis lahko kratek ali prazen. To velja samo za okrasne slike.

---

## 4. Razdelek Glasbena šola

Pages CMS → **Godbena glasbena šola**.

| Polje | Kaj vpišete |
|---|---|
| **Prikaži razdelek** | stikalo za vklop in izklop |
| **Naslov** | npr. »Vpis v Godbeno glasbeno šolo« |
| **Opis** | besedilo; prazna vrstica = nov odstavek; e-pošta in spletni naslovi postanejo povezave sami |
| **Letak ali slika** | naložite letak (slika) |
| **Gumb – besedilo** in **povezava** | neobvezno, npr. »Več informacij« in povezava na prijavo; če je prazno, gumba ni |

Pod besedilom je vedno še gumb **Pišite nam za vpis** (odpre e-pošto na naslov društva).

**Pozor:** vpisano besedilo je iz prejšnjega vpisa (omenja rok 22. 9. 2025) in letak je star. Pred vklopom zamenjajte besedilo in letak, sicer bo na strani star rok.

Ko je razdelek vklopljen, se v zgornji vrstici pojavi povezava **Glasbena šola**.

---

## 5. Razdelek Sponzorji

Pages CMS → **Sponzorji in podporniki**.

| Polje | Kaj vpišete |
|---|---|
| **Prikaži razdelek** | stikalo za vklop in izklop |
| **Naslov razdelka** | zdaj »Sponzorji in podporniki« |
| **Uvodni stavek** | zdaj »Za podporo pri delovanju godbe se iskreno zahvaljujemo:«; če ga izpraznite, ga ni |
| **Sponzorji** | seznam; en vnos na sponzorja (**Add an entry**) |

Vnos sponzorja:
- **Ime**: ime podjetja ali društva. Če logotip manjka, se pokaže samo ime. Če logotip je, ga bralnik zaslona prebere kot to ime.
- **Logotip**: naložite sliko (priporočeno PNG ali SVG na beli ali prosojni podlagi, vodoravna oblika).
- **Spletna stran** (neobvezno): če jo vpišete, je logotip povezava (odpre se v novem zavihku). Če vpišete samo `www.firma.si`, stran sama doda `https://`.

Razdelek se pokaže samo, če je stikalo vklopljeno **in** je v seznamu vsaj en sponzor. Če je stikalo vklopljeno, seznam pa prazen, se ne zgodi nič (v dnevniku gradnje je opozorilo). Ko je razdelek viden, se v zgornji vrstici pojavi povezava **Sponzorji**.

---

## 6. Aktualno (koncert)

Pages CMS → **Aktualno (koncert)**: popravite naslov, kdaj, kje, vstopnice in opis, pri **Plakat** naložite nov plakat, neobvezno še **Sedežni red** (slika) in dodaten gumb. Vklopite **Prikaži razdelek**. Po koncertu ga izklopite. Ko je razdelek vklopljen, se v vrstici pojavi **Aktualno** in na začetku strani gumb **Naslednji koncert**.

---

## 7. Druga besedila, kontakt, zemljevid

**O nas:** Pages CMS → **Splošno** → **O nas**. Prazna vrstica pomeni nov odstavek. Podaljšek za »Preberi več« je v polju **O nas – podaljšek**. (V besedilu je omenjeno, da je dirigent vodil godbo »pred šestindvajsetimi leti«; to število se z leti spreminja, zato ga občasno preverite.)

**Sledite nam:** Pages CMS → **Sledite nam**.
- **Naslov razdelka** je hkrati povezava v zgornji vrstici (prazno = »Sledite nam«).
- Stikalo **Pokaži okno z objavami s Facebooka** vklopi ali izklopi okno z objavami.
- Povezave do Facebooka, Instagrama in YouTuba so v **Splošno**; YouTube prazno = gumba ni.
- Na telefonu in ožjih zaslonih (pod 960 px) je Facebook okno zaklenjeno, da stran lahko drsate mimo njega; dotik ga odklene, dotik zunaj okna ga spet zaklene.

**Ozadji:** pri O nas v **Splošno**, pri Sledite nam v **Sledite nam**; polje s sliko izpraznite, če ozadja ne želite.

**Naslovna fotografija, kontakt, telefon, e-pošta:** Pages CMS → **Splošno**.

**Zemljevid:** oznaka stoji na vhodu. Premaknete jo v **Splošno** (zemljepisna širina in dolžina). Koordinate dobite na openstreetmap.org: desni klik na točko → »Pokaži naslov«. Gumb »Odpri v Google Zemljevidih« odpre isto točko, razen če v polju »Povezava do Google Zemljevidov« vpišete svojo povezavo.

---

## 8. Kako stran pride na strežnik (Neoserv)

Stran se na strežnik nalaga **samodejno iz GitHuba**: vsakič, ko shranite spremembo v Pages CMS, jo GitHub zgradi, objavi na testno stran in (če ste to nastavili) naloži na Neoserv prek FTP. Nastavitev naredite enkrat.

**Kako poteka prehod brez izpada**
Nova stran se naloži v isto mapo kot WordPress (`public_html`). Nobena njena datoteka nima enakega imena kot WordPressove, zato WordPress ostane nedotaknjen in deluje naprej. Za preklop zadostuje ena vrstica v datoteki `.htaccess`: strežniku pove, naj na naslovu godba-vodice.si prikaže `index.html` (novo stran) namesto `index.php` (WordPress). Če gre kaj narobe, vrstico izbrišete in čez nekaj sekund je spet viden WordPress.

**Pomembno**
- Brez nastavitve spodaj se na Neoserv **ne naloži nič**. Na živo stran in na pošto (info@godba-vodice.si) to ne vpliva.
- Najprej stran preizkusite v mapi `nova` (https://godba-vodice.si/nova/), šele nato preklopite.
- Samodejno nalaganje izbriše le datoteke, ki jih je predhodno naložilo samo, zato WordPressovih datotek ne izbriše.
- Poštnih nastavitev in zapisov MX ne spreminjajte.

### A. Varnostna kopija WordPressa (pred vsem drugim)
1. Prijavite se v cPanel.
2. **Files** (Datoteke) → **Backup** (Varnostna kopija) → **Download a Full Account Backup** (Prenesi celotno varnostno kopijo računa).
3. Pri **Backup Destination** (Cilj) izberite **Home Directory** (Domača mapa). Vpišete lahko e-pošto za obvestilo. Kliknite **Generate Backup**.
4. Ko je kopija narejena, je na seznamu datoteka `backup-…tar.gz`. Shranjena je v domači mapi računa, zunaj `public_html`, zato s spleta ni dostopna. Vsebuje datoteke, bazo WordPressa in pošto.
5. Kopija zaseda prostor na strežniku. Če ga zmanjka, jo prenesite na računalnik in jo na strežniku izbrišite.
6. Če v cPanelu vidite tudi **JetBackup**, Neoserv že sam dela redne kopije; tam lahko obnovite tudi posamezne datoteke.

### B. FTP račun v cPanelu (Neoserv)
1. **Files** → **FTP Accounts** (FTP računi) → **Add FTP Account**.
2. Vpišite uporabniško ime (npr. `objava`) in močno geslo (uporabite generator gesel in geslo shranite).
3. V polju **Directory** (Imenik) izbrišite predlagano pot in vpišite samo `public_html`. Omejitev prostora (Quota): **Unlimited**.
4. Kliknite **Create FTP Account**. Pri novem računu odprite **Configure FTP Client** (nastavitve FTP odjemalca) in si zapišite **FTP Username** (celotno, npr. `objava@godba-vodice.si`) in **FTP Server**.

### C. Nastavitve v GitHubu
Repozitorij → **Settings** → **Secrets and variables** → **Actions**.

Zavihek **Secrets** → **New repository secret** (trikrat):

| Ime | Vrednost |
|---|---|
| `FTP_STREZNIK` | FTP Server iz točke B.4 |
| `FTP_UPORABNIK` | FTP Username iz točke B.4 (celotno, z `@godba-vodice.si`) |
| `FTP_GESLO` | geslo FTP računa |

Zavihek **Variables** → **New repository variable**:

| Ime | Vrednost za preizkus | Vrednost ob prehodu |
|---|---|---|
| `FTP_MAPA` | `nova/` | `./` |
| `FTP_TESTNA` | `1` (testna različica, skrita pred Googlom) | spremenljivko **izbrišite** |

Brez spremenljivke `FTP_MAPA` se na Neoserv ne naloži nič; to je varovalka.

### D. Preizkus na strežniku (WordPress ostane, kot je)
1. Nastavite `FTP_MAPA` = `nova/` in `FTP_TESTNA` = `1`.
2. Repozitorij → zavihek **Actions** → **Zgradi in objavi** → **Run workflow**.
3. Počakajte nekaj minut. Zelena kljukica pomeni, da je stran naložena. Rdeč križec: kliknite na zagon in preberite napako (pogosto: napačno geslo ali uporabniško ime).
4. Odprite https://godba-vodice.si/nova/: tam je nova stran (testna, skrita pred Googlom). Na https://godba-vodice.si/ je še vedno WordPress.
5. Če javi napako o potrdilu (certificate), preverite, ali je `FTP_STREZNIK` točno tisti, ki ga cPanel pokaže pri **Configure FTP Client**.

### E. Prehod na novo stran
1. Preverite, da varnostna kopija iz točke A obstaja.
2. V GitHubu nastavite `FTP_MAPA` = `./` in **izbrišite** spremenljivko `FTP_TESTNA`.
3. **Run workflow** in počakajte zeleno kljukico. Nova stran je zdaj v `public_html` poleg WordPressa.
4. Odprite https://godba-vodice.si/ in osvežite s **Ctrl + F5**.
   - Če že kaže novo stran, strežnik sam daje prednost `index.html`; prehod je narejen. Korak 5 vseeno naredite, da je pravilo zapisano.
   - Če kaže WordPress, nadaljujte s korakom 5.
5. cPanel → **File Manager** → mapa `public_html` → desno zgoraj **Settings** → kljukica **Show Hidden Files (dotfiles)** → Save. Desni klik na `.htaccess` → **Edit**. Celotno vsebino najprej skopirajte v beležko (rezervna kopija). Nato na **čisto prvo vrstico**, nad vse ostalo, dodajte:
   ```
   DirectoryIndex index.html index.php
   ```
   Kliknite **Save Changes**.
6. Odprite https://godba-vodice.si/ (Ctrl + F5): prikaže se nova stran. Preverite še na telefonu ter naslova https://godba-vodice.si/robots.txt (vsebuje `Allow: /`) in https://godba-vodice.si/sitemap.xml.
7. Izbrišite testno mapo: File Manager → `public_html` → `nova` → **Delete**.

**Če gre kaj narobe:** v `.htaccess` izbrišite vrstico `DirectoryIndex index.html index.php` in shranite. Če je strežnik novo stran prikazal že sam (korak 4), v `public_html` preimenujte še `index.html` v `index-nova.html`. Na naslovu je spet WordPress.

### F. Po prehodu
- **Sitemap v Google Search Console:**
  1. Odprite https://search.google.com/search-console in se prijavite z Googlovim računom godbe.
  2. **Dodaj lastnost** → **Predpona URL-ja** → vpišite `https://godba-vodice.si/` → Nadaljuj.
  3. Pri preverjanju izberite **Datoteka HTML**: prenesite datoteko `google….html`, jo prek File Managerja naložite v `public_html` in kliknite **Preveri**. Datoteke ne brišite; samodejno nalaganje je ne bo izbrisalo.
  4. Levo **Zemljevidi spletnih mest** (Sitemaps) → vpišite `sitemap.xml` → **Pošlji**. Google stran nato v nekaj dneh ali tednih znova pregleda.
- **WordPress** ostane v mapi `public_html`, a na naslovu godba-vodice.si ni več viden. Teče na zastareli različici PHP 7.4, zato ga je dobro po nekaj tednih, ko je jasno, da nova stran deluje, odstraniti (varnostna kopija iz točke A ostane).

### G. Ročno nalaganje (če avtomatika ne gre)
1. Na računalniku v mapi strani zaženite `npm run zgradi` (za testno različico prej v ukazni vrstici: `set TESTNA=1`).
2. Vsebino mape `_site` (ne same mape) naložite v ciljno mapo prek cPanel **File Manager** → **Upload** (ali z odjemalcem FileZilla prek FTPS).

---

## 9. Za tehnično osebo

- Gradnja: `npm install`, nato `npm run zgradi` (rezultat v `_site/`). Predogled: dvoklik na `predogled.bat` ali `npm run predogled` → http://localhost:8080. `TESTNA=1` doda `noindex` in prepove iskalnike.
- Barve in pisave so v `oblika/tokens.css`, izgled v `oblika/stil.css`, skripta v `oblika/stran.js`.
- Objava: `.github/workflows/objavi.yml`. Ob vsaki spremembi na veji `main`: (1) zgradi stran, (2) objavi testno različico na GitHub Pages, (3) naloži na Neoserv prek FTP **samo če** je nastavljena spremenljivka `FTP_MAPA`. Spremenljivka `FTP_TESTNA=1` poskrbi, da je tudi naložena različica testna.
- Povezavi do `stil.css` in `stran.js` nosita številko različice, zato brskalnik po objavi ne uporabi stare oblike iz predpomnilnika.
- Slike, ki jih ni mogoče prebrati ali manjkajo, gradnje ne prekinejo; v dnevniku je opozorilo.
- Prehod: nova stran se naloži v `public_html` poleg WordPressa (imena datotek se ne prekrivajo). Preklop naredi vrstica `DirectoryIndex index.html index.php` na vrhu `.htaccess`. FTP-Deploy-Action briše samo datoteke iz svojega `.ftp-deploy-sync-state.json`, zato WordPressa ne zbriše.
