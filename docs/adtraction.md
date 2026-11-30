# Pentulaskurin kumppanuusmarkkinointi

## Peten Koiratarvike

Ensimmäinen kokeilu käyttää nykyisiä ostopäätöksen paikkoja. Ruokalaskurin tuloksesta voi avata juuri laskennassa valitun tuotteen kauppasivun. Pennun hankintaopas voi linkittää pennun tarvikekategoriaan. Ruokalaskuri käyttää samoja valmistajan annostaulukoita ja tuotejärjestystä kaikille kävijöille.

Peten ohjelmahakemus lähetettiin Pentulaskurin nykyiselle Adtraction-kanavalle 30.11.2026. Kun ohjelma on hyväksytty, luo kanavan linkkigeneraattorissa pitkä Adtraction-linkki jokaiseen käyttöönotettavaan kohteeseen. Kohteet ja niiden tunnisteet löytyvät tiedostosta `src/features/affiliate/links.ts`. Laita EPI 1 -kenttään käyttökohteen nimi, esimerkiksi `ruokalaskuri` tai `hankintaopas`. Käytä EPI-tunnisteita sijoittelun tunnistamiseen.

1. Tarkista ohjelman voimassaolo, verkkojulkaisun sallittavuus ja linkin lopullinen kohdesivu.
2. Lisää tarkistetut pitkät linkit Vercelin tuotannon `VITE_ADTRACTION_LINKS`-muuttujaan. Arvo on JSON-objekti, jonka avaimet löytyvät tiedostosta `src/features/affiliate/links.ts` ja arvot ovat Adtractionin generoimia linkkejä. Säilytä samalla muiden ohjelmien voimassa olevat linkit.
3. Julkaise uudelleen. Tarkista tuotannossa suora linkki ennen suostumusta, seurantalinkki suostumuksen jälkeen, Mainoslinkki-merkintä, kohdesivu ja suostumuksen peruminen. Jos ohjelma päättyy tai tuotesivu muuttuu, poista vastaava asetus ja julkaise uudelleen.

Salli Adtraction-seuranta ja suora kauppalinkki ovat samanarvoisia valintoja. Mainostajan nimi ja Mainoslinkki näkyvät seurantalinkin tekstissä. Kauppaan voi siirtyä myös suoralla linkillä. Seuranta alkaa klikkauksesta, ja valinnan voi perua evästeasetuksista.

## Icebug FI ja Partioaitta

Hakemukset lähetettiin Pentulaskurin Adtraction-kanavalle 30.11.2026. Ohjelmakorteissa Icebug FI:n provisio oli 8 % ja seuranta-aika 30 päivää. Partioaitan provisio oli 5,40 % ja seuranta-aika 14 päivää. Tarkista molemmat ohjelmakortit uudelleen käyttöönotossa.

[Talvilenkille ja lähiretkelle koiran kanssa](https://www.pentulaskuri.com/guides/koiran-talviulkoilu) käyttää Partioaitan hyväksyttyä ohjelmaa. Talvilenkin näkyvyysohjeen yhteydessä on [otsalamppujen valikoima](https://www.partioaitta.fi/varusteet/valaisimet/otsalamput/) ja lähiretken pakkausohjeen yhteydessä [termospullojen valikoima](https://www.partioaitta.fi/varusteet/retkiruokailu/termokset/termospullot/).

Partioaitan asetusavaimet ovat `partioaitta_headlamps` ja `partioaitta_thermos`. Ohjelman linkkigeneraattori käyttää osoitetta `https://in.partioaitta.fi/t/t` ja sijoittelutunnisteita `talvilenkki` ja `lahiretki`. Tarkista, että pitkä seurantalinkki osoittaa täsmälleen oppaan suoraan kauppalinkkiin. Seurantalinkin tekstissä näkyvät Mainoslinkki ja Partioaitta.

Icebug FI sopii nastakävelykenkiin liukkaalla lenkkitiellä. Tarkista Suomen nastakävelykenkien kohdesivu ja toimitus Suomeen, kun ohjelma hyväksyy kanavan.

## Ensimmäisen kuukauden mittaus

Vertaa ruokalaskurin tuloksista kauppaan siirtymisiä laskentojen määrään. GA4:n `partner_shop_click` käyttää vain sijoittelua, kauppaa ja linkkityyppiä. Partioaitan sijoittelut ovat `winter_walk` ja `day_trip`. Mittaus edellyttää analytiikkasuostumusta. Adtractionissa vertaa sijoittelujen klikkejä, hyväksyttyjä myyntejä ja komissiota EPI-tunnisteilla. GA4- ja Adtraction-luvut kuvaavat eri käyttäjäjoukkoja. Tarkista myös, säilyykö ruoka-annoksen laskennan valmistumisaste.

## Puhenapit

Ludon puhenappisivulla on kuva napeista ja lyhyt video Frodosta. Ludo käyttää Hunger for Words -nappeja, joten ensimmäinen yhteydenotto kannattaa osoittaa kyseiselle brändille. Kysy, hyvitetäänkö Suomeen toimitettujen tuotteiden myynti ja onko suomalaiselle verkkosivulle omaa linkkiä tai koodia. Kysy tarvittaessa valmistajan suosittelemasta jälleenmyyjästä. FluentPetin Guide-ohjelma on vaihtoehto, jos FluentPetin nappeja tai HexTiles-alustaa otetaan käyttöön ja hakemuksen videovaatimukset täyttyvät.

> Hi Hunger for Words team,
>
> I run Pentulaskuri, a Finnish website for dog owners. My Australian Labradoodle Ludo uses Hunger for Words buttons regularly. I’ve published a Finnish guide with a photo of our setup and a short clip of my other dog, Frodo, using a food button.
>
> Would you be open to partnering on this guide? I’m looking for an affiliate link or code that earns commission on orders delivered to Finland. If you work through an EU retailer, I’d also be interested in the best local partner to contact.
>
> The guide is at https://www.pentulaskuri.com/guides/koiran-puhenapit.
>
> Best, Mette

Lähteet

- [Adtractionin ohje seurantalinkkeihin](https://help.adtraction.com/en/articles/1563592-how-to-create-tracking-links)
- [Adtractionin EPI-ohje](https://help.adtraction.com/en/articles/1563109-get-started-with-epi)
- [Adtractionin tiedonsiirtosopimus](https://adtraction.com/exhibit-2-data-transfer-agreement/)
- [KKV:n ohje mainoslinkkien merkitsemiseen](https://www.kkv.fi/kuluttaja-asiat/tietoa-ja-ohjeita-yrityksille/kuluttaja-asiamiehen-linjaukset/vaikuttajamarkkinointi-sosiaalisessa-mediassa/)
- [FluentPet Guide -ohjelma](https://support.fluent.pet/about/guide-program/)
- [Hunger for Words -yhteydenottolomake](https://www.hungerforwords.com/contact/)
