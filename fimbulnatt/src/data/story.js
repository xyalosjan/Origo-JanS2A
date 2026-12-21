// Historien om Fimbulnatt: kapitler som låses opp av fremgang, bakgrunn for hver overlevende, bossenes fortellinger og sluttord.
// Alt er ren data: ui.js viser den i loggboken (fane «Historie») og på slutt-skjermen.
const cnt = o => Object.keys(o || {}).length;
const st = m => m.stats || {}, lg = m => m.log || {};
const boss = id => m => !!(lg(m).bosses || {})[id];
const seen = id => m => !!(lg(m).stages || {})[id];

export const CHAPTERS = [
  { id: 'c0', title: 'Fimbulvinteren', hint: 'Alltid åpen.', test: () => true,
    text: 'Før skipene kom, snakket de gamle om tre vintre uten sommer imellom. De kalte det Fimbulvinteren, og de sa at den ville komme igjen når verden glemte hvordan den skulle holde sammen. Nå er himmelen svart over en planet som ikke har noe navn i noen kartbok. Noen har tent teleportere i terrenget, og bak dem ligger noe som venter. Du er ikke den første som våkner her, og du blir ikke den siste.' },
  { id: 'c1', title: 'Landingen', hint: 'Spill din første runde.', test: (s, m) => (s.runs || 0) >= 1,
    text: 'Kapselen brøt gjennom skylaget uten å bremse. Du husker bare lyden og lukten av varm metall, så kulden. Utstyret fungerte. Radioen sa ingenting. Utenfor lå en slette der steinbuer bar himmelen, og over den kom de første skyggene: biller, ånder og ting som hadde ventet lenge nok til å bli sultne.' },
  { id: 'c2', title: 'Teleporteren', hint: 'Fullfør en teleporterhendelse.', test: (s) => (s.tpDone || 0) >= 1,
    text: 'Teleporterne er ikke bygget av noen som er her nå. De er eldre enn hallene, eldre enn vinteren. Når du lader dem, lytter planeten. Den svarer med alt den har, og når den er stille igjen, er veien åpen. Du får aldri vite hvem som bygde dem, bare at de alltid peker nedover.' },
  { id: 'c3', title: 'Ravnene', hint: 'Fullfør 5 baner totalt.', test: (s) => (s.stages || 0) >= 5,
    text: 'På femte bane fulgte to ravner deg hele dagen. De satt på steinene og så på mens du kjempet, og når du gikk videre, fløy de foran. Noen sier at Odin sendte dem ut for å telle de som nektet å gi opp. Andre sier at de bare liker kadaver. Du bestemte deg for å tro på den første forklaringen.' },
  { id: 'c4', title: 'Vokterne', hint: 'Beseir 3 ulike bosser.', test: (s, m) => cnt(lg(m).bosses) >= 3,
    text: 'Hver bane har en som våkner når teleporteren lades. De var vaktene en gang, utpekt til å holde noe nede. Nå holder de bare fast i det de husker. Tre av dem ligger igjen bak deg, og ingen av dem døde stille. Det finnes mange flere, og de har alle samme blikk: de ser ikke på deg, de ser gjennom deg, mot det du går mot.' },
  { id: 'c5', title: 'Ulven i lenkene', hint: 'Beseir Fenrir.', test: boss('fenrir'),
    text: 'Fenrir ble lenket for å vente på enden. Lenken, Gleipnir, ble smidd av lyden av en katts skritt, skjegget til en kvinne og røttene til et fjell. Noen har revet i den så lenge at den bare henger igjen som jern rundt halsen. Da du beseiret ham, gikk han ikke ned. Han la seg, og for første gang på tusen vintre lukket han øynene.' },
  { id: 'c6', title: 'Ilden i sør', hint: 'Beseir Surtr.', test: boss('surtr'),
    text: 'Surtr bor i sør, der ilden aldri har dødd. Det er sagt at han skal komme med flammende sverd den dagen verden ender. Du møtte ham før den dagen, og det gjorde ham sint. Da glørne sank i svart stein, hørte du at de ikke var slokket. De ventet bare.' },
  { id: 'c7', title: 'Dronningen i Helheim', hint: 'Beseir Hel.', test: boss('hel'),
    text: 'Hel er halvt levende og halvt død. Hun styrer dem som ikke døde i kamp, og hun sier at ingen av dem vil hjem. Hun møtte deg med et smil, et blekt og et råttent. Etter kampen sa hun én ting: at vinteren er ikke slutten, men et lokk på noe som banker nedenfra. Så falt hun, og stillheten som kom etter var verre enn skrikene.' },
  { id: 'c8', title: 'Roten som gnages', hint: 'Beseir Nidhogg.', test: boss('nidhogg'),
    text: 'Under verdenstreet ligger en drage som tygger på røttene. Den har gjort det siden før tiden hadde navn. Når du felte den, falt et skred av løv fra himmelen, og et sted langt ovenfor begynte treet å lyse igjen. Det var ikke seier. Det var bare pust.' },
  { id: 'c9', title: 'Hallen under isen', hint: 'Fullfør 20 baner totalt.', test: (s) => (s.stages || 0) >= 20,
    text: 'Dypt nede, bak en kalddør du ikke husker å ha åpnet, fant du en hall der tiden sto stille. Stolene var tomme, og bordene var dekket for et gjestebud som aldri startet. Over døren sto en rune du ikke kunne lese, men du forsto den likevel: Den som kommer hit, har mistet noe.' },
  { id: 'c10', title: 'Månen', hint: 'Vinn en kjøring.', test: (s) => (s.wins || 0) >= 1,
    text: 'Commencement er ikke et sted. Det er en slutt som later som den er en begynnelse. Mithrix, han som kaller seg konge, ventet på en steinflate under svart himmel. Han trodde han vant over en overlevende. Han tok feil, for det var en vinter som ventet på ham, og den var tålmodigere enn noen konge.' },
  { id: 'c11', title: 'Kongen som falt', hint: 'Vinn på Monsoon.', test: (s) => ((s.winsDiff || {}).monsoon || 0) >= 1,
    text: 'Monsoon betyr at alt går galt samtidig. Likevel kom du helt til månen, og likevel falt han. Etterpå satt du lenge på steinen og lyttet til stillheten. Noen vil si at vinteren er over. Du vet bedre. Den er bare utsatt, og nå vet den navnet ditt.' },
  { id: 'c12', title: 'Ekkoet fra de skjulte rikene', hint: 'Besøk Niflheim, Valhall eller Yggdrasils røtter.', test: (s, m) => ['niflheim', 'valhall', 'yggdrasil'].some(id => seen(id)(m)),
    text: 'Bak vanlige baner ligger rom som ikke vises på noe kart. Tåken før verden fikk former. Hallen der de falne feirer. Røttene som holder alt oppe. Du gikk gjennom dem som en gjest, og alle tre husket deg etterpå. Ingen av dem var tomme.' },
  { id: 'c13', title: 'Den siste natten', hint: 'Vinn 5 kjøringer.', test: (s) => (s.wins || 0) >= 5,
    text: 'Femte gang du sto på månen, hadde den sluttet å føles som et sted. Den var et vaktskifte. Du nikket til Mithrix, og han nikket tilbake, som to arbeidere som begge vet hvor det ender. Så kjempet dere, og du vant. Fortsatt var det ikke slutten, bare en natt til som endte.' },
  { id: 'c14', title: 'Etter vinteren', hint: 'Vinn med 17 ulike overlevende.', test: (s) => cnt(s.heroWins) >= 17,
    text: 'Da den siste av dem hadde vunnet, la de seg ned samtidig, hver på sin egen bane: en soldat, en jeger, en robot, en nonne, en kaptein uten skip. Stjernene kom frem. Over dem sprakk himmelen, og ut av sprekken kom lys i alle farger, som en bro. Det er sagt at Fimbulvinteren ender med en sommer. Den dagen var det sant.' },
  { id: 'c15', title: 'Når alt brenner', hint: 'Vinn på Ragnarok.', test: (s) => ((s.winsDiff || {}).ragnarok || 0) >= 1,
    text: 'Ragnarok er ikke en vanskelighetsgrad for de som vil ha det lett. Det var en natt der ingenting ble holdt tilbake, der flokkene aldri tok slutt og himmelen ikke hadde plass til flere vinger. Likevel sto du på steinen da lyset kom. Ulven tok ikke solen denne gangen. Noen sier det var fordi du ikke ga den noe å ta.' },
];

// Bakgrunn for hver overlevende. Låses opp når du har spilt én runde med dem.
export const HERO_BIO = {
  commando: 'Commando var hærens beste fallskjermsoldat, og den siste som forlot flyet. Han hoppet fordi ingen andre ville, og han overlevde fordi han aldri slutter å sikte. Han snakker lite, men sjekker alltid at alle er med.',
  huntress: 'Huntress vokste opp i fjellene, der bare de raskeste spiser. Hun fulgte en flokk reinsdyr over en isbre og endte i en annen verden. Nå jakter hun noe større, og hun har ikke tenkt å gå hjem uten skinnet.',
  bandit: 'Bandit stjal alltid bare det ingen savnet. Så stjal han én gang for mye, og nå er han her. Han smiler før hvert slag, og han kommer aldri tilbake til det samme rommet to ganger.',
  mult: 'MUL-T ble bygget for å løfte kasser. Så ble den solgt, ombygd og glemt. Den har ingen planer om å hevne seg, men den har fått en idé om hva en kasse kan bli brukt til.',
  engi: 'Engineer bygger det han trenger når han trenger det. Han har aldri vært redd for mørket, bare for å gå tom for deler. Når han roper at noe er klart, bør alle ligge unna.',
  arti: 'Artificer ble satt fast i en tidsrift i tolv år. Da hun kom ut, hadde hun lært å bøye ild og frost fra luften. Hun husker ikke lenger hvorfor hun ble sendt dit, bare at det var viktig.',
  merc: 'Mercenary slåss for den som betaler. Denne gangen betaler ingen, og likevel kjemper han. Han sier at tiden er den eneste motstanderen verdt å slå, og at sverdet bare hjelper ham å treffe den.',
  rex: 'REX er en plante som tenker, i en maskin som går. Den ofrer av seg selv for å helbrede de rundt seg, og den vet at det ikke varer. Den gjør det likevel, fordi røtter forstår at alt er koblet sammen.',
  loader: 'Loader ryddet vrak i et ødeland. Da vraket ble levende, ble hun den eneste som kunne slå tilbake. Vinsjen hennes tåler mer enn noen ber den om, og det samme gjør hun.',
  acrid: 'Acrid ble avlet fram for å være et våpen, og ble glemt da forsøket mislyktes. Han tåler sykdom, og han sprer den. Han stoler ikke på noen som har rene klær.',
  captain: 'Captain mistet skipet sitt over denne planeten. Hun står nå i skyggen av det og ber om luftstøtte fra noe som ikke lenger finnes. Det kommer likevel, hver gang.',
  adventurer: 'Stifinneren har åpnet flere graver enn hun kan telle, og den ene gangen hun lukket en igjen, ble hun forfulgt i et år. Hun sier at hun leter etter verdens eldste gjenstand. Hun leter egentlig etter veien ut.',
  operative: 'Skygge fikk beskjed om å ikke komme tilbake før jobben var gjort. Hun vet ikke lenger hva jobben var. Hun gjør den bare, hver natt, og ingen har sett henne vise ansiktet siden.',
  chaos: 'Knall ble bortvist fra tre hærer for samme grunn: planene hennes funket, men ingen overlevde dem. Hun har aldri hatt noen bedre idé enn å lage mer bråk enn fienden.',
  redcoat: 'Rødfrakk fikk revolveren av en mann hun ikke vil snakke om. Hun har seks skudd og aldri flere. Hun bruker dem som om hver av dem var den siste, og til nå har hun hatt rett.',
  corsair: 'Korsar var kaptein på en fregatt som ikke finnes lenger. Nå skyter hun med en flintelåspistol og ler av alt som beveger seg. Hun hevder at havet bare har flyttet seg, og at hun finner det snart.',
  nun: 'Søster forlot klosteret den natten lysene ikke ville tennes. Hun ber ikke lenger til noen, men hun tenner fortsatt lys. Og de brenner ikke for dem som tror på mørket.',
};

// Sluttord på seiersskjermen: velges etter overlevende.
export const HERO_END = {
  commando: 'Commando sjekket at alle var med. Det var bare han igjen, og han sjekket likevel.',
  huntress: 'Huntress la bueskinnet på skuldrene og gikk mot lyset. Hun jaktet ikke lenger, hun fulgte.',
  bandit: 'Bandit stjal én ting til: stillheten etter det siste skuddet. Han tok den med seg.',
  mult: 'MUL-T løftet siste kasse og satte den ned. Det var første gang den ikke ble brukt til å knuse noe.',
  engi: 'Engineer skrudde sammen en liten benk av vraket og satte seg. Det var ferdig, for denne gangen.',
  arti: 'Artificer åpnet hånden, og en liten flamme ble igjen i den. Hun lot den brenne.',
  merc: 'Mercenary la sverdet på steinen. Tiden gikk forbi, og han lot den gå.',
  rex: 'REX satte røttene i månens støv. Ingenting vokste, men den ventet.',
  loader: 'Loader hengte vinsjen på en stein og lente seg mot den. Den holdt.',
  acrid: 'Acrid la seg ned i den rene luften og pustet for første gang uten å spre noe.',
  captain: 'Captain så opp. Et sted der oppe var skipet, og hun var sikker på at det så ned.',
  adventurer: 'Stifinneren fant veien ut. Hun lukket døren bak seg, og denne gangen ble den lukket.',
  operative: 'Skygge dro hetten av. Ingen så ansiktet, men en av ravnene landet på skulderen hennes.',
  chaos: 'Knall hadde én rakett igjen. Hun sparte den, første gang noensinne.',
  redcoat: 'Rødfrakk telte kulene. Fem igjen. Hun smilte, og det var ikke et dårlig tegn.',
  corsair: 'Korsar hevet pistolen mot himmelen og lo. Havet var der oppe, og hun hadde funnet det.',
  nun: 'Søster tente ett lys til. Det brant hvitt, og for første gang tente det ingenting på.',
};

// Kort bakgrunn for monstre og bosser i loggboken.
export const LORE = {
  queen: 'Beetle Queen ruger på teleporterkammeret. Hun tåler ingen i nærheten av eggene sine.',
  titan: 'Stone Titan er en vokter hugget i fjell, og den har stått vakt siden før noen husker.',
  vagrant: 'Storm Vagrant er en samling elektrisk energi som tenker. Den fant en form og beholdt den.',
  grove: 'Grovetender er en skogsånd som har glemt hva den passer på. Den passer likevel.',
  scav: 'Scrap Scavenger bærer alt den finner. Det som ikke passer, hamres til det gjør.',
  wyrm: 'Magma Wyrm gjør lavaen til sitt hjem. Den dukker opp der varmen er størst.',
  mithrix: 'Mithrix kaller seg konge av månen. Han er ikke den første, og han trodde han var den siste.',
  fenrir: 'Fenrir, ulven fra de gamle sagaene, brøt lenken før den tiden var inne. Han leter etter noen som kan hjelpe ham med resten.',
  surtr: 'Surtr er ildjotunen fra Muspelheim. Han bærer sverdet som skal brenne verden, og han er ikke utålmodig.',
  nidhogg: 'Nidhogg gnager på røttene til Yggdrasil. Den spytter råte og flyr lavt.',
  hel: 'Hel er dronning over de døde. Hun kaller på sine og de kommer, alltid i flokk.',
  draugr: 'Draugr er en gammel viking som aldri forlot slagmarken. Han bærer fortsatt øksen.',
  troll: 'Frosttrollet har bodd i fjellet lenger enn fjellet har hatt navn. Det kaster stein når det blir irritert.',
};

export const unlockedChapters = m => CHAPTERS.filter(c => { try { return c.test(st(m), m); } catch (e) { return false; } });
