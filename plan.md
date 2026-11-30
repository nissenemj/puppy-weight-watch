# Retki-ulkoiluoppaan toteutussuunnitelma

## Tavoite

Muutetaan Pentulaskurin ulkoiluopas tarinalliseksi `Retki`-kokemukseksi. Sisältö etenee neljän pysähdyksen kautta: keliin valmistautuminen, reppu, rauhallinen kulkeminen ja kotiinpaluu. Sivun visuaaliset elementit vaihtuvat ja liikkuvat lukijan etenemisen mukana ilman, että sisältö muuttuu vaikeaksi käyttää.

## Vaihtoehtoiset tyylisuunnat

- Editorial trail journal / retkipäiväkirja — 0.07
- Soft kinetic forest / pehmeä liikkuva metsä — 0.05
- Utility hiking manual / selkeä varusteopas — 0.08

Valittu suunta: **Editorial trail journal**.

### Design Movement

Humanmade-henkinen editorial scroll story: paljon tyhjää tilaa, iso serif-otsikko, yksi tarkka valokuva ja tarinaa kuljettava sticky-kuvitus. Liike on hidasta ja orgaanista, ei käyttöliittymätemppuilua.

### Core Principles

- Tarina näkyy rakenteessa: jokainen osio on yksi retken vaihe.
- Teksti pysyy ensisijaisena; liike vahvistaa muistijälkeä eikä piilota tietoa.
- Luonnollinen rytmi: vaalea paperipohja, metsänvihreä aksentti ja lämpimät aurinkosävyt.
- Saavutettavuus ensin: selkeä otsikkohierarkia, ankkurilinkit, liikettä vähentävä tila ja suuret kosketuskohteet.

### Color Philosophy

Nykyinen Pentulaskurin sinivihreä muste säilyy tekstissä ja navigaatiossa. Retkeä varten mukaan tulee sammaleen, hiekan ja aamunvalon sävyjä, jotka erottavat kokemuksen muusta tietopankista ilman brändirikkoa.

### Layout Paradigm

Kaksipalstainen vaellusreitti: vasemmalla pitkä lukupolku, oikealla sticky-retkikartta. Pienellä näytöllä kartta siirtyy osioiden yläpuolelle ja muuttuu vaakasuuntaiseksi tilannekortiksi.

### Signature Elements

- Pisteistä ja viivasta koostuva retkipolku, jonka pysähdykset täyttyvät aktiivisen osion mukana.
- Sticky-kortti, jossa aurinko, lehdet, tassunjäljet ja retken vaihe vaihtuvat tarinan mukana.
- Suuret, kevyesti epäsymmetriset paperipinnat tekstin ympärillä.

### Interaction Philosophy

Scroll on tärkein vuorovaikutus: aktiivinen kappale nostaa oman retkivaiheensa esiin. Yläosan ankkurit mahdollistavat suoran siirtymisen. Ulkoiset lähteet, kartta ja kumppanilinkit säilyvät tavallisina, ennakoitavina linkkeinä.

### Animation

Framer Motion tuo sisällön sisään rauhallisella fade-up-liikkeellä. Sticky-tilannekortin sisältö vaihtuu `AnimatePresence`-siirtymällä, polun pysähdykset täyttyvät aktiivisen osuuden mukaan ja koristeellinen aurinko kelluu hyvin hitaasti. `prefers-reduced-motion` poistaa jatkuvan liikkeen ja lyhentää siirtymät nollaan.

### Typography System

Nykyinen Georgia/serif-otsikkotyyli säilyy suurissa otsikoissa. Leipäteksti käyttää sivuston nykyistä sans-serif-pinoa. Otsikoissa tiivis riviväli ja lyhyt mitta, leipätekstissä noin 68 merkkiä/rivi.

### Brand Essence

Pentulaskuri tekee pennun arjesta seurattavaa ja lempeästi ohjattavaa — käytännöllinen, lämmin, utelias.

### Brand Voice

Otsikot puhuvat tekemisestä ja yhteisestä hetkestä: “Lähdetään pienelle retkelle.” CTA:t ovat konkreettisia: “Avaa koirametsäkartta” ja “Palaa tietopankkiin”.

### Wordmark & Logo

Nykyinen Pentulaskurin logo ja navigaatio säilyvät; Retki saa tunnisteekseen pienen reittipisteen ja numeroidut pysähdykset.

### Signature Brand Color

Pentulaskurin musteensininen `#233f50` säilyy omistettavana päävärinä. Retken oma sivuaksentti on sammaleenvihreä `#52745d`.

## Toteutus

- Korvaa nykyisen ulkoiluoppaan sisältö tarinallisella `Retki`-näkymällä nykyisessä `OutdoorDogGuide.tsx`-tiedostossa.
- Lisää kanoninen reitti `/guides/retki`; vanha `/guides/koiran-talviulkoilu` ohjaa siihen.
- Päivitä oppaiden listaus, SEO-sivutiedot, alias-reitit ja staattinen reittimanifesti.
- Lisää Retki-tyylit omaan `src/styles/retki.css`-tiedostoon ja tuo se vain Retki-sivulle.
- Säilytä nykyiset ulkoiset lähteet, kumppanilinkit, Partioaitta-banneri ja koirametsäkartta.
- Varmista tuotantobuild, sovelluksen TypeScript, lint ja uuden reitin HTTP/manifest-vastaus.

## Projektin rakenne

- `src/pages/OutdoorDogGuide.tsx`: Retki-sivun sisältö, tarinan aktiivinen vaihe ja liikkuva näyttämö.
- `src/styles/retki.css`: sivukohtainen editorial-layout, sticky-tilannekortti ja reduced-motion-säännöt.
- `src/router.tsx`: Retki-reitti ja vanhan osoitteen yhteensopiva uudelleenohjaus.
- `src/data/sitePages.json`: kanoninen SEO-sisältö ja alias-reitti.
- `public/manus-routes.json`: julkisten sivureittien koneellisesti luettava manifesti.
