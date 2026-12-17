import type { FaultCode } from '../lib/codes';

/**
 * Starter set of common OBD-II fault codes, explained in Albanian.
 *
 * Review process: each entry is drafted with AI, then reviewed, then checked
 * by a mechanic. `reviewed` stays false until the mechanic has signed it off,
 * and the app shows a notice for unreviewed entries.
 */
export const CODES: FaultCode[] = [
  {
    code: 'P0016',
    title: 'Mospërputhje mes boshtit me bërryla dhe boshtit me gunga',
    meaning:
      'Kompjuteri i motorit sheh që koha e hapjes së valvulave nuk përputhet me pozitën e pistonëve.',
    causes: [
      'Zinxhir ose rrip i distribucionit i zgjatur ose i kapërcyer',
      'Sensori i boshtit me gunga ose me bërryla me defekt',
      'Problem me valvulën e kohës së valvulave (VVT)',
      'Vaj i vjetër ose nivel i ulët vaji',
    ],
    urgency: 'soon',
    askMechanic: [
      'A e keni kontrolluar zinxhirin ose rripin e distribucionit?',
      'A janë kontrolluar sensorët para se të ndërrohet zinxhiri?',
    ],
    reviewed: false,
  },
  {
    code: 'P0087',
    title: 'Presion i ulët i karburantit në shinë',
    meaning: 'Pompa nuk arrin të krijojë presionin e duhur të karburantit për injektorët.',
    causes: [
      'Filtër karburanti i bllokuar',
      'Pompë karburanti e dobësuar (shpesh te motorët me naftë)',
      'Rrjedhje në linjat e karburantit',
      'Sensori i presionit me defekt',
    ],
    urgency: 'soon',
    askMechanic: [
      'A e keni ndërruar filtrin e karburantit para pompës?',
      'A e keni matur presionin me pajisje, apo vetëm keni lexuar kodin?',
    ],
    reviewed: false,
  },
  {
    code: 'P0101',
    title: 'Problem me matësin e rrjedhës së ajrit (MAF)',
    meaning:
      'Sasia e ajrit që mat sensori MAF nuk përputhet me atë që pret kompjuteri i motorit.',
    causes: [
      'Sensori MAF i ndotur ose me defekt',
      'Filtër ajri i bllokuar',
      'Rrjedhje ajri pas sensorit',
    ],
    urgency: 'soon',
    askMechanic: [
      'A mund ta pastroni sensorin MAF para se ta ndërroni?',
      'A e keni kontrolluar filtrin e ajrit?',
    ],
    reviewed: false,
  },
  {
    code: 'P0118',
    title: 'Sinjal i lartë nga sensori i temperaturës së ftohësit',
    meaning: 'Sensori i temperaturës së ujit dërgon sinjal jashtë kufijve normalë.',
    causes: ['Sensori i temperaturës me defekt', 'Tel i prerë ose konektor i lirshëm'],
    urgency: 'soon',
    askMechanic: ['A e keni kontrolluar konektorin dhe telat para se të ndërroni sensorin?'],
    reviewed: false,
  },
  {
    code: 'P0128',
    title: 'Motori nuk ngrohet mjaftueshëm (termostati)',
    meaning:
      'Motori po merr shumë kohë për të arritur temperaturën normale të punës.',
    causes: [
      'Termostati mbetet i hapur',
      'Sensori i temperaturës së ujit me defekt',
      'Nivel i ulët i ftohësit',
    ],
    urgency: 'monitor',
    askMechanic: [
      'A është problemi te termostati apo te sensori?',
      'Sa kushton vetëm termostati, pa punë shtesë?',
    ],
    reviewed: false,
  },
  {
    code: 'P0133',
    title: 'Sonda lambda reagon ngadalë (para katalizatorit)',
    meaning:
      'Sensori i oksigjenit para katalizatorit reagon më ngadalë se duhet.',
    causes: [
      'Sonda lambda e vjetër (zakonisht pas 150.000 km)',
      'Rrjedhje në sistemin e shkarkimit',
      'Problem me ndezjen ose me karburantin',
    ],
    urgency: 'monitor',
    askMechanic: ['A ka rrjedhje në shkarkim para sondës?'],
    reviewed: false,
  },
  {
    code: 'P0171',
    title: 'Përzierje shumë e varfër (Banka 1)',
    meaning:
      'Motori po merr më shumë ajër ose më pak karburant se ç\'duhet, në anën e parë të motorit.',
    causes: [
      'Rrjedhje vakuumi (gyp i plasur, guarnicion)',
      'Sensori MAF i ndotur',
      'Presion i ulët i karburantit ose injektor i bllokuar',
      'Rrjedhje në shkarkim para sondës lambda',
    ],
    urgency: 'soon',
    askMechanic: [
      'A keni bërë test tymi për rrjedhje vakuumi?',
      'A keni kontrolluar sensorin MAF para se të ndërroni pjesë?',
    ],
    reviewed: false,
  },
  {
    code: 'P0172',
    title: 'Përzierje shumë e pasur (Banka 1)',
    meaning: 'Motori po merr më shumë karburant se ç\'duhet, në anën e parë të motorit.',
    causes: [
      'Injektor që rrjedh',
      'Sensori MAF ose sonda lambda me defekt',
      'Filtër ajri i bllokuar',
    ],
    urgency: 'soon',
    askMechanic: ['A janë testuar injektorët?'],
    reviewed: false,
  },
  {
    code: 'P0217',
    title: 'Motori është mbinxehur',
    meaning: 'Temperatura e motorit ka kaluar kufirin e sigurt.',
    causes: [
      'Nivel i ulët i ftohësit ose rrjedhje',
      'Ventilatori i radiatorit nuk punon',
      'Pompë uji ose termostat me defekt',
      'Guarnicion i kokës së motorit i djegur',
    ],
    urgency: 'stop',
    askMechanic: [
      'A është kontrolluar guarnicioni i kokës (test për gaz në ujë)?',
      'Ku është rrjedhja e ftohësit?',
    ],
    reviewed: false,
  },
  {
    code: 'P0234',
    title: 'Turbo jep presion më të lartë se duhet',
    meaning: 'Presioni nga turbina është mbi kufirin e lejuar.',
    causes: [
      'Valvula e turbos (wastegate ose gjeometria e ndryshueshme) e ngecur',
      'Valvula elektromagnetike e kontrollit të turbos me defekt',
      'Sensori i presionit me defekt',
    ],
    urgency: 'soon',
    askMechanic: [
      'A është problemi te turbina apo te valvula e kontrollit?',
      'A mund të pastrohet gjeometria në vend që të ndërrohet turbina?',
    ],
    reviewed: false,
  },
  {
    code: 'P0299',
    title: 'Turbo jep presion më të ulët se duhet',
    meaning: 'Turbina nuk po arrin presionin që pret kompjuteri i motorit.',
    causes: [
      'Gyp i plasur ose i shkëputur i interkulerit',
      'Gjeometria e turbos e ngecur nga bloza',
      'Valvula EGR e ngecur hapur',
      'Turbinë e konsumuar (rrallë)',
    ],
    urgency: 'soon',
    askMechanic: [
      'A i keni kontrolluar gypat e interkulerit për rrjedhje?',
      'Pse mendoni se duhet ndërruar e gjithë turbina?',
    ],
    reviewed: false,
  },
  {
    code: 'P0300',
    title: 'Ndezje e gabuar në cilindra të ndryshëm',
    meaning:
      'Motori ka ndezje të gabuara (dridhje) në më shumë se një cilindër ose në mënyrë të rastësishme.',
    causes: [
      'Qirinj (kandela) të vjetër',
      'Bobina e ndezjes me defekt',
      'Rrjedhje vakuumi',
      'Karburant i dobët ose presion i ulët',
    ],
    urgency: 'soon',
    askMechanic: [
      'Kur janë ndërruar qirinjtë herën e fundit?',
      'A ka ndezje të gabuar në një cilindër më shumë se në të tjerët?',
    ],
    reviewed: false,
  },
  {
    code: 'P0335',
    title: 'Problem me sensorin e boshtit me bërryla',
    meaning:
      'Kompjuteri nuk merr sinjal të rregullt nga sensori që mat rrotullimin e motorit.',
    causes: ['Sensori me defekt', 'Tel i dëmtuar ose konektor i lirshëm'],
    urgency: 'stop',
    askMechanic: ['A e keni kontrolluar konektorin para se të ndërroni sensorin?'],
    reviewed: false,
  },
  {
    code: 'P0340',
    title: 'Problem me sensorin e boshtit me gunga',
    meaning: 'Kompjuteri nuk merr sinjal të rregullt nga sensori i boshtit me gunga.',
    causes: ['Sensori me defekt', 'Tel i dëmtuar', 'Problem me distribucionin'],
    urgency: 'soon',
    askMechanic: ['A janë kontrolluar telat dhe konektori?'],
    reviewed: false,
  },
  {
    code: 'P0380',
    title: 'Problem në qarkun e ngrohëseve (naftë)',
    meaning: 'Kompjuteri sheh defekt në qarkun e ngrohëseve (glow plugs) të motorit me naftë.',
    causes: ['Një ose më shumë ngrohëse të djegura', 'Releja ose moduli i ngrohëseve me defekt'],
    urgency: 'monitor',
    askMechanic: [
      'Sa ngrohëse janë të djegura? A duhet t\'i ndërroni të gjitha?',
    ],
    reviewed: false,
  },
  {
    code: 'P0401',
    title: 'Rrjedhje e pamjaftueshme e EGR',
    meaning:
      'Sistemi që riqarkullon gazrat e shkarkimit (EGR) nuk po lëshon mjaftueshëm gaz.',
    causes: [
      'Valvula EGR e bllokuar nga bloza',
      'Kanalet e EGR të bllokuara',
      'Sensori i pozitës së EGR me defekt',
    ],
    urgency: 'monitor',
    askMechanic: ['A mund të pastrohet valvula EGR në vend që të ndërrohet?'],
    reviewed: false,
  },
  {
    code: 'P0420',
    title: 'Efikasiteti i katalizatorit nën kufi (Banka 1)',
    meaning:
      'Katalizatori nuk po i pastron gazrat e shkarkimit aq mirë sa duhet.',
    causes: [
      'Katalizator i vjetër ose i dëmtuar',
      'Sonda lambda pas katalizatorit me defekt',
      'Rrjedhje në shkarkim',
      'Problem me ndezjen që ka dëmtuar katalizatorin',
    ],
    urgency: 'monitor',
    askMechanic: [
      'A janë testuar sondat lambda para se të ndërrohet katalizatori?',
      'A ka rrjedhje në shkarkim?',
      'Çmimi është për katalizator origjinal apo universal?',
    ],
    reviewed: false,
  },
  {
    code: 'P0430',
    title: 'Efikasiteti i katalizatorit nën kufi (Banka 2)',
    meaning:
      'Katalizatori në anën e dytë të motorit nuk po i pastron gazrat aq mirë sa duhet.',
    causes: [
      'Katalizator i vjetër ose i dëmtuar',
      'Sonda lambda pas katalizatorit me defekt',
      'Rrjedhje në shkarkim',
    ],
    urgency: 'monitor',
    askMechanic: ['A janë testuar sondat lambda para se të ndërrohet katalizatori?'],
    reviewed: false,
  },
  {
    code: 'P0455',
    title: 'Rrjedhje e madhe në sistemin e avujve të karburantit',
    meaning: 'Sistemi që mbledh avujt e benzinës (EVAP) ka një rrjedhje të madhe.',
    causes: [
      'Kapaku i rezervuarit i lirshëm ose i dëmtuar',
      'Gyp i plasur i sistemit EVAP',
      'Valvula e pastrimit me defekt',
    ],
    urgency: 'monitor',
    askMechanic: ['A e keni kontrolluar kapakun e rezervuarit fillimisht?'],
    reviewed: false,
  },
  {
    code: 'P0480',
    title: 'Problem në qarkun e ventilatorit të ftohjes',
    meaning: 'Kompjuteri sheh defekt në qarkun që ndez ventilatorin e radiatorit.',
    causes: ['Releja ose siguresa e ventilatorit', 'Motori i ventilatorit me defekt', 'Tel i dëmtuar'],
    urgency: 'soon',
    askMechanic: ['A e keni kontrolluar releun dhe siguresën para motorit të ventilatorit?'],
    reviewed: false,
  },
  {
    code: 'P0500',
    title: 'Problem me sensorin e shpejtësisë',
    meaning: 'Kompjuteri nuk merr sinjal të rregullt për shpejtësinë e makinës.',
    causes: ['Sensori i shpejtësisë me defekt', 'Problem me sensorin e rrotës (ABS)', 'Tel i dëmtuar'],
    urgency: 'soon',
    askMechanic: ['A ka edhe gabime në sistemin ABS?'],
    reviewed: false,
  },
  {
    code: 'P0505',
    title: 'Problem me kontrollin e xhiros në punë boshe',
    meaning: 'Motori nuk e mban xhiron e rregullt kur makina është e ndalur.',
    causes: ['Trupi i fluturës (gaz) i ndotur', 'Valvula e xhiros me defekt', 'Rrjedhje vakuumi'],
    urgency: 'monitor',
    askMechanic: ['A mund të pastrohet trupi i fluturës para ndërrimit të pjesëve?'],
    reviewed: false,
  },
  {
    code: 'P0524',
    title: 'Presioni i vajit është shumë i ulët',
    meaning: 'Motori nuk po merr vaj me presionin e duhur. Pjesët e motorit mund të fërkohen pa vaj.',
    causes: [
      'Nivel i ulët i vajit',
      'Pompa e vajit e dobësuar',
      'Sensori i presionit të vajit me defekt',
      'Filtër vaji i bllokuar',
    ],
    urgency: 'stop',
    askMechanic: ['A e keni matur presionin e vajit me manometër?'],
    reviewed: false,
  },
  {
    code: 'P0562',
    title: 'Tension i ulët i sistemit elektrik',
    meaning: 'Tensioni i baterisë ose i rrymës është më i ulët se normalja.',
    causes: ['Bateri e dobët', 'Alternator me defekt', 'Kontakt i keq në terminalet e baterisë'],
    urgency: 'soon',
    askMechanic: ['A është testuar bateria dhe alternatori veç e veç?'],
    reviewed: false,
  },
  {
    code: 'P0606',
    title: 'Defekt i brendshëm i kompjuterit të motorit',
    meaning: 'Kompjuteri i motorit (ECU) ka zbuluar një gabim në vetvete.',
    causes: [
      'Tension i paqëndrueshëm ose bateri e dobët',
      'Softuer që ka nevojë për përditësim',
      'ECU me defekt (rrallë)',
    ],
    urgency: 'soon',
    askMechanic: [
      'A është kontrolluar bateria dhe tokëzimi para se të dyshohet te ECU?',
      'A mund të riprogramohet ECU në vend që të ndërrohet?',
    ],
    reviewed: false,
  },
  {
    code: 'P0700',
    title: 'Defekt në sistemin e transmisionit',
    meaning:
      'Kompjuteri i kutisë së shpejtësisë ka regjistruar një gabim. Kodi i saktë është në modulin e kutisë.',
    causes: [
      'Shumë arsye të mundshme: duhet lexuar moduli i kutisë së shpejtësisë',
      'Vaj i vjetër ose nivel i ulët në kutinë automatike',
    ],
    urgency: 'soon',
    askMechanic: [
      'Cili është kodi i saktë në modulin e kutisë së shpejtësisë?',
      'A duhet ndërruar vaji i kutisë para riparimeve të tjera?',
    ],
    reviewed: false,
  },
  {
    code: 'P2002',
    title: 'Efikasiteti i filtrit të grimcave (DPF) nën kufi',
    meaning: 'Filtri i grimcave të motorit me naftë nuk po punon si duhet.',
    causes: [
      'DPF i bllokuar ose i dëmtuar',
      'Sensori i presionit diferencial me defekt',
      'Gypat e sensorit të presionit të plasur',
    ],
    urgency: 'soon',
    askMechanic: [
      'A mund të bëhet rigjenerim ose pastrim i DPF-së në vend të ndërrimit?',
      'A është kontrolluar sensori i presionit diferencial?',
    ],
    reviewed: false,
  },
  {
    code: 'P2463',
    title: 'Grumbullim i blozës në filtrin e grimcave (DPF)',
    meaning: 'Filtri i grimcave është mbushur me blozë dhe duhet të pastrohet.',
    causes: [
      'Shumë udhëtime të shkurtra në qytet',
      'Rigjenerimi automatik nuk përfundon',
      'Problem me EGR ose me injektorët që krijon shumë blozë',
    ],
    urgency: 'soon',
    askMechanic: [
      'A mund të bëhet rigjenerim me pajisje diagnostikuese?',
      'Çfarë po shkakton blozën e tepërt?',
    ],
    reviewed: false,
  },
  {
    code: 'P20EE',
    title: 'Efikasiteti i katalizatorit SCR (AdBlue) nën kufi',
    meaning:
      'Sistemi AdBlue nuk po i ul mjaftueshëm gazrat NOx.',
    causes: [
      'AdBlue me cilësi të dobët ose i kristalizuar',
      'Injektori i AdBlue i bllokuar',
      'Sensori NOx me defekt',
    ],
    urgency: 'soon',
    askMechanic: [
      'A është kontrolluar cilësia e AdBlue?',
      'A është problemi te sensori NOx apo te katalizatori SCR?',
    ],
    reviewed: false,
  },
  {
    code: 'U0100',
    title: 'Humbje e komunikimit me kompjuterin e motorit',
    meaning: 'Modulet e tjera të makinës nuk mund të komunikojnë me kompjuterin e motorit.',
    causes: [
      'Bateri e dobët ose tension i ulët',
      'Tel ose konektor i dëmtuar në rrjetin CAN',
      'Siguresë e djegur e ECU-së',
    ],
    urgency: 'soon',
    askMechanic: ['A është kontrolluar bateria dhe siguresat para kompjuterit?'],
    reviewed: false,
  },
  {
    code: 'C0035',
    title: 'Problem me sensorin e shpejtësisë së rrotës (para majtas)',
    meaning: 'Sensori ABS i rrotës së përparme të majtë nuk jep sinjal të rregullt.',
    causes: ['Sensori ABS me defekt', 'Tel i dëmtuar', 'Unaza e sensorit e ndotur ose e dëmtuar'],
    urgency: 'soon',
    askMechanic: ['A mund të pastrohet sensori para se të ndërrohet?'],
    reviewed: false,
  },
];

const CYLINDER_NUMBERS = ['1', '2', '3', '4', '5', '6'];

/** P0301–P0306: misfire on a single cylinder, generated from one template. */
export const MISFIRE_CODES: FaultCode[] = CYLINDER_NUMBERS.map((n) => ({
  code: `P030${n}`,
  title: `Ndezje e gabuar në cilindrin ${n}`,
  meaning: `Motori ka ndezje të gabuar (dridhje) në cilindrin ${n}.`,
  causes: [
    `Qiri (kandelë) i vjetër në cilindrin ${n}`,
    `Bobina e ndezjes së cilindrit ${n} me defekt`,
    'Injektor i bllokuar',
    'Kompresion i ulët (më rrallë)',
  ],
  urgency: 'soon',
  askMechanic: [
    'A e keni provuar ta ndërroni bobinën me cilindrin fqinj për të parë nëse gabimi lëviz?',
    'Kur janë ndërruar qirinjtë herën e fundit?',
  ],
  reviewed: false,
}));

export const ALL_CODES: FaultCode[] = [...CODES, ...MISFIRE_CODES];
