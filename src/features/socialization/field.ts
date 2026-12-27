export const groups = [
  "Ihmiset",
  "Eläimet",
  "Koti",
  "Liikenne",
  "Hoito",
] as const;
export type Group = (typeof groups)[number];
type Exercise = {
  id: string;
  group: Group;
  title: string;
  start: string;
  watch: string;
  easy: string;
  repeat: string;
  outside?: boolean;
};
export const exercises = [
  {
    id: "passerby",
    group: "Ihmiset",
    title: "Ohikulkija ikkunan takana",
    start:
      "Istu pennun kanssa tutun ikkunan lähelle. Jätä reitti takaisin omaan petiin.",
    watch:
      "Anna yhden ihmisen kulkea ohi. Jos pentu vilkaisee ja kääntyy rennosti takaisin, tarjoa nami vierellesi.",
    easy: "Valitse hiljainen hetki. Katso ikkunasta itse ja anna pennun kuunnella huoneen toiselta puolelta.",
    repeat: "Palatkaa tutulle ikkunalle. Yksi ohikulkija riittää taas.",
  },
  {
    id: "guest",
    group: "Ihmiset",
    title: "Vieras eteisessä",
    start:
      "Sovi yhden tutun aikuisen kanssa, että hän istuu sivuttain ja jättää pennun ensin rauhaan.",
    watch:
      "Pentu saa tarkkailla omalta paikaltaan. Vieraan kädet pysyvät sylissä, vaikka pentu kävisi nuuhkaisemassa.",
    easy: "Pyydä vierasta istumaan jo ennen kuin pentu tulee tilaan. Anna pennun katsella tutun portin takaa kauempaa.",
    repeat:
      "Kutsu sama rauhallinen vieras. Katsokaa, malttaako pentu palata omiin puuhiinsa.",
  },
  {
    id: "children",
    group: "Ihmiset",
    title: "Lapsia leikkimässä",
    start:
      "Katso lasten leikkiä pennun kanssa suljetun ikkunan läpi. Valvo koko ajan ja pidä lapset ja pentu erillään.",
    watch:
      "Anna pennun vilkaista liikettä. Jos se kääntyy rauhassa pois, jatkakaa yhdessä omiin puuhiin.",
    easy: "Sulje verho ja kuunnelkaa kaukaisia leikin ääniä vain, jos pentu on rento.",
    repeat: "Katselkaa leikkiä taas ikkunan läpi. Tervehtimistä ei tarvita.",
  },
  {
    id: "hat",
    group: "Ihmiset",
    title: "Hattu ja huppu",
    start:
      "Laske tuttu hattu penkille. Anna pennun tutkia sitä tai kulkea ohi.",
    watch:
      "Jos pentu on rento, tuttu ihminen voi panna hatun päähän sivuttain istuen. Vältä kumartumista pennun ylle.",
    easy: "Pidä hattu sylissäsi liikkumatta. Pennun ei tarvitse lähestyä.",
    repeat:
      "Kokeilkaa samaa hattua samassa huoneessa. Vaihtakaa vasta myöhemmin huppuun.",
  },
  {
    id: "dog",
    group: "Eläimet",
    title: "Koira näköpiirissä",
    outside: true,
    start:
      "Sovi harjoitus tutun, terveen ja rokotetun koiran omistajan kanssa. Pysykää aluksi kaukana toisistanne.",
    watch:
      "Kulkekaa samaan suuntaan väljällä alueella, koirat hihnassa. Palkitse rento vilkaisu takaisin sinuun. Jättäkää tervehdys väliin.",
    easy: "Katselkaa yhtä kaukana kulkevaa koiraa kotoa suljetun ikkunan takaa.",
    repeat:
      "Sopikaa sama väljä rinnakkaiskävely saman parin kanssa. Säilyttäkää toimiva etäisyys.",
  },
  {
    id: "play",
    group: "Eläimet",
    title: "Leikki ja pieni tauko",
    outside: true,
    start:
      "Valitse tuttu, terve ja rokotettu leikkipari sekä turvallinen aidattu tila. Aloittakaa leikistä vain, jos molemmat hakeutuvat siihen rennosti.",
    watch:
      "Kutsukaa koirat tauolle erilleen. Jatkakaa vain, jos molemmat haluavat takaisin. Jos toinen piiloutuu tai jähmettyy, lopettakaa.",
    easy: "Jättäkää leikki väliin. Katselkaa tuttua koiraa etäältä turvallisen esteen takaa.",
    repeat:
      "Pitäkää tauko jo ennen kierrosten nousua. Tarkkailkaa molempien halua palata leikkiin.",
  },
  {
    id: "cat",
    group: "Eläimet",
    title: "Kissa portin takana",
    start:
      "Tutustuttakaa eläimet ensin toistensa tuoksuihin erillisissä tiloissa. Käytä tukevaa porttia ja järjestä kissalle korkea pakopaikka.",
    watch:
      "Pidä pentu valvottuna hihnassa kaukana portista. Palkitse katseen irtoaminen kissasta. Estä jahtaaminen ja erota eläimet, kun et valvo.",
    easy: "Pidä ovi kiinni. Jätä kissan tuoksuinen peitto huoneen laitaan niin, että pentu voi ohittaa sen.",
    repeat:
      "Säilyttäkää este ja vapaa poistumisreitti. Varmista, että myös kissa on rento.",
  },
  {
    id: "donkey",
    group: "Eläimet",
    title: "Aasi laitumella",
    outside: true,
    start:
      "Pysy sallitulla reitillä reilusti irti aidasta. Pidä pentu kytkettynä, äläkä päästä sitä turvan tai kavioiden ulottuville.",
    watch:
      "Anna pennun huomata eläin. Käänny poispäin jo ennen kuin aasi ehtii lähelle aitaa. Älä ruoki tai häiritse laiduneläimiä.",
    easy: "Valitse kaukainen näköalapaikka, josta näette laitumen mutta eläimet eivät pääse lähellenne.",
    repeat:
      "Katselkaa laidunta samasta paikasta. Jatkakaa matkaa rauhallisen vilkaisun jälkeen.",
  },
  {
    id: "door",
    group: "Koti",
    title: "Koputus oveen",
    start:
      "Istu tutussa huoneessa. Pyydä toista aikuista napauttamaan väliovea hiljaa kerran.",
    watch:
      "Jos pentu huomaa äänen ja jää rennoksi, tarjoa tuttu herkku. Älä toista koputusta heti perään.",
    easy: "Napauta omalla sormella kevyesti sohvan pehmustetta pennun nähden.",
    repeat:
      "Kokeile samaa hiljaista koputusta. Muuta myöhemmin vain äänen voimakkuutta tai paikkaa.",
  },
  {
    id: "hoover",
    group: "Koti",
    title: "Pölynimuri paikallaan",
    start:
      "Aseta sammutettu imuri huoneen laitaan, johto koottuna. Jätä leveä kulkureitti.",
    watch:
      "Anna pennun katsella tai ohittaa laite. Pidä imuri paikallaan ja äänettömänä tällä kertaa.",
    easy: "Jätä pelkkä imurin suulake toiseen päähän huonetta. Älä työnnä sitä pentua kohti.",
    repeat:
      "Kun paikallaan oleva imuri on tuttu, siirrä sitä hieman kaukana pennusta virta edelleen pois päältä.",
  },
  {
    id: "surface",
    group: "Koti",
    title: "Uusi pinta tassujen alla",
    start:
      "Aseta pitävä, tasainen matto tutulle lattialle. Jätä sivulle tuttu reitti.",
    watch:
      "Anna pennun valita, astuuko se matolle. Voit palkita myös reunalta nuuhkaisun.",
    easy: "Jätä pieni pala tuttua, luistamatonta mattoa näkyviin huoneen laitaan.",
    repeat: "Kokeilkaa samaa mattoa uudelleen. Uusi pintarakenne voi odottaa.",
  },
  {
    id: "umbrella",
    group: "Koti",
    title: "Sateenvarjo",
    start:
      "Laske kuiva, suljettu sateenvarjo turvallisesti lattialle. Suojaa kärki ja pidä varjo kiinni.",
    watch:
      "Istu sivummalla. Palkitse rauhallinen vilkaisu tai se, että pentu jatkaa matkaa.",
    easy: "Pidä suljettu varjo eteisessä kaukana pennun kulkureitistä.",
    repeat:
      "Kun suljettu varjo on tuttu, näytä toisena päivänä valmiiksi avattu varjo etäältä.",
  },
  {
    id: "bike",
    group: "Liikenne",
    title: "Polkupyörä pihalla",
    outside: true,
    start:
      "Pyydä tuttua seisomaan pyörän kanssa paikoillaan turvallisella pihalla. Pysyttele sivussa kulkureiteiltä.",
    watch:
      "Anna kytketyn pennun katsoa pyörää etäältä. Jatkakaa matkaa ennen kuin pyörä lähtee liikkeelle.",
    easy: "Katselkaa pysäköityä polkupyörää kotoa ikkunan läpi.",
    repeat:
      "Toista ensin paikallaan. Kun se sujuu, pyörää voi myöhemmin taluttaa kaukana poispäin.",
  },
  {
    id: "carts",
    group: "Liikenne",
    title: "Ostoskärryjen kolina",
    outside: true,
    start:
      "Valitse rauhallinen paikka kaukana autoista, sisäänkäynnistä ja kärryrivistä. Pidä pentu kytkettynä omalla puolellasi.",
    watch:
      "Kuunnelkaa yhtä ohittavaa kärryä etäältä. Pennun ei tarvitse mennä kärryihin eikä kauppaan.",
    easy: "Kuunnelkaa kotona, kun tuttu aikuinen liikuttaa pyörällistä laukkua hetken viereisessä huoneessa.",
    repeat:
      "Valitse sama hiljainen ajankohta ja paikka. Pitäkää reitti poispäin vapaana.",
  },
  {
    id: "car",
    group: "Liikenne",
    title: "Pysäköity auto",
    outside: true,
    start:
      "Valitse liikenteeltä suojattu paikka. Pidä auto paikallaan moottori sammutettuna ja pentu kytkettynä.",
    watch:
      "Anna pennun tarkkailla auton kylkeä ja ovea. Pysy itse vierellä ja anna pennun perääntyä. Kyytiin ei tarvitse vielä nousta.",
    easy: "Katsokaa pysäköityä autoa yhdessä ikkunasta.",
    repeat:
      "Tuttua ovea voi myöhemmin avata hitaasti, kun pentu on turvallisesti sivussa ja rento.",
  },
  {
    id: "bus",
    group: "Liikenne",
    title: "Bussi kulkee ohi",
    outside: true,
    start:
      "Valitse väljä paikka kaukana ajotiestä ja pysäkistä. Pidä pentu kytkettynä ja kulkureitti suojaan avoinna.",
    watch:
      "Katselkaa yhtä loittonevaa bussia. Jos jarruääni säikäyttää, vetäytykää heti rauhallisempaan paikkaan.",
    easy: "Katselkaa liikennettä sisällä suljetun ikkunan läpi.",
    repeat:
      "Kokeilkaa samasta suojaisasta paikasta hiljaiseen aikaan. Pysäkille ei tarvitse mennä.",
  },
  {
    id: "paw",
    group: "Hoito",
    title: "Tassuun koskeminen",
    start:
      "Istu lattialle. Anna hereillä olevan pennun tulla viereesi ja pidä käsi alhaalla.",
    watch:
      "Jos pentu on rento, kosketa jalkaa kevyesti hetkeksi. Irrota käsi ja palkitse. Lopeta, jos pentu vetäytyy.",
    easy: "Lepuuta kättä lattialla koskematta pentuun ja anna pennun poistua vapaasti.",
    repeat: "Odota taas pennun aloitetta. Sama lyhyt kosketus riittää.",
  },
  {
    id: "brush",
    group: "Hoito",
    title: "Harja näkyviin",
    start:
      "Näytä pehmeää harjaa rauhallisesti sylissäsi. Anna pennun tulla tutustumaan omassa tahdissaan.",
    watch:
      "Jos pentu hakeutuu lähelle rennosti, kokeile yhtä kevyttä vetoa kyljellä. Laske harja alas ja pidä tauko.",
    easy: "Jätä harja näkyviin etäämmälle. Palkitse rauhallinen huomio ilman harjaamista.",
    repeat:
      "Odota, hakeutuuko pentu uudelleen luoksesi. Älä jatka, jos se kääntyy pois.",
  },
  {
    id: "harness",
    group: "Hoito",
    title: "Valjaiden solki",
    start:
      "Pidä valjaat kädessäsi etäällä pennusta. Anna sen huomata ne ilman pukemista.",
    watch:
      "Jos pentu on rento, napsauta solki kerran pehmeän kankaan sisällä kaukana sen korvista. Tarjoa nami.",
    easy: "Näytä valjaita omassa sylissäsi liikuttamatta solkea.",
    repeat: "Kokeile samaa vaimeaa ääntä. Pukemista voi harjoitella erikseen.",
  },
  {
    id: "vet",
    group: "Hoito",
    title: "Tutkimusmatto",
    start:
      "Aseta tuttu, pitävä matto lattialle ja palkitse rauhallinen lähestyminen.",
    watch:
      "Anna pennun käydä matolla ja lähteä siltä itse. Pidä kaikki tassut lattian tasolla.",
    easy: "Istu tutulla matolla itse ja anna pennun vain katsella tai valita tuttu paikka vierestä.",
    repeat:
      "Harjoitelkaa tutulla matolla toisessa huoneessa. Voit ottaa sen aikanaan mukaan klinikalle.",
  },
] as const satisfies readonly Exercise[];
export type ExerciseId = (typeof exercises)[number]["id"];
export function exerciseFor(id: ExerciseId): Exercise {
  return exercises.find((e) => e.id === id)!;
}
export const reactions = [
  {
    label: "Rento",
    observed: "Katseli rennosti",
    title: "Anna katsella.",
    signs: "Pentu liikkuu rennosti ja pystyy kääntymään takaisin puoleesi.",
    now: "Anna pennun valita etäisyys. Yksikin rauhallinen vilkaisu riittää.",
    cues: [
      ["Kuono", "Ilme on pehmeä. Suu voi olla kevyesti auki.", 10, 34],
      ["Liike", "Askel joustaa, ja pentu voi vaihtaa suuntaa.", 38, 65],
      [
        "Häntä",
        "Häntä liikkuu vapaasti pennulle luontevassa asennossa.",
        84,
        33,
      ],
    ],
  },
  {
    label: "Epäröi",
    observed: "Epäröi",
    title: "Anna lisää tilaa.",
    signs:
      "Liike hidastuu, paino siirtyy taakse tai pentu kääntää päätään pois.",
    now: "Keskeytä lähestyminen. Siirry sivuun pennun kanssa ja anna sen poistua.",
    cues: [
      [
        "Katse",
        "Pää kääntyy sivuun tai katse harhailee kohteen ja sinun välillä.",
        12,
        19,
      ],
      [
        "Askel",
        "Pentu voi pysähtyä kesken askeleen ja nostaa etutassun.",
        26,
        76,
      ],
      ["Häntä", "Häntä voi laskea tavallista alemmas.", 91, 56],
    ],
  },
  {
    label: "Pelkää",
    observed: "Jähmettyi tai pyrki pois",
    title: "Lähtekää rauhaan.",
    signs: "Pentu voi painua matalaksi, jähmettyä tai yrittää pakoon.",
    now: "Lopeta heti ja auta pentu suojaan. Älä houkuttele sitä lähemmäs edes herkulla.",
    cues: [
      ["Korvat", "Korvat voivat painua taakse ja pää laskea.", 30, 32],
      ["Keho", "Pentu vetäytyy matalaksi tai jähmettyy paikalleen.", 60, 34],
      [
        "Häntä",
        "Häntä voi painua jalkojen väliin tai tiukasti kehoa vasten.",
        76,
        80,
      ],
    ],
  },
] as const;
export const outcomes = [
  ...reactions.map((r) => r.observed),
  "Kiihtyi eikä rauhoittunut",
] as const;
export type ResponseId = 0 | 1 | 2 | 3;
export function followUp(
  id: ExerciseId,
  response: ResponseId,
  easier: boolean,
) {
  const task = exerciseFor(id);
  if (response === 2)
    return {
      now: "Lopeta harjoitus. Auta pentu rauhaan, äläkä testaa tilannetta uudelleen tänään.",
      next: "Pitäkää tauko tästä tilanteesta. Jos pelko on voimakasta tai toistuu, pyydä apua eläinlääkäriltä.",
      pause: true,
    };
  if (response === 3)
    return {
      now: "Siirtykää suojaan ja antakaa kierrosten laskea. Loppupäivä voi olla aivan tavallinen.",
      next: "Kun pentu on levännyt, valitse rauhallisempi paikka ja vain yksi pieni havainto.",
      pause: true,
    };
  if (response === 1)
    return {
      now: "Päättäkää harjoitus ja ottakaa lisää etäisyyttä.",
      next: easier
        ? "Pitäkää tauko. Jos helpoin tapakin huolestuttaa, pyydä apua kouluttajalta."
        : task.easy,
      pause: easier,
    };
  return {
    now: "Lopettakaa tähän, kun kokemus on vielä mukava.",
    next: easier ? task.easy : task.repeat,
    pause: false,
  };
}

export type Session = {
  id: ExerciseId;
  easy: boolean;
  name: string;
  feedback: ResponseId | null;
};
export function openPractice(id: ExerciseId, name = "", easy = false): Session {
  return { id, easy, feedback: null, name };
}
