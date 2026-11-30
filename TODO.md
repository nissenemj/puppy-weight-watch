# Retki-ulkoiluoppaan tehtävät

## Retki-sivu etenee tarinana

- [x] Tietopankin ulkoiluosio on nimetty Retkeksi ja sillä on kanoninen `/guides/retki`-reitti.
- [x] Sivu kertoo retken vaiheittain: keli ja reitti, reppu, rauhallinen kulkeminen sekä kotiinpaluu.
- [x] Nykyiset talvilenkin, lähiretken, näkyvyyden, tassuhuollon, varusteiden, lähteiden ja koirametsien tiedot säilyvät käytettävissä.

## Tarinaa kuljettavat visuaaliset elementit

- [x] Sticky-retkikortti näyttää aktiivisen tarinavaiheen ja vaihtaa kuvituselementtiä osion mukaan.
- [x] Reittipolun pisteet ja osioiden sisääntulot animoituvat rauhallisesti Framer Motionilla.
- [x] Animaatioiden tulee pysähtyä tai yksinkertaistua `prefers-reduced-motion`-asetuksella.
- [x] Layout toimii työpöydällä kaksipalstaisena ja mobiilissa yhtenä selkeänä lukupolkuna.

## Yhteensopivuus ja löydettävyys

- [x] Vanha `/guides/koiran-talviulkoilu`-osoite ohjaa uuteen Retki-osoitteeseen.
- [x] SEO-sivutiedot, sitemap-generointi ja `public/manus-routes.json` sisältävät uuden reitin.
- [x] Tuotantobuild, TypeScript-tarkistus, lint ja HTTP-tarkistukset onnistuvat.

## Todisteet

- `npm run lint` hyväksytty.
- `tsc --noEmit -p tsconfig.app.json` ja `tsconfig.node.json` hyväksytty.
- `npm run build` hyväksytty; `dist/guides/retki.html` ja sitemap syntyivät.
- Dev-palvelin palautti HTTP 200 reiteille `/guides/retki`, `/guides/koiran-talviulkoilu`, `/manus-routes.json` ja `/sitemap.xml`.
