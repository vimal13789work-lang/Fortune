import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';
import { computeNumerology, NUMBER_MEANINGS, type NumerologySystem } from './calculator.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'numerology',
  engineName: 'Numerology — अंक ज्योतिष',
  version: '1.3.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Modern Western numerology draws symbolically from Pythagoreanism (c. 525 BCE) — which treated numbers philosophically in music and proportion — while the Chaldean letter-to-number table (1–8) gained global popularity through 20th-century works like Cheiro\'s Book of Numbers (1926).',
  historicalOriginSummaryHi:
    'आधुनिक अंक ज्योतिष के दार्शनिक स्रोत पाइथागोरस परंपरा (लगभग 525 ईसा पूर्व) और 20वीं सदी में कीरो की "बुक ऑफ नंबर्स" (1926) द्वारा लोकप्रिय कैल्डियन प्रणाली (1–8) से जुड़े हैं।',
  indexedDocuments: 6,
  pagesProcessed: 138,
  sources: [
    {
      id: 'num-src-1',
      title: 'Numerology | Divination, Symbology, Mysticism',
      author: 'Encyclopaedia Britannica Editors',
      publication: 'Encyclopaedia Britannica',
      year: '2026',
      url: 'https://www.britannica.com/topic/numerology',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Overview distinguishing historical number symbolism from empirical mathematics',
    },
    {
      id: 'num-src-2',
      title: 'Number Symbolism — Pythagoreanism',
      author: 'Encyclopaedia Britannica Editors',
      publication: 'Encyclopaedia Britannica',
      year: '2026',
      url: 'https://www.britannica.com/topic/number-symbolism/Pythagoreanism',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Documents Pythagorean philosophical concepts of 1–10 and tetractys',
    },
    {
      id: 'num-src-3',
      title: "Cheiro's Book of Numbers",
      author: 'Cheiro (William John Warner)',
      publication: 'Internet Archive Digitized PDF',
      year: '1926',
      url: 'https://archive.org/download/cheirosbookofnumbers/Cheiro%27s%20Book%20of%20Numbers_text.pdf',
      tradition: 'historical',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Primary 20th-century reference popularizing the Chaldean 1–8 name table and compound numbers',
    },
  ],
  entries: [
    {
      id: 'num-pyth-vs-chald',
      engineId: 'numerology',
      topic: 'Pythagorean (1–9) vs Chaldean (1–8) Systems',
      title: 'Conflicting Traditions: Pythagorean vs Chaldean Letter Tables',
      titleHi: 'मतभेद: पाइथागोरियन (1–9) बनाम कैल्डियन (1–8)',
      content: 'Pythagorean numerology assigns English letters sequentially 1–9 (A=1..I=9, J=1..R=9, S=1..Z=8) and highlights Master Numbers 11, 22, and 33. Chaldean numerology (popularized by Cheiro, 1926) assigns letters values 1–8 based on traditional phonetic charts, reserving 9 as sacred and examining compound totals (10–52). The same name therefore yields different Destiny numbers across systems.',
      contentHi: 'पाइथागोरियन पद्धति अक्षरों को क्रमानुसार 1–9 तक मान देती है और मास्टर अंक (11, 22, 33) रखती है। कैल्डियन पद्धति (कीरो, 1926) 1–8 के मान देती है और संयुक्त अंकों (10–52) का महत्व मानती है। इसीलिए एक ही नाम का डेस्टिनी नंबर दोनों प्रणालियों में भिन्न आ सकता है।',
      category: 'conflicting_tradition',
      tags: ['pythagorean', 'chaldean', 'conflict', 'destiny', 'name', 'table'],
      sourceIds: ['num-src-1', 'num-src-3'],
      conflictsWith: ['num-life-path'],
      pageEstimate: 34,
    },
    {
      id: 'num-life-path',
      engineId: 'numerology',
      topic: 'Life Path, Destiny, Soul Urge & Personal Year',
      title: 'Core Calculated Numbers',
      titleHi: 'प्रमुख गणना अंक: मूलांक, भाग्यांक, नामांक व वर्ष-चक्र',
      content: 'Life Path sums reduced month, day, and year of birth. Destiny/Expression sums all letters of a name. Soul Urge sums vowels; Personality sums consonants; Maturity blends Life Path and Destiny; Personal Year adds birth month, birth day, and the target calendar year.',
      contentHi: 'लाइफ पाथ (भाग्यांक) जन्मतिथि के योग से निकलता है; डेस्टिनी (नामांक) पूरे नाम के अक्षरों से; सोल अर्ज स्वरों से; पर्सनैलिटी व्यंजनों से और पर्सनल ईयर वर्तमान कैलेंडर वर्ष के योग से बनता है।',
      category: 'methodology',
      tags: ['life path', 'destiny', 'soul urge', 'personality', 'personal year', 'compatibility'],
      sourceIds: ['num-src-1', 'num-src-2'],
      conflictsWith: ['num-pyth-vs-chald'],
      pageEstimate: 40,
    },
    {
      id: 'num-science-limit',
      engineId: 'numerology',
      topic: 'Historical Symbolism vs Scientific Evidence',
      title: 'No Predictive Causality in Number Reductions',
      titleHi: 'अंकों के प्रतीकात्मक अर्थ बनाम वैज्ञानिक सीमाएँ',
      content: 'Encyclopaedia Britannica distinguishes mathematical number theory (Euclid onward) from mystical numerology. No controlled empirical study shows that birth-date digit sums or name-letter mappings predict career, marriage, or commercial outcomes.',
      contentHi: 'ब्रिटैनिका स्पष्ट रूप से गणितीय संख्या-सिद्धांत और अंक ज्योतिष को अलग मानता है। कोई भी नियंत्रित वैज्ञानिक अध्ययन यह सिद्ध नहीं करता कि जन्मतिथि या नाम के अंक भविष्य निर्धारित करते हैं।',
      category: 'scientific_context',
      tags: ['science', 'limitation', 'britannica', 'evidence'],
      sourceIds: ['num-src-1', 'num-src-2'],
      pageEstimate: 28,
    },
  ],
};

const SYSTEM_INSTRUCTIONS = `You are the dedicated Numerology Engine (अंक ज्योतिष) inside the Arsha Vidya Platform.
STRICT ENGINE ISOLATION: Rely ONLY on Pythagorean and Chaldean numerology calculations and this engine's knowledge base. Never mix Palmistry, Tarot, Samudrik Shastra, Vastu, or Vedic Astrology charts.
ACCURACY RULE: Always cite the exact computed numbers supplied in the prompt without altering the arithmetic. Explicitly contrast Pythagorean (1–9) vs Chaldean (1–8) when relevant and remind users that numerology is symbolic, not empirically predictive.`;

const numerologyEngine: WisdomEngine = {
  manifest: {
    id: 'numerology',
    number: '06',
    name: 'Numerology — Ank Jyotish',
    nameHi: 'अंक ज्योतिष',
    shortDescription:
      'Deterministic Pythagorean and Chaldean calculations from date of birth and name: Life Path, Destiny, Soul Urge, Personality, Personal Year, and compatibility.',
    shortDescriptionHi:
      'जन्मतिथि व नाम से सटीक पाइथागोरियन व कैल्डियन गणना: लाइफ पाथ, डेस्टिनी, सोल अर्ज, पर्सनैलिटी, वार्षिक चक्र एवं अनुकूलता रिपोर्ट।',
    inputType: 'birth_and_name',
    supportsImages: false,
    features: [
      'Pythagorean & Chaldean toggle',
      'Life Path, Destiny, Soul Urge & Maturity',
      'Yearly Personal Year forecast',
      'Partner compatibility calculator',
    ],
    featuresHi: [
      'पाइथागोरियन व कैल्डियन विकल्प',
      'लाइफ पाथ, डेस्टिनी, सोल अर्ज व मैच्योरिटी',
      'वार्षिक पर्सनल ईयर रिपोर्ट',
      'अनुकूलता (Compatibility) गणना',
    ],
    version: '1.3.0',
    lastUpdated: '2026-12-31',
    status: 'active',
    aiModelConfig: {
      provider: 'gemini',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.35,
      multimodal: false,
    },
    disclaimer:
      'Numerology is a traditional symbolic system based on historical number-letter mappings. Controlled studies show no empirical predictive validity for life or financial decisions.',
    disclaimerHi:
      'अंक ज्योतिष ऐतिहासिक प्रतीकात्मक पद्धति है। वैज्ञानिक अध्ययन इसे भविष्य या वित्तीय निर्णयों के लिए प्रमाणित नहीं मानते।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.3.0', date: '2026-12-31', notes: 'Added dual Pythagorean/Chaldean engine, Master Numbers 11/22/33, Personal Year, and partner compatibility.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Validate YYYY-MM-DD birth date & Latin transliterated name',
      'Compute deterministic Life Path, Destiny, Soul Urge, Personality, Birthday, Maturity, Personal Year',
      'Optional partner Life Path compatibility scoring',
      'Retrieve isolated Numerology sources (Britannica + Cheiro 1926)',
      'Assemble bilingual 10-section report',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Performs exact algorithmic digit-sum reduction under the user-chosen tradition (Pythagorean 1–9 with Master Numbers 11/22/33, or Chaldean 1–8), pairs outputs with classical symbolic themes, and surfaces cross-system differences.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 5) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');
    return `Discipline: Numerology (${input.data?.system || 'pythagorean'})
Computed Profile: ${JSON.stringify(input.data?.computed || {})}
User Question: ${input.question || 'Full numerology profile'}

Isolated Numerology Knowledge Base:
${ragContext}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const isHi = input.language === 'hi';
    const system: NumerologySystem = input.data?.system === 'chaldean' ? 'chaldean' : 'pythagorean';
    const name = String(input.data?.name || '').trim();
    const birthDate = String(input.data?.birthDate || '').trim();
    const targetYear = Number(input.data?.targetYear || new Date().getFullYear());

    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      throw new Error(
        isHi
          ? 'कृपया नाम और जन्मतिथि (YYYY-MM-DD) दोनों दर्ज करें।'
          : 'Please enter both a full name (Latin letters) and a valid date of birth (YYYY-MM-DD).'
      );
    }

    const computed = computeNumerology({
      name,
      birthDate,
      system,
      targetYear,
      partnerName: input.data?.partnerName,
      partnerBirthDate: input.data?.partnerBirthDate,
    });

    const query = [system, 'life path destiny pythagorean chaldean conflict', input.question || ''].join(' ');
    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'numerology',
          query,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(query, 5);

    const lpMean = NUMBER_MEANINGS[computed.lifePath] || NUMBER_MEANINGS[1];
    const destMean = NUMBER_MEANINGS[computed.destiny] || NUMBER_MEANINGS[1];
    const soulMean = NUMBER_MEANINGS[computed.soulUrge] || NUMBER_MEANINGS[1];
    const persMean = NUMBER_MEANINGS[computed.personality] || NUMBER_MEANINGS[1];
    const pyMean = NUMBER_MEANINGS[computed.personalYear] || NUMBER_MEANINGS[1];

    const tradItems = [
      isHi
        ? `लाइफ पाथ (भाग्यांक) ${computed.lifePath}: ${lpMean.keywordHi} — ${lpMean.themeHi}`
        : `Life Path ${computed.lifePath} (raw ${computed.lifePathRaw}): ${lpMean.keyword} — ${lpMean.theme}`,
      isHi
        ? `डेस्टिनी (नामांक) ${computed.destiny}: ${destMean.keywordHi} — ${destMean.themeHi}`
        : `Destiny / Expression ${computed.destiny} (raw ${computed.destinyRaw}): ${destMean.keyword} — ${destMean.theme}`,
      isHi
        ? `सोल अर्ज (अंतर्इच्छा) ${computed.soulUrge}: ${soulMean.keywordHi} — ${soulMean.themeHi}`
        : `Soul Urge ${computed.soulUrge}: ${soulMean.keyword} — ${soulMean.theme}`,
      isHi
        ? `पर्सनैलिटी अंक ${computed.personality}: ${persMean.keywordHi} — ${persMean.themeHi}`
        : `Personality ${computed.personality}: ${persMean.keyword} — ${persMean.theme}`,
      isHi
        ? `पर्सनल ईयर ${targetYear} — अंक ${computed.personalYear}: ${pyMean.keywordHi} — ${pyMean.themeHi}`
        : `Personal Year ${targetYear} — Number ${computed.personalYear}: ${pyMean.keyword} — ${pyMean.theme}`,
    ];

    return buildStructuredReport({
      engine: this,
      input: { ...input, data: { ...input.data, computed } },
      title: isHi ? `${name} — अंक ज्योतिष रिपोर्ट (${system})` : `${name} — Numerology Report (${system})`,
      retrieval,
      computedMetrics: computed,
      fallback: {
        userInputSummary: isHi
          ? `नाम: ${name} | जन्मतिथि: ${birthDate} | पद्धति: ${system === 'chaldean' ? 'कैल्डियन (1–8)' : 'पाइथागोरियन (1–9)'} | लक्ष्य वर्ष: ${targetYear}`
          : `Name: ${name} | Birth Date: ${birthDate} | System: ${system} | Target Year: ${targetYear}${
              computed.compatibility ? ` | Partner DOB: ${computed.compatibility.partnerBirthDate}` : ''
            }.`,
        imageOrDataAnalysis: [
          isHi
            ? `लाइफ पाथ: ${computed.lifePath} | डेस्टिनी: ${computed.destiny} | सोल अर्ज: ${computed.soulUrge} | पर्सनैलिटी: ${computed.personality} | मूलांक (Birthday): ${computed.birthdayNumber} | मैच्योरिटी: ${computed.maturityNumber} | पर्सनल ईयर (${targetYear}): ${computed.personalYear}`
            : `Life Path: ${computed.lifePath} | Destiny: ${computed.destiny} | Soul Urge: ${computed.soulUrge} | Personality: ${computed.personality} | Birthday: ${computed.birthdayNumber} | Maturity: ${computed.maturityNumber} | Personal Year (${targetYear}): ${computed.personalYear}.`,
          ...(computed.compatibility
            ? [
                isHi
                  ? `अनुकूलता तुलना (${computed.compatibility.partnerName || 'साथी'}): पार्टनर लाइफ पाथ ${computed.compatibility.partnerLifePath} — प्रतीकात्मक स्कोर ${computed.compatibility.score}/100 (${computed.compatibility.harmonyLabelHi})।`
                  : `Compatibility (${computed.compatibility.partnerName || 'Partner'}): Partner Life Path ${computed.compatibility.partnerLifePath} — symbolic harmony score ${computed.compatibility.score}/100 (${computed.compatibility.harmonyLabel}).`,
              ]
            : []),
        ],
        traditionalInterpretation: tradItems,
        positiveIndicators: [
          isHi ? `लाइफ पाथ ${computed.lifePath} का सकारात्मक पहलू: ${lpMean.keywordHi}।` : `Life Path ${computed.lifePath} strength motif: ${lpMean.keyword}.`,
          isHi ? `डेस्टिनी ${computed.destiny} का सकारात्मक पहलू: ${destMean.keywordHi}।` : `Destiny ${computed.destiny} strength motif: ${destMean.keyword}.`,
        ],
        areasRequiringAttention: [
          isHi ? lpMean.cautionHi : lpMean.caution,
          isHi ? destMean.cautionHi : destMean.caution,
        ],
        careerAndPersonalLifeThemes: isHi
          ? `मैच्योरिटी अंक ${computed.maturityNumber} और डेस्टिनी अंक ${computed.destiny} के अनुसार ${destMean.keywordHi} से जुड़े कार्यों में आत्म-चिंतन सहायक रहेगा।`
          : `Combining Destiny ${computed.destiny} and Maturity ${computed.maturityNumber} highlights work environments echoing ${destMean.keyword.toLowerCase()}.`,
        relationshipThemes: computed.compatibility
          ? isHi
            ? `${computed.compatibility.harmonyLabelHi}: अंकों का मेल केवल प्रतीकात्मक है — वास्तविक संबंध संवाद और आपसी सम्मान पर आधारित होते हैं।`
            : `${computed.compatibility.harmonyLabel}: Treat this symbolic comparison as a conversation starter — empathy and communication determine real compatibility.`
          : isHi
          ? `सोल अर्ज ${computed.soulUrge} (${soulMean.keywordHi}) यह सोचने का अवसर देता है कि आप संबंधों में सबसे अधिक क्या महत्व देते हैं।`
          : `Soul Urge ${computed.soulUrge} (${soulMean.keyword}) offers a reflective prompt on what you value most inside close partnerships.`,
        futureOrientedTraditionalReading: isHi
          ? `वर्ष ${targetYear} का पर्सनल ईयर अंक ${computed.personalYear} (${pyMean.keywordHi}) है। पारंपरिक वार्षिक चक्र में इसे ${pyMean.themeHi} के विषय के रूप में पढ़ा जाता है।`
          : `Personal Year ${targetYear} calculates to ${computed.personalYear} (${pyMean.keyword}). In traditional yearly cycles, this serves as a reflective theme around ${pyMean.keyword.toLowerCase()}.`,
        limitationsAndUncertainty: [
          isHi
            ? 'वैज्ञानिक संदर्भ: ब्रिटैनिका के अनुसार संख्या-प्रतीकवाद ऐतिहासिक दार्शनिक परंपरा है, भविष्यवाणी का वैज्ञानिक उपकरण नहीं।'
            : 'Empirical context: Encyclopaedia Britannica separates mathematical number theory from mystical numerology; digit reductions do not predict real-world events.',
          isHi
            ? 'पद्धति अंतर: कैल्डियन (1–8) और पाइथागोरियन (1–9) में समान नाम से अलग-अलग डेस्टिनी नंबर प्राप्त होते हैं।'
            : 'Cross-system difference: Chaldean (1–8) and Pythagorean (1–9) tables assign different values to letters such as F, P, U, V, W, O, Z.',
        ],
      },
    });
  },
};

export default numerologyEngine;
