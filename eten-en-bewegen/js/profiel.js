/* Standaardprofiel. Eigen waarden staan alleen op het toestel (config/profiel), nooit in deze repo. */
export const STD = {
  naamA: 'Persoon 1',
  naamB: 'Persoon 2',
  allergie: '',
  startKg: null,
  doelKg: null,
  planStart: '',
  planWeken: 15,
  zondag: 'Bij de koffie',
  // i = dag (0 is maandag), m = minuten, fix = vaste tijd in `at`
  train: [
    { i: 0, n: 'Kracht, hele lichaam', m: 45, x: 'Squat, borst, rug, schouders en buik. 3 × 8-12.' },
    { i: 2, n: 'Kracht thuis', m: 30, x: 'Squats, push-ups, roeien met gewicht of elastiek, plank. 3 × 8-12.' },
    { i: 4, n: 'Kracht thuis, kort', m: 20, x: 'Uitvalspas, schouderdruk, heupheffen, zijplank. 3 × 8-12.' },
    { i: 5, n: 'Rustig fietsen', m: 60, x: 'Tempo waarbij je nog kunt praten. Neem snelle suikers mee.' },
  ],
  voorB: {
    eerst: null, // optioneel startscherm: {titel, tekst: [], knop}
    titel: 'Rustig aan',
    tekst: ['Wil je afvallen? Ongeveer een halve kilo per week is een goed tempo. Langzamer mag ook.'],
    punten: [
      'Sla geen maaltijden over.',
      'Maak bij het avondeten je halve bord groente.',
      'Pesto en mayonaise: 1 eetlepel. Kaas: 30 gram.',
      'Kies vaker volkorenbrood dan een witte bol.',
    ],
    letop: [],
    // [id, titel, uitleg, ook tonen tijdens het startscherm]
    ideeen: [
      ['wandel', 'Een blokje om', '10 minuten is al goed.', 1],
      ['dans', 'Dansen in de keuken', 'Drie nummers achter elkaar.', 0],
      ['zwem', 'Zwemmen', 'Rustige baantjes.', 0],
      ['pil', 'Pilates of yoga', 'Een les of een video van 20 minuten.', 0],
      ['samen', 'Badminton of padel', 'Meer gezellig dan sport.', 0],
      ['fiets', 'Boodschappen op de fiets', 'Beweging zonder dat het sport heet.', 0],
    ],
  },
};

const woorden = tekst =>
  String(tekst || '')
    .toLowerCase()
    .split(/[,;\n]/)
    .map(w => w.trim())
    .filter(Boolean);

/* 'appel, kers' wordt 'appel of kers' */
export const allergieLabel = tekst => {
  const w = woorden(tekst);
  return w.length > 1 ? w.slice(0, -1).join(', ') + ' of ' + w.at(-1) : w[0] || '';
};

/* Woorden die het allergeen niet zijn, maar er wel op lijken. */
const GEEN = /aardappel|sinaasappel|granaatappel|tuinkers|waterkers|kerstoma|kokosno|muskaatno|nootmuskaat/g;
/* Andere namen voor hetzelfde. Liever een keer te vaak een label dan te weinig. */
const OOK = [
  [/^appel/, ['appel', 'goudrenet', 'elstar', 'jonagold', 'cider']],
  [/^kers/, ['kers']],
  [/^(noten|noot)$/, ['noten', 'noot', 'walno', 'hazelno', 'amandel', 'cashew', 'pecan', 'pistache', 'pesto']],
  [/^pinda/, ['pinda', 'saté', 'satay']],
  [/^(ei|eieren)$/, ['eieren', ' ei ', 'omelet', 'mayonaise']],
  [/^(melk|zuivel|lactose)/, ['melk', 'zuivel', 'kaas', 'yoghurt', 'kwark', 'room', 'boter', 'mozzarella', 'feta', 'parmezaan', 'hüttenkäse', 'crème']],
  [
    /^gluten|^tarwe/,
    [
      'gluten',
      'tarwe',
      'brood',
      'pasta',
      'penne',
      'fusilli',
      'macaroni',
      'spaghetti',
      'lasagne',
      'vermicelli',
      'noedel',
      'mie',
      'wrap',
      'bloem ',
      'panko',
      'couscous',
      'bagel',
      'pistolet',
      'ciabatta',
      'piadina',
      'pita',
    ],
  ],
  [/^vis$/, ['vis', 'zalm', 'tonijn', 'kabeljauw', 'ansjovis']],
];

export function heeftAllergeen(tekst, recept) {
  if (!recept) return false;
  const zoek = woorden(tekst).flatMap(w => OOK.find(([p]) => p.test(w))?.[1] || [w]);
  if (!zoek.length) return false;
  const inhoud = [recept.title, ...(recept.ing || []).map(x => x.n)]
    .map(
      t =>
        ' ' +
        String(t || '')
          .toLowerCase()
          .replace(GEEN, '')
          .replace(/[^\p{L}\d]+/gu, ' ') +
        ' ',
    )
    .join('|');
  return zoek.some(z => inhoud.includes(z));
}
