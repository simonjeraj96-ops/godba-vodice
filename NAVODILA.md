# Navodila za urejanje strani Godbe Vodice

Vsa vsebina je v mapi `vsebina/` (besedila), slike pa v mapi `slike/`. Kode ni treba spreminjati.
Najlažje urejate v brskalniku prek **Pages CMS**: https://app.pagescms.org (prijava z GitHub računom, izberete repozitorij strani).
Ko shranite spremembo, se stran v 1–2 minutah sama posodobi.

## Prikaži ali skrij »Aktualno« oziroma »Glasbeno šolo«

Pages CMS → **Aktualno (koncert)** ali **Godbena glasbena šola** → stikalo **Prikaži razdelek** → Save.
Ko je razdelek skrit, izgine tudi iz menija (in gumb »Naslednji koncert« na vrhu).

## Nov koncert (vsako leto)

Pages CMS → **Aktualno (koncert)**: popravite naslov, kdaj, kje, vstopnice, opis; pri **Plakat** naložite nov plakat. Vklopite **Prikaži razdelek**. Po koncertu ga izklopite.

## Dodaj odstavek

Pages CMS → **Splošno** → polje **O nas**. Na koncu pustite eno prazno vrstico in napišite nov odstavek. Save.
(Enako velja za opis koncerta in šole: prazna vrstica = nov odstavek. Spletni naslovi in e-pošta postanejo povezave sami.)

## Zamenjaj galerijo

Pages CMS → **Galerija**.
- **Dodaj sliko:** »Add an entry« → izberite ali naložite fotografijo → napišite kratek opis (kaj je na sliki, npr. »Godba v sprevodu na prazniku češenj 2026«).
- **Odstrani sliko:** pri sliki kliknite koš.
- **Vrstni red:** povlecite vnose gor/dol. Prva slika je zgoraj levo.

Velikost fotografij ni pomembna – stran sama naredi manjše različice. Priporočilo: fotografije do ~5 MB.

## Sponzorji in objave z družbenih omrežij

Pages CMS → **Sponzorji** oziroma **Sledite nam**. Razdelek »Sledite nam« (gumbi do Facebooka, Instagrama in YouTuba ter okno z Facebook objavami) vklopite ali izklopite s stikalom »Pokaži okno z objavami s Facebooka«. Naslov razdelka (ki je tudi povezava v meniju zgoraj) spremenite v polju »Naslov razdelka« (prazno = »Sledite nam«). Seznam sponzorjev se pokaže šele, ko ni prazen.

## Prosojni fotografiji v ozadju (»O nas« in »Sledite nam«)

Pages CMS → **Splošno** (ozadje pri O nas) in **Sledite nam** (ozadje pri tem razdelku). Fotografija je zelo svetla in črno-bela, razblini se proti besedilu, zato opisa ni treba pisati. Če polje s sliko izpraznite, razdelek ostane brez nje. Najbolje deluje široka fotografija godbe.

## Zemljevid

Oznaka na zemljevidu stoji na vhodu. Premaknete jo v Pages CMS → **Splošno** (zemljepisna širina in dolžina). Koordinate dobite na openstreetmap.org: desni klik na točko, »Pokaži naslov«. Gumb »Odpri v Google Zemljevidih« odpre isto točko, razen če v polju »Povezava do Google Zemljevidov« vpišete svojo povezavo (npr. do Googlove kartice društva).

## Naslovna fotografija, kontakt, telefon

Pages CMS → **Splošno**.

---

## Za tehnično osebo

- Gradnja: `npm install`, nato `npm run zgradi` (rezultat v `_site/`). Predogled: dvoklik na `predogled.bat` ali `npm run predogled` → http://localhost:8080
- Barve so na vrhu datoteke `oblika/stil.css` (`--osnova`, `--poudarek`).
- Objava: `.github/workflows/objavi.yml` ob vsaki spremembi na veji `main` zgradi stran in jo objavi na GitHub Pages (testno).
- Neoserv (cPanel): v GitHubu pod *Settings → Secrets and variables → Actions* dodajte skrivnosti `FTP_STREZNIK`, `FTP_UPORABNIK`, `FTP_GESLO` in spremenljivko `FTP_MAPA` (npr. `/nova.godba-vodice.si/` za testno poddomeno ali `/public_html/` za živo stran; pot se mora končati z `/`). Brez `FTP_MAPA` se na Neoserv ne naloži nič.
- Pred prvim nalaganjem v `/public_html/` naredite varnostno kopijo WordPressa v cPanelu in se dogovorite, kdaj ga odstranite.
