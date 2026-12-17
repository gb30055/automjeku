/**
 * What a repair should look like in Kosovo, per fault code: a fair price range,
 * the cheap things to check first, one line for the driver to say to the
 * mechanic, and what happens if the fault is ignored.
 *
 * Prices are first estimates in euros (parts plus labour at independent
 * garages in Kosovo, 2026) and still have to be checked by a mechanic.
 */
export interface PriceRange {
  min: number;
  max: number;
}

export interface RepairGuide {
  /** The part most often replaced, in Albanian. */
  part: string;
  partsPrice: PriceRange;
  labourPrice: PriceRange;
  /** Cheap checks to do before replacing anything, cheapest first. */
  checkFirst: string[];
  /** The usual fix once the cheap checks are done. */
  likelyFix: string;
  /** One line the driver can say to the mechanic. */
  sayToMechanic: string;
  /** What happens if the driver ignores it, with the cost when there is one. */
  ifIgnored: string;
  /** The expensive repair a mechanic may suggest, only needed when the cheap fix fails. */
  worstCase?: { part: string; price: PriceRange };
}

const r = (min: number, max: number): PriceRange => ({ min, max });

export const REPAIRS: Record<string, RepairGuide> = {
  P0016: {
    part: 'Sensori ose valvula VVT',
    partsPrice: r(30, 120),
    labourPrice: r(20, 60),
    checkFirst: ['Niveli dhe cilësia e vajit', 'Sensorët e boshteve dhe konektorët e tyre', 'Valvula VVT'],
    likelyFix: 'Ndërrimi i kompletit të distribucionit, nëse sensorët dhe vaji janë në rregull.',
    sayToMechanic: 'Kontrollo së pari vajin dhe sensorët para se të hapim distribucionin.',
    ifIgnored: 'Nëse e injoron, zinxhiri mund të kapërcejë dhe të dëmtojë valvulat e motorit (1.000 €+).',
    worstCase: { part: 'Kompleti i distribucionit', price: r(350, 800) },
  },
  P0087: {
    part: 'Filtri i karburantit',
    partsPrice: r(20, 60),
    labourPrice: r(20, 40),
    checkFirst: ['Filtri i karburantit', 'Rrjedhje në linjat e karburantit', 'Sensori i presionit'],
    likelyFix: 'Ndërrimi i filtrit të karburantit. Pompa vetëm nëse presioni mbetet i ulët pas filtrit.',
    sayToMechanic: 'Ndërro së pari filtrin e karburantit dhe mate presionin para pompës.',
    ifIgnored: 'Nëse e injoron, motori mund të fiket gjatë ngasjes dhe pompa mund të prishet (400 €+).',
    worstCase: { part: 'Pompa e karburantit', price: r(300, 700) },
  },
  P0101: {
    part: 'Sensori MAF',
    partsPrice: r(40, 150),
    labourPrice: r(10, 25),
    checkFirst: ['Filtri i ajrit', 'Pastrimi i sensorit MAF me spërkatës të posaçëm', 'Gypat e ajrit pas sensorit'],
    likelyFix: 'Pastrimi i sensorit MAF. Ndërrimi vetëm nëse gabimi kthehet.',
    sayToMechanic: 'Provo ta pastrosh sensorin MAF para se ta ndërrosh.',
    ifIgnored: 'Nëse e injoron, makina harxhon më shumë karburant dhe humbet fuqi.',
  },
  P0118: {
    part: 'Sensori i temperaturës së ujit',
    partsPrice: r(10, 40),
    labourPrice: r(10, 25),
    checkFirst: ['Konektori dhe telat e sensorit', 'Niveli i ftohësit'],
    likelyFix: 'Ndërrimi i sensorit të temperaturës.',
    sayToMechanic: 'Kontrollo së pari konektorin e sensorit të temperaturës.',
    ifIgnored: 'Nëse e injoron, ventilatori mund të mos ndizet në kohë dhe motori mund të mbinxehet.',
  },
  P0128: {
    part: 'Termostati',
    partsPrice: r(20, 80),
    labourPrice: r(20, 50),
    checkFirst: ['Niveli i ftohësit', 'Sensori i temperaturës'],
    likelyFix: 'Ndërrimi i termostatit.',
    sayToMechanic: 'Duhet vetëm termostati dhe ftohësi, asgjë tjetër.',
    ifIgnored: 'Nëse e injoron, makina harxhon më shumë karburant dhe ngrohja punon dobët në dimër.',
  },
  P0133: {
    part: 'Sonda lambda',
    partsPrice: r(40, 120),
    labourPrice: r(10, 30),
    checkFirst: ['Rrjedhje në shkarkim para sondës', 'Konektori i sondës'],
    likelyFix: 'Ndërrimi i sondës lambda para katalizatorit.',
    sayToMechanic: 'Kontrollo së pari për rrjedhje në shkarkim para sondës.',
    ifIgnored: 'Nëse e injoron, rritet harxhimi dhe me kohë mund të dëmtohet katalizatori (500 €+).',
  },
  P0171: {
    part: 'Gypi i vakuumit',
    partsPrice: r(5, 40),
    labourPrice: r(15, 40),
    checkFirst: ['Gypat e vakuumit për plasaritje', 'Pastrimi i sensorit MAF', 'Filtri i karburantit'],
    likelyFix: 'Ndërrimi i gypit që rrjedh. Shpesh kushton pak.',
    sayToMechanic: 'Bëj së pari test tymi për rrjedhje vakuumi.',
    ifIgnored: 'Nëse e injoron, motori dridhet, humbet fuqi dhe mund të dëmtohet katalizatori (500 €+).',
    worstCase: { part: 'Sensori MAF', price: r(60, 180) },
  },
  P0172: {
    part: 'Injektori ose sensori MAF',
    partsPrice: r(40, 250),
    labourPrice: r(20, 60),
    checkFirst: ['Filtri i ajrit', 'Sensori MAF', 'Sonda lambda'],
    likelyFix: 'Pastrimi ose ndërrimi i injektorit që rrjedh.',
    sayToMechanic: 'Testo injektorët para se të ndërrosh pjesë.',
    ifIgnored: 'Nëse e injoron, harxhimi rritet shumë dhe katalizatori mund të dëmtohet (500 €+).',
  },
  P0217: {
    part: 'Ftohësi dhe termostati',
    partsPrice: r(20, 80),
    labourPrice: r(30, 60),
    checkFirst: ['Niveli i ftohësit dhe rrjedhjet', 'Ventilatori i radiatorit', 'Termostati'],
    likelyFix: 'Riparimi i rrjedhjes ose ndërrimi i pjesës që nuk punon.',
    sayToMechanic: 'Kontrollo rrjedhjet dhe ventilatorin, dhe testo guarnicionin e kokës.',
    ifIgnored: 'Nëse vazhdon të ngasësh, mund të digjet guarnicioni i kokës ose të prishet motori (1.500 €+).',
    worstCase: { part: 'Guarnicioni i kokës', price: r(600, 1500) },
  },
  P0234: {
    part: 'Valvula e kontrollit të turbos',
    partsPrice: r(30, 150),
    labourPrice: r(20, 60),
    checkFirst: ['Gypat e vakuumit të turbos', 'Valvula elektromagnetike (N75)', 'Sensori i presionit'],
    likelyFix: 'Ndërrimi i valvulës së kontrollit ose pastrimi i gjeometrisë së turbos.',
    sayToMechanic: 'Kontrollo valvulën e kontrollit para se të prekim turbinën.',
    ifIgnored: 'Nëse e injoron, presioni i lartë mund të dëmtojë turbinën dhe motorin (800 €+).',
  },
  P0299: {
    part: 'Gypi i interkulerit',
    partsPrice: r(20, 120),
    labourPrice: r(15, 60),
    checkFirst: ['Gypat dhe kapëset e interkulerit', 'Valvula EGR', 'Gjeometria e turbos'],
    likelyFix: 'Ndërrimi i gypit të plasur. Turbina rrallë ka faj.',
    sayToMechanic: 'Kontrollo së pari gypat e interkulerit për rrjedhje.',
    ifIgnored: 'Nëse e injoron, makina mbetet pa fuqi dhe turbina punon me ngarkesë të tepërt.',
  },
  P0300: {
    part: 'Qirinjtë ose bobinat',
    partsPrice: r(30, 160),
    labourPrice: r(15, 40),
    checkFirst: ['Qirinjtë', 'Bobinat e ndezjes', 'Gypat e vakuumit'],
    likelyFix: 'Ndërrimi i qirinjve, dhe i bobinës që ka defekt.',
    sayToMechanic: 'Ndërro qirinjtë dhe testo bobinat një nga një.',
    ifIgnored: 'Nëse e injoron, karburanti i padjegur dëmton katalizatorin (500 €+).',
  },
  P0335: {
    part: 'Sensori i boshtit me bërryla',
    partsPrice: r(25, 90),
    labourPrice: r(20, 50),
    checkFirst: ['Konektori dhe telat e sensorit'],
    likelyFix: 'Ndërrimi i sensorit të boshtit me bërryla.',
    sayToMechanic: 'Kontrollo së pari kabllot e sensorit.',
    ifIgnored: 'Nëse e injoron, motori mund të fiket papritur gjatë ngasjes.',
  },
  P0340: {
    part: 'Sensori i boshtit me gunga',
    partsPrice: r(20, 80),
    labourPrice: r(15, 40),
    checkFirst: ['Konektori dhe telat e sensorit'],
    likelyFix: 'Ndërrimi i sensorit të boshtit me gunga.',
    sayToMechanic: 'Kontrollo së pari kabllot e sensorit.',
    ifIgnored: 'Nëse e injoron, makina ndizet me vështirësi dhe mund të fiket.',
  },
  P0380: {
    part: 'Ngrohëset (glow plugs)',
    partsPrice: r(15, 25),
    labourPrice: r(20, 60),
    checkFirst: ['Matja e secilës ngrohëse', 'Releja e ngrohëseve'],
    likelyFix: 'Ndërrimi i ngrohëseve të djegura (çmimi i pjesës është për një copë).',
    sayToMechanic: 'Mat secilën ngrohëse dhe ndërro vetëm ato që janë të djegura.',
    ifIgnored: 'Nëse e injoron, makina ndizet shumë vështirë në dimër.',
  },
  P0401: {
    part: 'Pastrimi i EGR',
    partsPrice: r(0, 10),
    labourPrice: r(30, 70),
    checkFirst: ['Pastrimi i valvulës EGR', 'Gypat e vakuumit të EGR'],
    likelyFix: 'Pastrimi i valvulës dhe kanaleve EGR. Ndërrimi vetëm nëse është e prishur.',
    sayToMechanic: 'Provo ta pastrosh valvulën EGR para se ta ndërrosh.',
    ifIgnored: 'Nëse e injoron, krijohet më shumë blozë dhe bllokohet filtri DPF (400 €+).',
    worstCase: { part: 'Valvula e re EGR', price: r(180, 400) },
  },
  P0420: {
    part: 'Katalizatori',
    partsPrice: r(150, 600),
    labourPrice: r(30, 80),
    checkFirst: ['Rrjedhje në shkarkim', 'Sonda lambda pas katalizatorit', 'Problemet me ndezjen'],
    likelyFix: 'Ndërrimi i katalizatorit, vetëm pasi sondat dhe shkarkimi janë në rregull.',
    sayToMechanic: 'Testo së pari sondat lambda dhe kontrollo për rrjedhje para katalizatorit.',
    ifIgnored: 'Nëse e injoron, mund të mos e kalosh kontrollin teknik dhe harxhimi rritet.',
  },
  P0430: {
    part: 'Katalizatori (banka 2)',
    partsPrice: r(150, 600),
    labourPrice: r(30, 80),
    checkFirst: ['Rrjedhje në shkarkim', 'Sonda lambda pas katalizatorit'],
    likelyFix: 'Ndërrimi i katalizatorit, vetëm pasi sondat janë në rregull.',
    sayToMechanic: 'Testo së pari sondat lambda para katalizatorit.',
    ifIgnored: 'Nëse e injoron, mund të mos e kalosh kontrollin teknik.',
  },
  P0455: {
    part: 'Kapaku i rezervuarit ose gypi EVAP',
    partsPrice: r(10, 80),
    labourPrice: r(0, 40),
    checkFirst: ['Kapaku i rezervuarit: hape dhe mbylle mirë', 'Gypat e sistemit EVAP'],
    likelyFix: 'Shpesh vetëm kapaku i rezervuarit.',
    sayToMechanic: 'Kontrollo së pari kapakun e rezervuarit.',
    ifIgnored: 'Nuk është e rrezikshme, por ndihet erë benzine dhe drita e motorit mbetet ndezur.',
  },
  P0480: {
    part: 'Releja ose motori i ventilatorit',
    partsPrice: r(10, 150),
    labourPrice: r(15, 50),
    checkFirst: ['Siguresa e ventilatorit', 'Releja', 'Konektori'],
    likelyFix: 'Ndërrimi i relesë ose i motorit të ventilatorit.',
    sayToMechanic: 'Kontrollo siguresën dhe relenë para motorit të ventilatorit.',
    ifIgnored: 'Nëse e injoron, motori mund të mbinxehet në trafik ose në verë (1.500 €+).',
  },
  P0500: {
    part: 'Sensori i shpejtësisë',
    partsPrice: r(20, 80),
    labourPrice: r(15, 40),
    checkFirst: ['Gabimet në sistemin ABS', 'Telat e sensorit'],
    likelyFix: 'Ndërrimi i sensorit të shpejtësisë ose i sensorit ABS.',
    sayToMechanic: 'Lexo edhe gabimet e ABS para se të ndërrosh sensorin.',
    ifIgnored: 'Nëse e injoron, kilometrazhi dhe ndërrimi i marsheve mund të mos punojnë mirë.',
  },
  P0505: {
    part: 'Pastrimi i trupit të fluturës',
    partsPrice: r(0, 10),
    labourPrice: r(20, 40),
    checkFirst: ['Pastrimi i trupit të fluturës', 'Rrjedhje vakuumi'],
    likelyFix: 'Pastrimi dhe rikalibrimi i trupit të fluturës.',
    sayToMechanic: 'Pastroje trupin e fluturës para se ta ndërrosh.',
    ifIgnored: 'Nëse e injoron, motori mund të fiket në semafor.',
    worstCase: { part: 'Trupi i ri i fluturës', price: r(150, 350) },
  },
  P0524: {
    part: 'Vaji dhe filtri',
    partsPrice: r(25, 60),
    labourPrice: r(10, 20),
    checkFirst: ['Niveli i vajit', 'Sensori i presionit të vajit', 'Filtri i vajit'],
    likelyFix: 'Mbushja ose ndërrimi i vajit. Pompa vetëm nëse presioni mbetet i ulët.',
    sayToMechanic: 'Mat presionin e vajit me manometër para se të ndërrosh sensorin.',
    ifIgnored: 'Nëse vazhdon të ngasësh, motori mund të bllokohet brenda pak minutash (2.000 €+).',
    worstCase: { part: 'Pompa e vajit', price: r(250, 600) },
  },
  P0562: {
    part: 'Bateria ose alternatori',
    partsPrice: r(70, 250),
    labourPrice: r(0, 60),
    checkFirst: ['Terminalet e baterisë', 'Testi i baterisë', 'Tensioni i alternatorit me motor ndezur'],
    likelyFix: 'Ndërrimi i baterisë, ose i alternatorit nëse nuk karikon.',
    sayToMechanic: 'Testo baterinë dhe alternatorin veç e veç.',
    ifIgnored: 'Nëse e injoron, makina mund të mos ndizet një mëngjes.',
  },
  P0606: {
    part: 'Përditësimi i softuerit',
    partsPrice: r(0, 0),
    labourPrice: r(30, 80),
    checkFirst: ['Bateria dhe tokëzimi', 'Përditësimi i softuerit'],
    likelyFix: 'Shpesh mjafton përditësimi ose riprogramimi. Ndërrimi i ECU-së është i rrallë.',
    sayToMechanic: 'Kontrollo baterinë dhe tokëzimin para se të dyshojmë te kompjuteri.',
    ifIgnored: 'Nëse e injoron, makina mund të kalojë në modalitet emergjence pa fuqi.',
    worstCase: { part: 'Kompjuteri i ri i motorit', price: r(500, 1000) },
  },
  P0700: {
    part: 'Vaji i kutisë',
    partsPrice: r(40, 120),
    labourPrice: r(30, 80),
    checkFirst: ['Kodi i saktë në modulin e kutisë', 'Niveli dhe gjendja e vajit të kutisë'],
    likelyFix: 'Varet nga kodi në modulin e kutisë. Shpesh fillon me ndërrimin e vajit.',
    sayToMechanic: 'Lexo kodin e saktë në modulin e kutisë së shpejtësisë.',
    ifIgnored: 'Nëse e injoron, kutia mund të dëmtohet rëndë (1.500 €+).',
    worstCase: { part: 'Riparimi i kutisë', price: r(600, 2000) },
  },
  P2002: {
    part: 'Pastrimi i DPF',
    partsPrice: r(0, 20),
    labourPrice: r(60, 150),
    checkFirst: ['Sensori i presionit diferencial dhe gypat e tij', 'Rigjenerimi me pajisje diagnostikuese', 'Pastrimi profesional i DPF-së'],
    likelyFix: 'Rigjenerim ose pastrim i DPF-së. Ndërrimi vetëm nëse filtri është i plasur.',
    sayToMechanic: 'Provo rigjenerim ose pastrim të DPF-së para ndërrimit.',
    ifIgnored: 'Nëse e injoron, makina kalon pa fuqi dhe DPF bllokohet plotësisht (900 €+).',
    worstCase: { part: 'Filtri i ri DPF', price: r(600, 1200) },
  },
  P2463: {
    part: 'Rigjenerimi i DPF',
    partsPrice: r(0, 0),
    labourPrice: r(30, 80),
    checkFirst: ['Një udhëtim 20 minuta në autostradë mbi 2.500 rpm', 'Rigjenerimi me pajisje diagnostikuese', 'Valvula EGR dhe injektorët'],
    likelyFix: 'Rigjenerim ose pastrim i DPF-së.',
    sayToMechanic: 'Bëj rigjenerim me pajisje dhe gjej pse po krijohet kaq shumë blozë.',
    ifIgnored: 'Nëse e injoron, DPF bllokohet plotësisht dhe duhet ndërruar (900 €+).',
    worstCase: { part: 'Filtri i ri DPF', price: r(600, 1200) },
  },
  P20EE: {
    part: 'Pastrimi i injektorit AdBlue',
    partsPrice: r(0, 30),
    labourPrice: r(30, 70),
    checkFirst: ['Cilësia e AdBlue', 'Injektori i AdBlue për kristale', 'Sensori NOx'],
    likelyFix: 'Pastrimi i injektorit të AdBlue ose ndërrimi i sensorit NOx.',
    sayToMechanic: 'Kontrollo cilësinë e AdBlue dhe injektorin para katalizatorit SCR.',
    ifIgnored: 'Nëse e injoron, pas disa ndezjeve makina mund të mos ndizet më.',
    worstCase: { part: 'Sensori NOx', price: r(250, 550) },
  },
  U0100: {
    part: 'Kontrolli i telave',
    partsPrice: r(0, 30),
    labourPrice: r(20, 60),
    checkFirst: ['Bateria', 'Siguresat e kompjuterit të motorit', 'Konektorët'],
    likelyFix: 'Riparimi i telit ose konektorit të dëmtuar.',
    sayToMechanic: 'Kontrollo baterinë dhe siguresat para kompjuterit.',
    ifIgnored: 'Nëse e injoron, makina mund të mos ndizet ose të fiket gjatë ngasjes.',
    worstCase: { part: 'Kompjuteri i motorit', price: r(500, 1000) },
  },
  C0035: {
    part: 'Sensori ABS i rrotës',
    partsPrice: r(20, 70),
    labourPrice: r(15, 35),
    checkFirst: ['Pastrimi i sensorit dhe unazës', 'Telat e sensorit'],
    likelyFix: 'Ndërrimi i sensorit ABS të rrotës së përparme majtas.',
    sayToMechanic: 'Pastroje sensorin dhe kontrollo telat para se ta ndërrosh.',
    ifIgnored: 'Nëse e injoron, ABS nuk punon dhe frenimi në rrugë të lagur është më i rrezikshëm.',
  },
};

/** P0301–P0306 share one guide. */
const MISFIRE: RepairGuide = {
  part: 'Qiriu ose bobina e cilindrit',
  partsPrice: r(15, 70),
  labourPrice: r(10, 30),
  checkFirst: [
    'Ndërro bobinën me cilindrin fqinj: nëse gabimi lëviz, problemi është te bobina',
    'Qiriu i atij cilindri',
    'Injektori',
  ],
  likelyFix: 'Ndërrimi i bobinës ose i qiriut të atij cilindri.',
  sayToMechanic: 'Ndërro bobinën me cilindrin fqinj për të parë nëse gabimi lëviz.',
  ifIgnored: 'Nëse e injoron, karburanti i padjegur dëmton katalizatorin (500 €+).',
};

export function repairFor(code: string): RepairGuide | undefined {
  if (/^P030[1-6]$/.test(code)) return MISFIRE;
  return REPAIRS[code];
}

export function totalPrice(guide: RepairGuide): PriceRange {
  return {
    min: guide.partsPrice.min + guide.labourPrice.min,
    max: guide.partsPrice.max + guide.labourPrice.max,
  };
}

/** 1200 → "1.200", without relying on the phone's locale data. */
export function thousands(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatPrice({ min, max }: PriceRange): string {
  const f = thousands;
  return min === max ? `${f(min)} €` : `${f(min)}–${f(max)} €`;
}
