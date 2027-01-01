import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';
import { FULL_TAROT_DECK, getTarotCardById, TAROT_SPREADS } from '../shared/tarotDeck.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'tarot',
  engineName: 'Tarot Reading — टैरो विद्या',
  version: '1.3.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Playing-card Tarot decks originated in 15th-century northern Italy (tarocchi) as trick-taking card games. Esoteric divinatory reading emerged in late 18th-century France and was codified globally in 1909–1910 through Arthur Edward Waite and Pamela Colman Smith\'s Rider–Waite–Smith deck and Waite\'s "The Pictorial Key to the Tarot" (1910).',
  historicalOriginSummaryHi:
    'टैरो ताश के पत्तों की शुरुआत 15वीं सदी के उत्तरी इटली में एक खेल (tarocchi) के रूप में हुई थी। प्रतीकात्मक पठन 18वीं सदी के अंत में फ़्रांस में विकसित हुआ और 1909–1910 में आर्थर एडवर्ड वेट तथा पामेला कोलमैन स्मिथ के डेक व "द पिक्टोरियल की टू द टैरो" (1910) द्वारा विश्व भर में प्रचलित हुआ।',
  indexedDocuments: 8,
  pagesProcessed: 212,
  sources: [
    {
      id: 'tarot-src-1',
      title: 'The Pictorial Key to the Tarot (Illustrated Key to the Tarot)',
      author: 'Arthur Edward Waite',
      publication: 'William Rider & Son, Ltd. (Project Gutenberg #43548)',
      year: '1910',
      url: 'https://www.gutenberg.org/ebooks/43548',
      tradition: 'historical',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Foundational English divinatory manual accompanying the Waite–Smith deck',
    },
    {
      id: 'tarot-src-2',
      title: 'The Pictorial Key to the Tarot (Scanned Edition)',
      author: 'Arthur Edward Waite',
      publication: 'Internet Archive',
      year: '1910',
      url: 'https://archive.org/details/A.EWaiteThePictorialKeyToTheTarot',
      tradition: 'historical',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Digitized 1910 edition scan',
    },
    {
      id: 'tarot-src-3',
      title: 'Pamela Colman Smith — Biography & Waite–Smith Tarot Innovation',
      author: 'Wikipedia Contributors',
      publication: 'Wikimedia Foundation',
      year: '2026',
      url: 'https://en.wikipedia.org/wiki/Pamela_Colman_Smith',
      tradition: 'institutional',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Documents Smith\'s scenic Minor Arcana illustrations contrasted with earlier Marseilles pip cards',
    },
  ],
  entries: [
    {
      id: 'tarot-hist-origin',
      engineId: 'tarot',
      topic: 'Historical Origin of Tarot vs Esoteric Reading',
      title: 'Tarot: From 15th-Century Game to Symbolic Deck',
      titleHi: 'टैरो का इतिहास: खेल से प्रतीकात्मक पठन तक',
      content: 'Earlier tarot decks (such as Tarot de Marseille) carried simple numbered pip cards for the Minor Arcana. In 1909–1910, Pamela Colman Smith illustrated every Minor Arcana card with rich human scenes under A. E. Waite\'s conceptual direction, creating the modern visual storytelling language of Tarot.',
      contentHi: 'पहले के मार्सेल जैसे डेक में माइनर आर्काना के पत्ते सामान्य चिह्नों वाले होते थे। 1909–1910 में पामेला कोलमैन स्मिथ ने आर्थर वेट के साथ प्रत्येक पत्ते को जीवंत दृश्यों से चित्रित किया।',
      category: 'historical',
      tags: ['history', 'waite', 'smith', 'marseille', 'major', 'minor', 'origin'],
      sourceIds: ['tarot-src-1', 'tarot-src-3'],
      pageEstimate: 36,
    },
    {
      id: 'tarot-reversals',
      engineId: 'tarot',
      topic: 'Upright vs Reversed Card Conventions',
      title: 'Conflicting Traditions: Reversed Cards',
      titleHi: 'मतभेद: उल्टे (Reversed) कार्डों की व्याख्या',
      content: 'Waite (1910) records distinct divinatory reversals for every card (often signifying blocked energy, delay, or inverted emphasis). However, some contemporary readers and Marseille/Thoth-influenced traditions omit reversals entirely, arguing every card already encompasses shadow and light themes.',
      contentHi: 'वेट (1910) ने प्रत्येक कार्ड के लिए सीधे और उल्टे अर्थ अलग-अलग दिए हैं। किंतु कई आधुनिक और कुछ पारंपरिक पाठक उल्टे कार्ड का उपयोग नहीं करते और प्रत्येक कार्ड में सकारात्मक व चुनौतीपूर्ण दोनों पहलू देखते हैं।',
      category: 'conflicting_tradition',
      tags: ['reversed', 'upright', 'conflict', 'interpretation', 'meaning'],
      sourceIds: ['tarot-src-1'],
      conflictsWith: ['tarot-spreads'],
      pageEstimate: 28,
    },
    {
      id: 'tarot-spreads',
      engineId: 'tarot',
      topic: 'One-Card, Three-Card & Celtic Cross Spreads',
      title: 'Classical Spread Structures',
      titleHi: 'एक-कार्ड, तीन-कार्ड एवं सेल्टिक क्रॉस स्प्रेड',
      content: 'The 10-card Celtic Cross spread was popularized in Part III of Waite\'s "The Pictorial Key to the Tarot" (1910) to examine a situation across immediate tension, foundation, recent past, conscious aim, near trend, inner stance, environment, hopes/fears, and reflective outcome. One-card and three-card (Past/Present/Future) spreads offer lighter reflective frames.',
      contentHi: '10-कार्ड सेल्टिक क्रॉस स्प्रेड को वेट (1910) की पुस्तक के तीसरे भाग से व्यापक प्रसिद्धि मिली। एक-कार्ड व तीन-कार्ड स्प्रेड सरल और स्पष्ट आत्म-चिंतन ढाँचा देते हैं।',
      category: 'methodology',
      tags: ['spread', 'celtic cross', 'three card', 'one card', 'past', 'present', 'future'],
      sourceIds: ['tarot-src-1', 'tarot-src-2'],
      conflictsWith: ['tarot-reversals'],
      pageEstimate: 42,
    },
    {
      id: 'tarot-suits',
      engineId: 'tarot',
      topic: 'Four Suits & Elemental Correspondences',
      title: 'Wands, Cups, Swords & Pentacles',
      titleHi: 'चार सूट: छड़ियाँ, कप, तलवारें एवं पेंटाकल्स',
      content: 'Wands (Fire) correspond to initiative and creativity; Cups (Water) to emotion and relationships; Swords (Air) to intellect, communication, and tension; Pentacles (Earth) to livelihood, craft, and material stability. Major Arcana cards (0–21) highlight broader thematic turning points.',
      contentHi: 'छड़ियाँ (अग्नि) पहल व ऊर्जा, कप (जल) भावना व संबंध, तलवारें (वायु) विचार व संवाद, और पेंटाकल्स (पृथ्वी) कार्य व स्थिरता का प्रतिनिधित्व करते हैं।',
      category: 'symbol',
      tags: ['wands', 'cups', 'swords', 'pentacles', 'suits', 'elements', 'love', 'career', 'finance'],
      sourceIds: ['tarot-src-1'],
      pageEstimate: 54,
    },
    {
      id: 'tarot-death-tower',
      engineId: 'tarot',
      topic: 'Symbolic Reading of Death & The Tower',
      title: 'Non-Literal Symbolism: Death & The Tower',
      titleHi: 'प्रतीकात्मक अर्थ: डेथ और द टॉवर',
      content: 'Ethical tarot literature emphasizes that Major Arcana cards such as Death (XIII) and The Tower (XVI) represent psychological transition, ending outdated chapters, and questioning fragile assumptions — never literal prophecies of physical harm.',
      contentHi: 'नैतिक टैरो साहित्य स्पष्ट करता है कि डेथ (XIII) और द टॉवर (XVI) जैसे कार्ड कभी भी वास्तविक मृत्यु या शारीरिक क्षति की भविष्यवाणी नहीं होते; वे रूपांतरण और पुरानी मान्यताओं के बदलने के प्रतीक हैं।',
      category: 'modern_interpretation',
      tags: ['death', 'tower', 'symbol', 'transformation', 'ethics'],
      sourceIds: ['tarot-src-1'],
      pageEstimate: 22,
    },
    {
      id: 'tarot-psychology-limit',
      engineId: 'tarot',
      topic: 'Limitations & Reflective Framing',
      title: 'Random Draw vs Predictive Certainty',
      titleHi: 'यादृच्छिक कार्ड चयन बनाम निश्चित भविष्यवाणी',
      content: 'Card draws are randomized symbolic prompts. They hold no scientifically demonstrated causal power over future events, finances, or medical outcomes. Their practical value lies in structured journaling, creative reframing, and surfacing unexamined questions.',
      contentHi: 'कार्ड का चुनाव एक यादृच्छिक प्रतीकात्मक प्रक्रिया है। इसमें भविष्य तय करने की कोई वैज्ञानिक शक्ति नहीं है; इसका वास्तविक लाभ आत्म-चिंतन और नए दृष्टिकोण खोजने में है।',
      category: 'scientific_context',
      tags: ['science', 'limitation', 'random', 'uncertainty', 'guidance'],
      sourceIds: ['tarot-src-1'],
      pageEstimate: 30,
    },
  ],
};

const SYSTEM_INSTRUCTIONS = `You are the dedicated Tarot AI Engine (टैरो विद्या) inside the Arsha Vidya Platform.
STRICT ENGINE ISOLATION: Rely exclusively on Rider-Waite-Smith Tarot symbolism (A. E. Waite, 1910) and this engine's Tarot Knowledge Base. Never invoke Palmistry, Samudrik Shastra, Numerology calculations, Vastu, or Astrology charts.
GUIDELINES:
- Explain EVERY selected card individually in its spread position and orientation (upright vs reversed).
- Frame Death, Tower, Devil, and Swords cards strictly as symbolic transitions or reflections — never literal doom, illness, or death predictions.
- Note that reversed-card conventions vary between Waite (1910) and non-reversal schools.`;

const tarotEngine: WisdomEngine = {
  manifest: {
    id: 'tarot',
    number: '03',
    name: 'Tarot Reading — Waite–Smith Deck',
    nameHi: 'टैरो विद्या',
    shortDescription:
      'Interactive 78-card Rider–Waite–Smith deck with one-card, three-card, and 10-card Celtic Cross spreads, upright/reversed meanings, and domain focus.',
    shortDescriptionHi:
      'एक-कार्ड, तीन-कार्ड और 10-कार्ड सेल्टिक क्रॉस स्प्रेड, सीधे व उल्टे अर्थों तथा प्रेम, करियर, वित्त व व्यक्तिगत विकास विषय के साथ 78-कार्ड का इंटरैक्टिव टैरो डेक।',
    inputType: 'interactive_cards',
    supportsImages: false,
    features: [
      'Full 78-card interactive deck',
      '1-card, 3-card & Celtic Cross spreads',
      'Upright & reversed traditional meanings',
      'Love, career, finance & growth themes',
    ],
    featuresHi: [
      'पूर्ण 78-कार्ड इंटरैक्टिव डेक',
      '1-कार्ड, 3-कार्ड व सेल्टिक क्रॉस स्प्रेड',
      'सीधे व उल्टे कार्डों की व्याख्या',
      'प्रेम, करियर, वित्त व व्यक्तिगत विकास',
    ],
    version: '1.3.0',
    lastUpdated: '2026-12-31',
    status: 'active',
    aiModelConfig: {
      provider: 'gemini',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.45,
      multimodal: false,
    },
    disclaimer:
      'Tarot cards are randomized symbolic prompts rooted in historical imagery (Waite–Smith, 1910). They do not predict literal future events or replace financial, legal, or medical advice.',
    disclaimerHi:
      'टैरो कार्ड यादृच्छिक प्रतीकात्मक माध्यम हैं। ये किसी निश्चित भविष्य की गारंटी नहीं देते और वित्तीय, कानूनी या चिकित्सीय सलाह का विकल्प नहीं हैं।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.3.0', date: '2026-12-31', notes: 'Corrected name display and added complete 78-card bilingual deck plus Waite 1910 Gutenberg verification.' },
      { version: '1.1.0', date: '2026-12-05', notes: 'Added Celtic Cross 10-card positional mapping and reversed-card tradition conflict notes.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Validate selected card IDs, orientations, spread type, and focus domain',
      'Resolve each card from the verified 78-card bilingual deck',
      'Query isolated Tarot Knowledge Base (Waite 1910 + reversal conflicts)',
      'Synthesize per-card and spread-level reflective reading report',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Maps user-selected cards from the 78-card Waite–Smith Tarot deck into positional spread slots (One-Card, Three-Card Past/Present/Future, or 10-Card Celtic Cross), interprets upright vs reversed symbolism alongside elemental suit balance, and frames insights as reflective prompts.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 6) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const spreadKey = (input.data?.spread || 'three-card') as keyof typeof TAROT_SPREADS;
    const spread = TAROT_SPREADS[spreadKey] || TAROT_SPREADS['three-card'];
    const selected: Array<{ cardId: string; reversed?: boolean }> = input.data?.cards || [];
    const lines = selected.map((sel, idx) => {
      const card = getTarotCardById(sel.cardId) || FULL_TAROT_DECK[idx % FULL_TAROT_DECK.length];
      const pos = spread.positions[idx] || { label: `Card ${idx + 1}` };
      return `${pos.label}: ${card.name} (${sel.reversed ? 'Reversed' : 'Upright'}) — ${
        sel.reversed ? card.reversedMeaning : card.uprightMeaning
      }`;
    });
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');

    return `Discipline: Tarot Reading (Waite-Smith 1910)
Spread: ${spread.name}
Focus Domain: ${input.data?.focus || 'personal growth'}
User Question: ${input.question || 'Reflective guidance'}
Selected Cards:
${lines.join('\n')}

Isolated Tarot Knowledge Base:
${ragContext}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const isHi = input.language === 'hi';
    const spreadKey = (input.data?.spread || 'three-card') as keyof typeof TAROT_SPREADS;
    const spread = TAROT_SPREADS[spreadKey] || TAROT_SPREADS['three-card'];
    const focus: string = input.data?.focus || 'personal growth';
    const rawCards: Array<{ cardId: string; reversed?: boolean }> = Array.isArray(input.data?.cards)
      ? input.data.cards
      : [];

    const resolvedCards = rawCards
      .map((sel, idx) => {
        const card = getTarotCardById(sel.cardId);
        if (!card) return null;
        return {
          position: spread.positions[idx] || { key: `p${idx + 1}`, label: `Card ${idx + 1}`, labelHi: `कार्ड ${idx + 1}` },
          card,
          reversed: Boolean(sel.reversed),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (resolvedCards.length === 0) {
      resolvedCards.push({
        position: spread.positions[0],
        card: FULL_TAROT_DECK[0],
        reversed: false,
      });
    }

    const query = [
      input.question || '',
      focus,
      spread.name,
      resolvedCards.some((c) => c.reversed) ? 'reversed' : 'upright',
      resolvedCards.map((c) => c.card.name).join(' '),
    ].join(' ');

    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'tarot',
          query,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(query, 6);

    const uprightCount = resolvedCards.filter((c) => !c.reversed).length;
    const reversedCount = resolvedCards.length - uprightCount;
    const majorCount = resolvedCards.filter((c) => c.card.arcana === 'major').length;

    const suitCounts: Record<string, number> = {};
    for (const c of resolvedCards) {
      const k = c.card.suit || 'major';
      suitCounts[k] = (suitCounts[k] || 0) + 1;
    }

    const perCardDetails = resolvedCards.map((item) => {
      const orient = item.reversed ? (isHi ? 'उल्टा (Reversed)' : 'Reversed') : isHi ? 'सीधा (Upright)' : 'Upright';
      const posLabel = isHi ? item.position.labelHi : item.position.label;
      const cardName = isHi ? item.card.nameHi : item.card.name;
      const meaning = isHi
        ? item.reversed
          ? item.card.reversedMeaningHi
          : item.card.uprightMeaningHi
        : item.reversed
        ? item.card.reversedMeaning
        : item.card.uprightMeaning;
      const keywords = (item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords).join(', ');
      return `${posLabel} — ${cardName} [${orient}] (${keywords}): ${meaning}`;
    });

    const positiveIndicators = resolvedCards
      .filter((c) => !c.reversed)
      .map((c) =>
        isHi
          ? `${c.card.nameHi}: ${c.card.uprightKeywords.join(', ')} पर सकारात्मक ध्यान।`
          : `${c.card.name} (Upright): highlights ${c.card.uprightKeywords.join(', ')}.`
      );
    const attentionIndicators = resolvedCards
      .filter((c) => c.reversed)
      .map((c) =>
        isHi
          ? `${c.card.nameHi} (उल्टा): ${c.card.reversedKeywords.join(', ')} के प्रति सजगता।`
          : `${c.card.name} (Reversed): invites review of ${c.card.reversedKeywords.join(', ')}.`
      );

    return buildStructuredReport({
      engine: this,
      input,
      title: isHi ? `${spread.nameHi} — टैरो रिपोर्ट` : `${spread.name} — Tarot Report`,
      retrieval,
      computedMetrics: {
        spread: spread.id,
        cardCount: resolvedCards.length,
        uprightCount,
        reversedCount,
        majorArcanaCount: majorCount,
        suitCounts,
      },
      fallback: {
        userInputSummary: isHi
          ? `स्प्रेड: ${spread.nameHi} | विषय: ${focus} | कुल कार्ड: ${resolvedCards.length} (सीधे: ${uprightCount}, उल्टे: ${reversedCount}) | प्रश्न: ${input.question || 'सामान्य मार्गदर्शन'}`
          : `Spread: ${spread.name} | Focus: ${focus} | Cards drawn: ${resolvedCards.length} (Upright: ${uprightCount}, Reversed: ${reversedCount}, Major Arcana: ${majorCount}) | Question: ${input.question || 'General reflective guidance'}.`,
        imageOrDataAnalysis: isHi
          ? [
              `तत्व वितरण: ${Object.entries(suitCounts).map(([k, v]) => `${k}: ${v}`).join(', ')}।`,
              majorCount > 0
                ? `${majorCount} मेजर आर्काना कार्ड बड़े जीवन-विषयों व चिंतन के मोड़ों को इंगित करते हैं।`
                : 'सभी चयनित कार्ड माइनर आर्काना के हैं, जो दैनिक परिस्थितियों और व्यावहारिक चुनावों पर केंद्रित हैं।',
            ]
          : [
              `Arcana & suit distribution: ${Object.entries(suitCounts).map(([k, v]) => `${k}: ${v}`).join(', ')}.`,
              majorCount > 0
                ? `${majorCount} Major Arcana card(s) appear, traditionally signaling broader thematic turning points.`
                : 'All drawn cards belong to the Minor Arcana, traditionally emphasizing day-to-day habits and practical choices.',
            ],
        traditionalInterpretation: perCardDetails,
        positiveIndicators:
          positiveIndicators.length > 0
            ? positiveIndicators
            : [
                isHi
                  ? 'उल्टे कार्ड भी ठहरकर नई रणनीति बनाने का अवसर देते हैं।'
                  : 'Even all-reversed draws are traditionally read as inviting pause, internal recalibration, and patience.',
              ],
        areasRequiringAttention:
          attentionIndicators.length > 0
            ? attentionIndicators
            : [
                isHi
                  ? 'सीधे कार्डों की ऊर्जा को व्यावहारिक कार्यों और स्पष्ट निर्णयों के साथ जोड़ें।'
                  : 'Consider whether any upright card strengths are being over-relied upon without checking opposing perspectives.',
              ],
        careerAndPersonalLifeThemes: isHi
          ? `विषय (${focus}) के संदर्भ में, इस स्प्रेड का मुख्य प्रश्न यह है कि ${resolvedCards[0].card.nameHi} की सीख को आप अपने अगले व्यावहारिक कदम में कैसे बदलते हैं।`
          : `In the context of ${focus}, this spread invites asking how the symbolism of ${resolvedCards[0].card.name} translates into one concrete, grounded step this week.`,
        relationshipThemes: isHi
          ? 'संबंधों में किसी भी कार्ड को सामने वाले व्यक्ति के मन का प्रमाण न मानें; इसे अपने संवाद, सीमाओं और स्पष्ट अपेक्षाओं पर चिंतन का साधन बनाएं।'
          : 'Avoid reading cards as factual proof of another person\'s hidden feelings. Use the draw to reflect on your own communication, care, and boundaries.',
        futureOrientedTraditionalReading: isHi
          ? `आगामी प्रवृत्ति के रूप में अंतिम कार्ड (${resolvedCards[resolvedCards.length - 1].card.nameHi}) केवल एक संभावित दिशा का रूपक है — वास्तविक परिणाम आपके वर्तमान निर्णयों और परिस्थितियों से बनेंगे।`
          : `The closing position (${resolvedCards[resolvedCards.length - 1].card.name}) traditionally offers a reflective metaphor for an emerging trend rather than a locked outcome.`,
        limitationsAndUncertainty: [
          isHi
            ? 'टैरो कार्ड यादृच्छिक प्रतीक हैं; वे वैज्ञानिक भविष्यवाणी नहीं करते।'
            : 'Tarot draws are randomized symbolic prompts with no scientific predictive power over external events.',
          isHi
            ? 'ध्यान दें: वेट (1910) परंपरा उल्टे कार्डों के अलग अर्थ मानती है, जबकि कुछ अन्य परंपराएँ केवल सीधे अर्थों का उपयोग करती हैं।'
            : 'Tradition note: Waite (1910) differentiates reversed meanings, while other tarot schools omit reversals.',
        ],
      },
    });
  },
};

export default tarotEngine;
