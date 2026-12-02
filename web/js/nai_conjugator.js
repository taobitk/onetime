import { VERBS_MASTER_DICT } from './verbs_dict.js';

const A_ROW = {
  'う': ['わ', 'wa'], 'く': ['か', 'ka'], 'ぐ': ['が', 'ga'], 'す': ['さ', 'sa'],
  'つ': ['た', 'ta'], 'ぬ': ['な', 'na'], 'ぶ': ['ば', 'ba'], 'む': ['ま', 'ma'],
  'る': ['ら', 'ra'],
};

const SPECIAL_NAI = {
  'ある': { kanji: 'ない', kana: 'ない', romaji: 'nai', rule: 'Bất quy tắc: ある → ない' },
  '来る': { kanji: '来ない', kana: 'こない', romaji: 'konai', rule: 'Nhóm 3: 来る (くる) → 来ない (こない)' },
  '持って来る': { kanji: '持って来ない', kana: 'もってこない', romaji: 'motte konai', rule: 'Nhóm 3: 来る (くる) → 来ない (こない)' },
};

export function toNaiForm(verb) {
  if (SPECIAL_NAI[verb.vru_kanji]) return SPECIAL_NAI[verb.vru_kanji];

  const k = verb.vru_kanji;
  const h = verb.vru_kana;
  const r = verb.vru_romaji;

  if (verb.group === 3 && h.endsWith('する')) {
    return {
      kanji: `${k.slice(0, -2)}しない`,
      kana: `${h.slice(0, -2)}しない`,
      romaji: `${r.slice(0, -4)}shinai`,
      rule: 'Nhóm 3: する → しない',
    };
  }

  if (verb.group === 2 && h.endsWith('る')) {
    return {
      kanji: `${k.slice(0, -1)}ない`,
      kana: `${h.slice(0, -1)}ない`,
      romaji: `${r.slice(0, -2)}nai`,
      rule: 'Nhóm 2: Bỏ る thêm ない',
    };
  }

  const last = h.slice(-1);
  const [aKana, aRom] = A_ROW[last] || [last, ''];
  const stemRomLen = last === 'つ' ? 3 : (last === 'う' ? 1 : 2);
  return {
    kanji: `${k.slice(0, -1)}${aKana}ない`,
    kana: `${h.slice(0, -1)}${aKana}ない`,
    romaji: `${r.slice(0, -stemRomLen)}${aRom}nai`,
    rule: last === 'う' ? 'Nhóm 1: う → わない' : `Nhóm 1: Cột う (${last}) → cột あ (${aKana}) + ない`,
  };
}

export async function loadAllVerbsWithMeaning() {
  const meaningMap = new Map();
  try {
    const res = await fetch('/data/vocab/dong_tu.json');
    if (res.ok) {
      const list = await res.json();
      for (const item of list) {
        const cleanTerm = (item.term || '').replace(/\s*\[.*?\]/g, '').trim();
        const cleanMeaning = (item.meaning || '').replace(/\s*\[Nhóm.*?\]/g, '').trim();
        meaningMap.set(`${item.lesson}|${cleanTerm}`, cleanMeaning);
      }
    }
  } catch (e) {
    console.warn('Không tải được dong_tu.json:', e);
  }

  return VERBS_MASTER_DICT.map((v) => {
    const nai = toNaiForm(v);
    const meaning = meaningMap.get(`${v.lesson}|${v.vru_kanji}`) || v.vru_kanji;
    return {
      ...v,
      meaning,
      vnai_kanji: nai.kanji,
      vnai_kana: nai.kana,
      vnai_romaji: nai.romaji,
      nai_rule: nai.rule,
    };
  });
}
