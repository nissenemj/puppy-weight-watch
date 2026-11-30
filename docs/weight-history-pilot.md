# Painohistorian mobiilipilotti

Testaa puhelimella viiden pennunomistajan kanssa. Pyydä kutakin valitsemaan pennun oma ruoka ja etsimään päiväannos. Jos ruokaa ei löydy, kirjaa kohta, jossa käyttäjä pysähtyy, ja anna lisäksi testattavaksi yksi laskurin tukema ruoka.

Pyydä lisäämään kolme eri päivälle tehtyä punnitusta missä tahansa järjestyksessä. Käytä tarvittaessa esimerkkipainoja. Pyydä valitsemaan käyrästä viimeisin paino ja muutos edelliseen, avaamaan mittaustaulukko ja korjaamaan yhden mittauksen päivää sekä painoa. Tarkista päivityksen jälkeen, että taulukossa on edelleen kolme mittausta. Kokeile vieras- ja tilikäyttöä pilotin aikana.

Kirjaa, onnistuiko kukin tehtävä ilman apua ja missä kohdassa apua tarvittiin. Tavoittele neljää onnistumista viidestä tuetulla ruoalla ja painohistoriassa. Käsittele käyttäjille tärkeät puuttuvat ruoat erillisenä havaintona.

GA4:n suppilossa lähtötapahtuma on `first_weight_saved` ja paluutapahtuma `weight_follow_up_saved`. Paluutapahtuma syntyy, kun käyttäjä lisää uuden kyseisen päivän mittauksen eri päivänä kuin ensimmäinen tallennus ja enintään 30 vuorokauden sisällä siitä. Suppilo laskee kävijän kerran. Päiväyksen tai painon korjaus, saman päivän lisämittaus ja aiempien päivien punnitukset eivät laukaise paluutapahtumaa. Erota selain- ja tilikäyttö. Mittaus kattaa analytiikan sallineen selaimen. Painoa, päivää ja koiran tunnistetta ei lähetetä.
