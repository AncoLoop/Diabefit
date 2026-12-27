/* Kleine documentopslag op localStorage: verzamelingen met documenten, met meldingen bij wijzigingen. */
const VOOR = 'eten-en-bewegen:db:';
const GEDEELD = ['recipes', 'plan', 'lunch', 'soep', 'ticks', 'extra'];
const ALLES = [...GEDEELD, 'config', 'pa', 'pb'];
const luisteraars = {};

const lees = c => {
  try {
    return JSON.parse(localStorage.getItem(VOOR + c)) || {};
  } catch {
    return {};
  }
};
const meld = c => (luisteraars[c] || []).forEach(f => f());
const schrijf = (c, docs) => {
  localStorage.setItem(VOOR + c, JSON.stringify(docs));
  meld(c);
};
const splits = pad => {
  const i = pad.lastIndexOf('/');
  return [pad.slice(0, i), pad.slice(i + 1)];
};

export const db = {
  gevuld: () => localStorage.getItem(VOOR + 'recipes') !== null,
  vul: recepten => schrijf('recipes', recepten),
  doc: pad => {
    const [c, id] = splits(pad);
    return {
      async set(data) {
        schrijf(c, { ...lees(c), [id]: data });
      },
      async delete() {
        const d = lees(c);
        delete d[id];
        schrijf(c, d);
      },
    };
  },
  collection: c => ({
    onSnapshot(f) {
      const roep = () => f({ docs: Object.entries(lees(c)).map(([id, d]) => ({ id, data: () => d })) });
      (luisteraars[c] ??= []).push(roep);
      roep();
    },
  }),
};

// een ander tabblad heeft iets gewijzigd
globalThis.addEventListener?.('storage', e => {
  if (e.key?.startsWith(VOOR)) meld(e.key.slice(VOOR.length));
});

/* soort 'menu': alleen gezamenlijke gegevens. soort 'alles': ook profiel en gezondheid. */
export const exporteer = soort => ({
  app: 'eten-en-bewegen',
  versie: 1,
  soort,
  data: Object.fromEntries((soort === 'alles' ? ALLES : GEDEELD).map(c => [c, lees(c)])),
});

const schoon = v => {
  if (typeof v === 'string') return v.replace(/[<>]/g, '');
  if (Array.isArray(v)) return v.map(schoon);
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .filter(([k]) => /^[\w-]{1,80}$/.test(k))
        .map(([k, x]) => [k, schoon(x)]),
    );
  return v;
};

/* Voegt een bestand toe aan wat er al is. Geeft een functie terug die alles herstelt. */
export function importeer(bestand) {
  if (bestand?.app !== 'eten-en-bewegen' || !bestand.data || typeof bestand.data !== 'object') throw new Error('Dit is geen bestand van deze app.');
  if (bestand.versie !== 1) throw new Error('Dit bestand komt uit een andere versie van de app.');
  const cs = ALLES.filter(c => bestand.data[c] && typeof bestand.data[c] === 'object');
  const oud = Object.fromEntries(cs.map(c => [c, lees(c)]));
  const terug = () => cs.forEach(c => schrijf(c, oud[c]));
  try {
    for (const c of cs) {
      const nieuw = Object.fromEntries(Object.entries(schoon(bestand.data[c])).filter(([, d]) => d && typeof d === 'object' && !Array.isArray(d)));
      if (c === 'recipes') for (const [id, r] of Object.entries(nieuw)) if (!r.title) delete nieuw[id];
      schrijf(c, { ...oud[c], ...nieuw });
    }
  } catch (e) {
    terug();
    throw e;
  }
  return terug;
}
