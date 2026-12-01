# Pentulaskurin kumppanuusmarkkinointi

## Peten Koiratarvike

Ensimmäinen kokeilu käyttää nykyisiä ostopäätöksen paikkoja. Ruokalaskurin tuloksesta voi avata juuri laskennassa valitun tuotteen kauppasivun. Pennun hankintaoppaassa on yksi tarkistetun teräskupin tuotelinkki. Ruokalaskuri käyttää samoja valmistajan annostaulukoita ja tuotejärjestystä kaikille kävijöille.

Peten ohjelmahakemus lähetettiin Pentulaskurin nykyiselle Adtraction-kanavalle 30.11.2026. Kun ohjelma on hyväksytty, luo kanavan linkkigeneraattorissa pitkä Adtraction-linkki jokaiseen käyttöönotettavaan kohteeseen. Kohteet ja niiden tunnisteet löytyvät tiedostosta `src/features/affiliate/links.ts`. Laita EPI 1 -kenttään käyttökohteen nimi, esimerkiksi `ruokalaskuri` tai `hankintaopas`. Käytä EPI-tunnisteita sijoittelun tunnistamiseen.

1. Tarkista ohjelman voimassaolo, verkkojulkaisun sallittavuus ja linkin lopullinen kohdesivu.
2. Lisää tarkistetut pitkät linkit Vercelin tuotannon `VITE_ADTRACTION_LINKS`-muuttujaan. Arvo on JSON-objekti, jonka avaimet löytyvät tiedostosta `src/features/affiliate/links.ts` ja arvot ovat Adtractionin generoimia linkkejä. Säilytä samalla muiden ohjelmien voimassa olevat linkit.
3. Julkaise uudelleen. Tarkista tuotannossa suora linkki ennen suostumusta, seurantalinkki suostumuksen jälkeen, Mainoslinkki-merkintä, kohdesivu ja suostumuksen peruminen. Jos ohjelma päättyy tai tuotesivu muuttuu, poista vastaava asetus ja julkaise uudelleen.

Salli Adtraction-seuranta ja suora kauppalinkki ovat samanarvoisia valintoja. Mainostajan nimi ja Mainoslinkki näkyvät seurantalinkin tekstissä. Kauppaan voi siirtyä myös suoralla linkillä. Seuranta alkaa klikkauksesta, ja valinnan voi perua evästeasetuksista.

## Icebug FI ja Partioaitta

Hakemukset lähetettiin Pentulaskurin Adtraction-kanavalle 30.11.2026. Ohjelmakorteissa Icebug FI:n provisio oli 8 % ja seuranta-aika 30 päivää. Partioaitan provisio oli 5,40 % ja seuranta-aika 14 päivää. Tarkista molemmat ohjelmakortit uudelleen käyttöönotossa.

[Retkioppaassa](https://www.pentulaskuri.com/guides/retki) on kolme Partioaitan tuotekorttia pakkauslistan jälkeen sekä erikseen mitattava loppubanneri. Sivun alussa ja ostolinkkien yhteydessä kerrotaan mainostajasta.

Icebug FI sopii nastakävelykenkiin liukkaalla lenkkitiellä. Tarkista Suomen nastakävelykenkien kohdesivu ja toimitus Suomeen, kun ohjelma hyväksyy kanavan.

## Ruokaluettelon pakkauskuvat

`/guides/feeding` näyttää paikallisen pakkauskuvan ja mainostajan nimen vain tunnistetulle tuotteelle. Tarkista resepti, elämänvaihe, kuiva- tai märkäruoka sekä myytävän pakkauksen tuotetunnus Peten syötteestä. Luettelon EPI on `food_catalog` ja laskurin EPI on `food_result`. Suoran kauppalinkin saa auki myös ilman seurantasuostumusta.

Pakkausten hinnat tarkistaa palvelin osoitteessa `/api/peten-food-offers`. Tuotannon `PETEN_PRODUCT_FEED_URL` on Peten Adtraction-syöte. Suora pakkausosoite ja tuotetunnus tulevat samasta tiedostosta `src/features/affiliate/petenFoodPaths.json`. Palvelin vertaa syötteen tarjoushintaa saman varastossa olevan pakkauskoon tuotesivulla näkyvään myyntihintaan ja lukee kaupan ilmoittaman 30 päivän alimman hinnan. Tarjousmerkki edellyttää sitä alempaa hintaa. Muuten kortti voi näyttää pelkän vahvistetun hinnan. Hinta vanhenee tunnissa tai syötteen aiemmin ilmoittamana päättymishetkenä. Vercel tarkistaa hinnat päivittäin ja ensimmäinen sivukäynti välimuistin vanhennuttua päivittää tiedot.


## Ensimmäisen kuukauden mittaus

GA4:n tapahtuman `feeding_calculation_complete` parametri `partner_offer=shown` erottaa tulokset, joissa täsmälleen valitulle tuotteelle on tarjolla kauppalinkki. Edellytyksenä on analytiikkasuostumus. Seuraa rinnalla aloitettujen laskentojen valmistumista. `partner_shop_click` erottaa sijoittelun, kaupan ja suoran tai seurattavan linkin. Adtractionissa hyväksytyt tilaukset voi rajata EPI-arvoilla `food_result` ja `preparation_guide`. Käytä vain sijoittelutunnistetta. Laske hyväksytyt tilaukset EPI-arvolla `food_result` tuhatta GA4:n mittaamaa `partner_offer=shown`-tulosta kohden. Käytä samaa tarkastelujaksoa ja anna tilauksille aikaa vahvistua. Adtraction ja GA4 edellyttävät erillisiä suostumuksia, joten suhdeluku on suuntaa antava.

## Vahvistettu takaisinvetotiedote

Tarkista Ruokaviraston alkuperäisestä tiedotteesta täsmällinen tuote ja erät. Käytä takaisinvedon avaimena laskurin ruokatunnistetta tai luettelotuotteen suoraa pakkauskohtaista Peten URL:ia. Sama URL sulkee kyseisen pakkauksen myynnin kaikilta sen luetteloriveiltä. Lisää erätunnukset (tai tieto kaikkien erien takaisinvedosta) sekä viranomaislinkki tiedostoon `src/data/foodRecalls.ts` ja julkaise muutos. Valitun ruoan kohdalle tulee erätiedote ja molemmat kauppalinkit (suora ja seurattava) poistuvat. Säilytä ilmoitus, kunnes tilanne on tarkistettu. Yleinen uutisvirta näyttää otsikoita, joista eräosumaa ei voi vahvistaa automaattisesti.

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
