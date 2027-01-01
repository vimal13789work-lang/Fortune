export type NumerologySystem = 'pythagorean' | 'chaldean';

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

// Traditional Cheiro (1926) Chaldean letter values (1–8; 9 omitted by tradition)
const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export function reduceNumber(num: number, preserveMasters = true): number {
  let n = Math.abs(Math.trunc(num));
  while (n > 9) {
    if (preserveMasters && (n === 11 || n === 22 || n === 33)) return n;
    n = String(n)
      .split('')
      .reduce((sum, ch) => sum + Number(ch), 0);
  }
  return n;
}

export function cleanLatinLetters(input: string): string {
  return input
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z]/g, '');
}

export function sumLetters(text: string, system: NumerologySystem, mode: 'all' | 'vowels' | 'consonants'): number {
  const table = system === 'chaldean' ? CHALDEAN_MAP : PYTHAGOREAN_MAP;
  const letters = cleanLatinLetters(text);
  let total = 0;
  for (const ch of letters) {
    const isVowel = VOWELS.has(ch);
    if (mode === 'vowels' && !isVowel) continue;
    if (mode === 'consonants' && isVowel) continue;
    total += table[ch] || 0;
  }
  return total;
}

export interface NumerologyProfile {
  system: NumerologySystem;
  name: string;
  birthDate: string;
  targetYear: number;
  lifePath: number;
  lifePathRaw: number;
  destiny: number;
  destinyRaw: number;
  soulUrge: number;
  personality: number;
  birthdayNumber: number;
  maturityNumber: number;
  personalYear: number;
  compatibility?: {
    partnerName?: string;
    partnerBirthDate: string;
    partnerLifePath: number;
    score: number;
    harmonyLabel: string;
    harmonyLabelHi: string;
  };
}

export const NUMBER_MEANINGS: Record<
  number,
  { keyword: string; keywordHi: string; theme: string; themeHi: string; caution: string; cautionHi: string }
> = {
  1: { keyword: 'Initiative & Independence', keywordHi: 'पहल और स्वतंत्रता', theme: 'Traditionally associated with pioneering effort, self-direction, and originality.', themeHi: 'पारंपरिक रूप से नेतृत्व, आत्मनिर्भरता और नई पहल का प्रतीक माना जाता है।', caution: 'Watch against stubbornness or going it alone too rigidly.', cautionHi: 'अत्यधिक हठ या अकेले निर्णय लेने की प्रवृत्ति से संतुलन रखें।' },
  2: { keyword: 'Harmony & Cooperation', keywordHi: 'सामंजस्य और सहयोग', theme: 'Associated with diplomacy, partnership, receptivity, and patient mediation.', themeHi: 'कूटनीति, साझेदारी, संवेदनशीलता और धैर्यपूर्ण समन्वय से जोड़ा जाता है।', caution: 'Avoid over-accommodating at the cost of your own boundaries.', cautionHi: 'अन्य लोगों की सहमति में अपनी सीमाओं को न भूलें।' },
  3: { keyword: 'Expression & Creativity', keywordHi: 'अभिव्यक्ति और रचनात्मकता', theme: 'Linked to storytelling, humor, sociability, and artistic vitality.', themeHi: 'संवाद, कलात्मकता, उत्साह और रचनात्मक अभिव्यक्ति का प्रतीक।', caution: 'Channel enthusiasm into follow-through to prevent scattered projects.', cautionHi: 'बिखरे हुए कार्यों के बजाय एक समय में कुछ प्राथमिकताओं पर ध्यान दें।' },
  4: { keyword: 'Structure & Stewardship', keywordHi: 'संरचना और अनुशासन', theme: 'Represents steady craft, practical organization, reliability, and strong foundations.', themeHi: 'व्यावहारिक योजना, विश्वसनीयता, परिश्रम और मजबूत आधार का प्रतीक।', caution: 'Leave space for flexibility when routines need updating.', cautionHi: 'अत्यधिक कठोरता से बचकर अनुकूलनशीलता बनाए रखें।' },
  5: { keyword: 'Change & Curiosity', keywordHi: 'परिवर्तन और जिज्ञासा', theme: 'Traditionally linked to adaptability, travel, learning, and resourceful variety.', themeHi: 'अनुकूलनशीलता, यात्रा, नवीन अनुभवों और जिज्ञासा का प्रतीक।', caution: 'Balance novelty with steady commitments and budgeting.', cautionHi: 'बदलाव की इच्छा को स्थिर प्राथमिकताओं के साथ संतुलित करें।' },
  6: { keyword: 'Care & Responsibility', keywordHi: 'देखभाल और उत्तरदायित्व', theme: 'Associated with family stewardship, service, harmony, and aesthetic balance.', themeHi: 'परिवार, सेवा, सौंदर्य-बोध और ज़िम्मेदारी की भावना से जुड़ा।', caution: 'Guard against rescuing others at the expense of self-care.', cautionHi: 'दूसरों की देखभाल करते समय अपने विश्राम व संतुलन का भी ध्यान रखें।' },
  7: { keyword: 'Inquiry & Introspection', keywordHi: 'अन्वेषण और आत्मचिंतन', theme: 'Linked to research, philosophical questioning, solitude, and quiet discernment.', themeHi: 'गहन अध्ययन, शोध, एकांत चिंतन और विवेकशील विश्लेषण का प्रतीक।', caution: 'Pair private reflection with open social connection.', cautionHi: 'अत्यधिक एकांत से बचें और विश्वासपात्र लोगों से संवाद रखें।' },
  8: { keyword: 'Management & Resilience', keywordHi: 'प्रबंधन और धैर्य', theme: 'Associated with long-term planning, accountability, material stewardship, and endurance.', themeHi: 'दीर्घकालिक लक्ष्य, संगठन क्षमता, धैर्य और व्यावहारिक नेतृत्व का प्रतीक।', caution: 'Keep ambition grounded in ethics, rest, and fairness.', cautionHi: 'महत्वाकांक्षा को नैतिकता और स्वास्थ्यकर संतुलन से जोड़कर रखें।' },
  9: { keyword: 'Perspective & Compassion', keywordHi: 'व्यापक दृष्टिकोण और करुणा', theme: 'Traditionally reflects humanitarian ideals, closure of cycles, and generous wisdom.', themeHi: 'सहानुभूति, व्यापक दृष्टि, अनुभवों के समापन और उदारता का प्रतीक।', caution: 'Release outdated attachments gently before starting anew.', cautionHi: 'पुरानी बातों को समय पर छोड़कर नए अवसरों को स्थान दें।' },
  11: { keyword: 'Master 11 — Intuition & Insight', keywordHi: 'मास्टर अंक 11 — अंतर्ज्ञान', theme: 'In modern Pythagorean numerology, Master Number 11 symbolizes heightened sensitivity, inspiration, and idealism (reduces to 2).', themeHi: 'पाइथागोरियन अंक शास्त्र में 11 को प्रेरणा और संवेदनशीलता का मास्टर अंक माना जाता है (मूल अंक 2)।', caution: 'Ground big ideas with calm rest and practical routines.', cautionHi: 'ऊँचे विचारों को शांत दिनचर्या व व्यावहारिक कदमों से स्थिर रखें।' },
  22: { keyword: 'Master 22 — Practical Vision', keywordHi: 'मास्टर अंक 22 — व्यावहारिक दृष्टि', theme: 'Traditionally called the "Master Builder," combining long-range vision with disciplined execution (reduces to 4).', themeHi: 'इसे पारंपरिक रूप से बड़े विचारों को व्यावहारिक रूप देने वाला मास्टर अंक कहा जाता है (मूल अंक 4)।', caution: 'Pace large ambitions step by step to avoid burnout.', cautionHi: 'बड़े लक्ष्यों को छोटे चरणों में बाँटकर थकान से बचें।' },
  33: { keyword: 'Master 33 — Teaching & Service', keywordHi: 'मास्टर अंक 33 — मार्गदर्शन व सेवा', theme: 'Rare master number emphasizing compassionate teaching, mentorship, and community contribution (reduces to 6).', themeHi: 'सेवा, मार्गदर्शन और करुणा से जुड़ा मास्टर अंक (मूल अंक 6)।', caution: 'Maintain healthy boundaries when supporting others.', cautionHi: 'सेवा के साथ अपनी व्यक्तिगत सीमाएँ बनाए रखें।' },
};

export function calculateLifePath(birthDate: string): { raw: number; value: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  if (!m) {
    throw new Error('Birth date must use YYYY-MM-DD format.');
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1850 || year > 2100) {
    throw new Error('Birth date values are out of valid calendar range.');
  }
  const rMonth = reduceNumber(month);
  const rDay = reduceNumber(day);
  const rYear = reduceNumber(
    String(year)
      .split('')
      .reduce((s, d) => s + Number(d), 0)
  );
  const raw = rMonth + rDay + rYear;
  return { raw, value: reduceNumber(raw) };
}

export function calculatePersonalYear(birthDate: string, targetYear: number): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  if (!m) return 1;
  const month = Number(m[2]);
  const day = Number(m[3]);
  const yearSum = String(targetYear)
    .split('')
    .reduce((s, d) => s + Number(d), 0);
  return reduceNumber(reduceNumber(month, false) + reduceNumber(day, false) + reduceNumber(yearSum, false), false);
}

function compatibilityScore(a: number, b: number): { score: number; label: string; labelHi: string } {
  const x = reduceNumber(a, false);
  const y = reduceNumber(b, false);
  if (x === y) return { score: 86, label: 'Mirroring Resonance (Shared Rhythm)', labelHi: 'समान लय एवं साझा दृष्टिकोण' };
  const diff = Math.abs(x - y);
  const sameTriad = x % 3 === y % 3;
  if (sameTriad) return { score: 90, label: 'Complementary Triad (Traditional Harmony)', labelHi: 'पूरक त्रिकोण (पारंपरिक सामंजस्य)' };
  if (diff === 1 || diff === 8) return { score: 74, label: 'Growth Contrast (Complementary Strengths)', labelHi: 'पूरक विविधता (सीखने के अवसर)' };
  if ((x + y) === 9 || (x + y) === 10) return { score: 82, label: 'Balanced Polarity', labelHi: 'संतुलित ध्रुवता' };
  return { score: 70, label: 'Dynamic Learning Pairing', labelHi: 'गतिशील संवाद व समन्वय' };
}

export function computeNumerology(params: {
  name: string;
  birthDate: string;
  system: NumerologySystem;
  targetYear?: number;
  partnerName?: string;
  partnerBirthDate?: string;
}): NumerologyProfile {
  const { name, birthDate, system, partnerName, partnerBirthDate } = params;
  const targetYear = params.targetYear || new Date().getFullYear();

  const lp = calculateLifePath(birthDate);
  const destinyRaw = sumLetters(name, system, 'all');
  const soulRaw = sumLetters(name, system, 'vowels');
  const persRaw = sumLetters(name, system, 'consonants');
  const day = Number(birthDate.split('-')[2]);

  const destiny = reduceNumber(destinyRaw);
  const soulUrge = reduceNumber(soulRaw);
  const personality = reduceNumber(persRaw);
  const birthdayNumber = reduceNumber(day, true);
  const maturityNumber = reduceNumber(lp.value + destiny, true);
  const personalYear = calculatePersonalYear(birthDate, targetYear);

  const profile: NumerologyProfile = {
    system,
    name: name.trim(),
    birthDate,
    targetYear,
    lifePath: lp.value,
    lifePathRaw: lp.raw,
    destiny,
    destinyRaw,
    soulUrge,
    personality,
    birthdayNumber,
    maturityNumber,
    personalYear,
  };

  if (partnerBirthDate && /^\d{4}-\d{2}-\d{2}$/.test(partnerBirthDate.trim())) {
    const partnerLP = calculateLifePath(partnerBirthDate.trim());
    const comp = compatibilityScore(lp.value, partnerLP.value);
    profile.compatibility = {
      partnerName: partnerName?.trim() || undefined,
      partnerBirthDate: partnerBirthDate.trim(),
      partnerLifePath: partnerLP.value,
      score: comp.score,
      harmonyLabel: comp.label,
      harmonyLabelHi: comp.labelHi,
    };
  }

  return profile;
}
