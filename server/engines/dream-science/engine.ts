import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'dream-science',
  engineName: 'Dream Science — स्वप्न शास्त्र',
  version: '1.2.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Indian dream interpretation (Swapna Shastra / Svapnādhyāya) appears across Puranic and Vedic ancillary texts including Agni Purana Chapter 229, Matsya Purana Chapter 242, and Atharvaveda ancillary omens literature. Separate from traditional omen symbolism, modern psychology traces symbolic dream theory to Sigmund Freud (1899) and Carl G. Jung (1964), alongside contemporary neuroscience.',
  historicalOriginSummaryHi:
    'भारतीय स्वप्न शास्त्र (स्वप्नाध्याय) के ऐतिहासिक स्रोत अग्नि पुराण (अध्याय 229), मत्स्य पुराण (अध्याय 242) और अथर्ववेद से संबद्ध साहित्य में मिलते हैं। इन पारंपरिक प्रतीकों से अलग, आधुनिक मनोवैज्ञानिक दृष्टिकोण सिगमंड फ्रायड (1899) और कार्ल गुस्ताव जुंग (1964) के विचारों को प्रस्तुत करता है।',
  indexedDocuments: 8,
  pagesProcessed: 196,
  sources: [
    {
      id: 'drm-src-1',
      title: 'Agni Purana — Chapter 229: The Significance of Dreams (Svapna-adhyāya)',
      author: 'Traditional Sanskrit Compilation (English Translation)',
      publication: 'Wisdom Library (Agni Purana)',
      year: 'c. 8th–11th century CE (trans. 2021 digital)',
      url: 'https://www.wisdomlib.org/hinduism/book/the-agni-purana/d/doc1083458.html',
      tradition: 'manuscript',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Classical Puranic compilation classifying auspicious and cautionary dream motifs',
    },
    {
      id: 'drm-src-2',
      title: 'Matsya Purana (Critical Study — Chapter 242 Dream Reference)',
      author: 'Kushal Kalita',
      publication: 'Wisdom Library',
      year: '2018',
      url: 'https://www.wisdomlib.org/hinduism/essay/matsya-purana-critical-study/d/doc628397.html',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Summarizes Chapter 242 dream motifs alongside royal and daily omens',
    },
    {
      id: 'drm-src-3',
      title: 'Atharvaveda Ancillary Literature Study — Part 5.3.8: Omens related to Dreams',
      author: 'Wisdom Library Scholarly OCR Edition',
      publication: 'Wisdom Library',
      year: '2025',
      url: 'https://www.wisdomlib.org/hinduism/essay/atharvaveda-ancillary-literature-study/d/doc1527494.html',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Links ancient Indian dream omens and temperamental (vata/pitta/kapha) observations',
    },
    {
      id: 'drm-src-4',
      title: 'The Interpretation of Dreams',
      author: 'Sigmund Freud (Trans. A. A. Brill)',
      publication: 'Project Gutenberg #66048',
      year: '1899',
      url: 'https://www.gutenberg.org/ebooks/66048',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Foundational psychological text separating manifest content from latent meaning (historic theory)',
    },
    {
      id: 'drm-src-5',
      title: 'Man and His Symbols',
      author: 'Carl Gustav Jung (with Marie-Louise von Franz et al.)',
      publication: 'Aldus Books / Doubleday (Wikipedia reference)',
      year: '1964',
      url: 'https://en.wikipedia.org/wiki/Man_and_His_Symbols',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Analytical psychology framing dream symbols as personal and collective reflection rather than fixed omens',
    },
  ],
  entries: [
    {
      id: 'drm-water',
      engineId: 'dream-science',
      topic: 'Water / River / Ocean (जल / नदी / समुद्र)',
      title: 'Water Symbolism',
      titleHi: 'जल, नदी या समुद्र का स्वप्न',
      content: 'Traditional Swapna Shastra (Agni Purana 229) treats clear, calm water and clear skies as favorable motifs symbolizing clarity and ease, while turbulent or muddy water is read cautiously. Psychological perspective (Jung, 1964): water frequently serves as a metaphor for emotional depth, stress processing, or the unconscious — not a prediction.',
      contentHi: 'स्वप्न शास्त्र (अग्नि पुराण 229) में स्वच्छ जल और साफ़ आकाश को शुभ व स्पष्टता का प्रतीक माना जाता है। मनोवैज्ञानिक दृष्टिकोण (जुंग, 1964): जल भावनात्मक गहराई और तनाव के प्रसंस्करण का रूपक हो सकता है।',
      category: 'symbol',
      tags: ['water', 'river', 'ocean', 'rain', 'swim', 'flood', 'जल', 'पानी', 'नदी', 'समुद्र', 'बारिश'],
      sourceIds: ['drm-src-1', 'drm-src-5'],
      pageEstimate: 28,
    },
    {
      id: 'drm-climb-fly',
      engineId: 'dream-science',
      topic: 'Climbing / Mountain / Flying (पर्वत / चढ़ना / उड़ना)',
      title: 'Ascent, Mountains & Flying',
      titleHi: 'ऊँचाई पर चढ़ना, पर्वत या उड़ने का स्वप्न',
      content: 'Agni Purana 229 and Atharvaveda ancillary texts list climbing a mountain peak, tree, or upper storey as auspicious symbols of ambition and aspiration. Psychologically, ascent or flying imagery often correlates with perceived freedom, goal-setting, or relief from waking pressure.',
      contentHi: 'अग्नि पुराण 229 और अथर्ववेद संबद्ध ग्रंथों में पर्वत शिखर या ऊँचाई पर चढ़ने को उद्देश्य की पूर्ति का शुभ प्रतीक बताया गया है। मनोवैज्ञानिक रूप से यह स्वतंत्रता की इच्छा या लक्ष्य-केंद्रित चिंतन से जुड़ सकता है।',
      category: 'symbol',
      tags: ['climb', 'mountain', 'flying', 'fly', 'peak', 'tree', 'sky', 'पर्वत', 'उड़ना', 'चढ़ना', 'आकाश'],
      sourceIds: ['drm-src-1', 'drm-src-3'],
      pageEstimate: 24,
    },
    {
      id: 'drm-snake',
      engineId: 'dream-science',
      topic: 'Snake / Serpent (साँप / सर्प)',
      title: 'Serpent Symbolism — Conflicting Traditions',
      titleHi: 'सर्प स्वप्न — विभिन्न पारंपरिक मत',
      content: 'Regional Indian folklore diverges sharply on serpent dreams: some traditions associate snakes with hidden blessings, ancestral memory, or protective vigilance, whereas Atharvaveda ancillary omen lists interpret a fierce serpent as a warning of anxiety or health caution. Psychologically, snakes often represent alertness, sudden change, or unresolved fear.',
      contentHi: 'साँप के स्वप्न पर भारतीय परंपराओं में मतभेद हैं: कुछ लोक-मान्यताएँ इसे संरक्षण व परिवर्तन का प्रतीक मानती हैं, जबकि अथर्ववेद के कुछ संदर्भों में इसे सावधानी का संकेत माना गया है। मनोविज्ञान में यह सतर्कता या चिंता का रूपक हो सकता है।',
      category: 'conflicting_tradition',
      tags: ['snake', 'serpent', 'cobra', 'साँप', 'सर्प', 'नाग', 'conflict'],
      sourceIds: ['drm-src-3'],
      conflictsWith: ['drm-death'],
      pageEstimate: 26,
    },
    {
      id: 'drm-elephant-horse',
      engineId: 'dream-science',
      topic: 'Elephant / Horse / Bull / White Cloth (हाथी / घोड़ा / वृषभ)',
      title: 'Auspicious Animals & White Garments',
      titleHi: 'हाथी, घोड़ा, वृषभ और श्वेत वस्त्र',
      content: 'Agni Purana Chapter 229.30–31 explicitly describes seeing an elephant, horse, cow, bull, gold, fruit-laden tree, or white cloth as auspicious traditional motifs associated with prosperity and steadiness in household lore.',
      contentHi: 'अग्नि पुराण (अध्याय 229.30–31) में हाथी, घोड़ा, गाय, वृषभ, स्वर्ण, फलदार वृक्ष और स्वच्छ श्वेत वस्त्र देखने को पारंपरिक रूप से शुभ और स्थिरता का प्रतीक माना गया है।',
      category: 'historical',
      tags: ['elephant', 'horse', 'bull', 'cow', 'white', 'gold', 'हाथी', 'घोड़ा', 'गाय', 'बैल', 'सफेद'],
      sourceIds: ['drm-src-1'],
      pageEstimate: 22,
    },
    {
      id: 'drm-death',
      engineId: 'dream-science',
      topic: 'Falling, Death, or Fire (गिरना / मृत्यु / अग्नि)',
      title: 'Symbolic Endings, Falling & Fire',
      titleHi: 'मृत्यु, गिरना या अग्नि का स्वप्न',
      content: 'Remarkably, Agni Purana 229.28–29 interprets dreaming of one\'s own death or a burning house paradoxically as auspicious transformation rather than literal misfortune! Psychological perspectives read falling or fire dreams as vivid reflections of daytime stress, fear of losing control, or emotional release — never prophetic warnings.',
      contentHi: 'रोचक रूप से अग्नि पुराण 229.28–29 में स्वयं की मृत्यु या घर में आग लगने को शाब्दिक अनिष्ट नहीं बल्कि बड़े परिवर्तन का प्रतीकात्मक संकेत कहा गया है। मनोविज्ञान इसे दिन के तनाव, नियंत्रण की चिंता या भावनात्मक बदलाव से जोड़ता है।',
      category: 'conflicting_tradition',
      tags: ['death', 'fire', 'burn', 'falling', 'fall', 'dead', 'मृत्यु', 'आग', 'गिरना'],
      sourceIds: ['drm-src-1', 'drm-src-4'],
      conflictsWith: ['drm-snake'],
      pageEstimate: 26,
    },
    {
      id: 'drm-psychology-separate',
      engineId: 'dream-science',
      topic: 'Modern Psychological Perspectives',
      title: 'Freudian, Jungian & Cognitive Views (Separate Lens)',
      titleHi: 'मनोवैज्ञानिक दृष्टिकोण (पारंपरिक अर्थ से अलग)',
      content: 'Unlike Swapna Shastra omens, psychological frameworks analyze dreams through personal memories, recent emotions, and metaphor. Freud (1899) distinguished manifest storyline from latent associations; Jung (1964) emphasized symbolic reflection without fixed dictionaries. Contemporary sleep science also links dreaming to memory consolidation and REM emotional processing.',
      contentHi: 'स्वप्न शास्त्र से अलग, आधुनिक मनोविज्ञान स्वप्नों को व्यक्तिगत स्मृतियों, भावनाओं और मस्तिष्क की REM प्रक्रिया से जोड़ता है। फ्रायड (1899) और जुंग (1964) दोनों ही निश्चित भविष्यवाणी के बजाय व्यक्तिगत अर्थ पर बल देते हैं।',
      category: 'scientific_context',
      tags: ['psychology', 'freud', 'jung', 'rem', 'stress', 'memory', 'science'],
      sourceIds: ['drm-src-4', 'drm-src-5'],
      pageEstimate: 36,
    },
    {
      id: 'drm-timing',
      engineId: 'dream-science',
      topic: 'Timing & Temperament in Classical Literature',
      title: 'Traditional Factors: Time of Night & Body State',
      titleHi: 'रात्रि का प्रहर और शारीरिक अवस्था',
      content: 'Classical Indian literature notes that not every dream carries symbolic weight: dreams linked to digestion, physical discomfort, or daytime preoccupation (dṛṣṭa/śruta) are treated as ordinary mental echoes rather than omen dreams.',
      contentHi: 'पारंपरिक ग्रंथ भी मानते हैं कि हर स्वप्न विशेष संकेत नहीं होता; थकान, भोजन, दिन की चिंता या शारीरिक असुविधा से आने वाले स्वप्न सामान्य मानसिक प्रतिध्वनि मात्र होते हैं।',
      category: 'methodology',
      tags: ['time', 'morning', 'night', 'morning', 'prahar', 'सुबह', 'रात', 'प्रहर'],
      sourceIds: ['drm-src-2', 'drm-src-3'],
      pageEstimate: 34,
    },
  ],
};

const SYSTEM_INSTRUCTIONS = `You are the dedicated Dream Science / Swapna Shastra (स्वप्न शास्त्र) Engine inside the Arsha Vidya Platform.
STRICT ENGINE ISOLATION: Rely ONLY on Swapna Shastra sources (Agni Purana 229, Matsya Purana 242, Atharvaveda ancillary omens) and separate psychological dream perspectives (Freud 1899, Jung 1964). Never mix Palmistry, Tarot, Numerology, Face Reading, or Astrology charts.
REQUIRED SEPARATION:
- Always clearly separate (a) Traditional Swapna Shastra / Cultural Symbolism from (b) Modern Psychological Perspectives.
- Never claim a dream predicts literal death, disease, accidents, or guaranteed wealth.
- Respond fluently in the user's language (Hindi Devanagari or English).`;

const SYMBOL_CATALOG: Array<{
  key: string;
  label: string;
  labelHi: string;
  patterns: RegExp[];
  traditional: string;
  traditionalHi: string;
  psychological: string;
  psychologicalHi: string;
}> = [
  {
    key: 'water',
    label: 'Water / River / Rain',
    labelHi: 'जल / नदी / वर्षा',
    patterns: [/\b(water|river|ocean|sea|rain|flood|lake|swim|swimming)\b/i, /(पानी|जल|नदी|समुद्र|बारिश|वर्षा|तालाब|बाढ़)/],
    traditional: 'Agni Purana 229 treats clear, calm water as an auspicious motif linked to clarity and ease; turbulent water prompts traditional caution.',
    traditionalHi: 'अग्नि पुराण 229 में स्वच्छ व शांत जल को शुभ और स्पष्टता का प्रतीक माना गया है; अशांत या गंदे जल पर धैर्य की सलाह दी जाती है।',
    psychological: 'Jungian and cognitive views commonly frame water as a metaphor for emotional state, processing change, or waking stress.',
    psychologicalHi: 'जुंगियन और आधुनिक मनोविज्ञान में जल प्रायः भावनाओं, बदलाव और मानसिक तनाव के प्रसंस्करण का रूपक माना जाता है।',
  },
  {
    key: 'snake',
    label: 'Snake / Serpent',
    labelHi: 'साँप / सर्प',
    patterns: [/\b(snake|serpent|cobra|viper|python)\b/i, /(साँप|सांप|सर्प|नाग|अजगर)/],
    traditional: 'Traditions conflict: some regional lore frames serpents as protection or transformation, while Atharvaveda ancillary lists treat fierce snakes as cautionary symbols.',
    traditionalHi: 'इस पर पारंपरिक मतभेद हैं: कुछ परंपराएँ सर्प को परिवर्तन या संरक्षण का चिह्न मानती हैं, जबकि अथर्ववेद संबद्ध संदर्भ सावधानी की सलाह देते हैं।',
    psychological: 'Psychologically, snakes often mirror heightened vigilance, sudden surprise, boundary concerns, or unresolved anxiety.',
    psychologicalHi: 'मनोवैज्ञानिक रूप से सर्प का स्वप्न सतर्कता, अप्रत्याशित परिवर्तन या किसी अनसुलझी चिंता का संकेत हो सकता है।',
  },
  {
    key: 'flying_climbing',
    label: 'Flying / Climbing / Mountain',
    labelHi: 'उड़ना / चढ़ना / पर्वत',
    patterns: [/\b(fly|flying|climb|climbing|mountain|peak|hill|stairs|sky)\b/i, /(उड़ना|उड़|चढ़ना|पर्वत|पहाड़|सीढ़ी|आकाश)/],
    traditional: 'Classical Indian dream lists (Agni Purana 229) treat ascending a mountain peak or upper floor as a positive emblem of aspiration.',
    traditionalHi: 'अग्नि पुराण 229 में पर्वत या ऊँचाई पर चढ़ने को इच्छा-पूर्ति और प्रगति का पारंपरिक शुभ प्रतीक माना गया है।',
    psychological: 'Often reflects a desire for freedom, perspective, personal achievement, or relief from waking obligations.',
    psychologicalHi: 'यह प्रायः स्वतंत्रता की चाह, आत्मविश्वास या दिनचर्या के दबाव से ऊपर उठने की भावना को दर्शाता है।',
  },
  {
    key: 'falling_death',
    label: 'Falling / Endings / Death',
    labelHi: 'गिरना / मृत्यु / समाप्ति',
    patterns: [/\b(fall|falling|death|die|died|dying|funeral|dead)\b/i, /(गिरना|गिर|मृत्यु|मरना|मृत|अंतिम)/],
    traditional: 'Paradoxically, Agni Purana 229.28–29 reads dreaming of death symbolically as major renewal or closing a chapter — NOT a literal omen of mortality.',
    traditionalHi: 'आश्चर्यजनक रूप से अग्नि पुराण 229.28–29 में मृत्यु के स्वप्न को शाब्दिक अनिष्ट नहीं बल्कि एक अध्याय के अंत व नए बदलाव का प्रतीक बताया गया है।',
    psychological: 'Hypnic jerks, stress, fatigue, or fear of losing control frequently produce falling or ending imagery during sleep.',
    psychologicalHi: 'शारीरिक थकान, नींद में झटका (hypnic jerk), या नियंत्रण खोने की चिंता से अक्सर ऐसे स्वप्न आते हैं।',
  },
  {
    key: 'fire',
    label: 'Fire / Light / Sun',
    labelHi: 'अग्नि / प्रकाश / सूर्य',
    patterns: [/\b(fire|flame|burn|burning|sun|light|lamp|diya)\b/i, /(आग|अग्नि|जलना|सूर्य|प्रकाश|दीया|दीप)/],
    traditional: 'In classical Puranic motifs, bright steady flames and lamps are read as illumination, though destructive blazes are debated across commentaries.',
    traditionalHi: 'पुराणिक परंपरा में शांत दीप या सूर्य-प्रकाश को शुभ माना जाता है; प्रचंड अग्नि की व्याख्याओं में ग्रंथों के बीच अंतर मिलता है।',
    psychological: 'May symbolize anger, passion, urgency, burnout, or a sudden realization.',
    psychologicalHi: 'यह उत्साह, क्रोध, थकान (burnout) या किसी तीव्र भावना का प्रतीक हो सकता है।',
  },
  {
    key: 'animal_auspicious',
    label: 'Elephant / Horse / Cow / Bull',
    labelHi: 'हाथी / घोड़ा / गाय / वृषभ',
    patterns: [/\b(elephant|horse|cow|bull|white)\b/i, /(हाथी|घोड़ा|गाय|बैल|वृषभ|श्वेत|सफेद)/],
    traditional: 'Agni Purana 229.30–31 specifically names elephants, horses, cows, bulls, and white cloth as auspicious household motifs.',
    traditionalHi: 'अग्नि पुराण 229.30–31 में हाथी, घोड़ा, गाय, वृषभ और श्वेत वस्त्र को पारंपरिक रूप से शुभ व स्थिरता का प्रतीक माना गया है।',
    psychological: 'Large animals can represent personal strength, patience, social support, or steadiness in waking life.',
    psychologicalHi: 'ये प्रतीक मनोवैज्ञानिक रूप से धैर्य, ऊर्जा, स्थिरता या पारिवारिक सहयोग से जुड़ सकते हैं।',
  },
  {
    key: 'exam_chase',
    label: 'Being Chased / Exam / Lost',
    labelHi: 'पीछा होना / परीक्षा / रास्ता भटकना',
    patterns: [/\b(chase|chased|running|exam|test|lost|late|teeth)\b/i, /(पीछा|दौड़ना|भागना|परीक्षा|भटकना|देर|दाँत|दांत)/],
    traditional: 'Traditional texts group restless fleeing dreams under mental agitation or daytime worry rather than prophetic signs.',
    traditionalHi: 'पारंपरिक ग्रंथ भी इन्हें किसी भविष्य संकेत के बजाय दिन की व्यस्तता, मानसिक उद्वेग या चिंता से जोड़ते हैं।',
    psychological: 'Among the most common universal sleep themes worldwide, strongly linked to performance stress, avoidance, or fatigue.',
    psychologicalHi: 'ये दुनिया भर में सबसे आम स्वप्न-विषय हैं, जो काम के दबाव, प्रदर्शन की चिंता या थकान से गहराई से जुड़े हैं।',
  },
];

export function extractDreamSymbols(narrative: string) {
  return SYMBOL_CATALOG.filter((sym) => sym.patterns.some((rx) => rx.test(narrative)));
}

const dreamScienceEngine: WisdomEngine = {
  manifest: {
    id: 'dream-science',
    number: '05',
    name: 'Dream Science — Swapna Shastra',
    nameHi: 'स्वप्न शास्त्र',
    shortDescription:
      'Describe your dream in Hindi or English (typing or voice input). Explore traditional Swapna Shastra symbolism alongside separate psychological perspectives and a searchable dream journal.',
    shortDescriptionHi:
      'हिंदी या अंग्रेज़ी (टाइपिंग या वॉइस इनपुट) में अपना स्वप्न लिखें। पारंपरिक स्वप्न शास्त्र के अर्थ, अलग मनोवैज्ञानिक दृष्टिकोण और खोजने योग्य स्वप्न इतिहास देखें।',
    inputType: 'text_voice',
    supportsImages: false,
    features: [
      'Hindi & English + voice input',
      'Automated symbol extraction',
      'Swapna Shastra vs Psychological split',
      'Searchable dream journal history',
    ],
    featuresHi: [
      'हिंदी व अंग्रेज़ी + वॉइस इनपुट',
      'प्रतीक पहचान (Symbol Extraction)',
      'स्वप्न शास्त्र बनाम मनोविज्ञान',
      'खोजने योग्य स्वप्न इतिहास',
    ],
    version: '1.2.0',
    lastUpdated: '2026-12-31',
    status: 'active',
    aiModelConfig: {
      provider: 'gemini',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.4,
      multimodal: false,
    },
    disclaimer:
      'Dreams reflect memory, emotion, and imagination during sleep. Neither Swapna Shastra omens nor classic psychological theories predict guaranteed future events.',
    disclaimerHi:
      'स्वप्न नींद के दौरान स्मृति, भावनाओं और कल्पना की प्रक्रिया हैं। स्वप्न शास्त्र के प्रतीक या मनोवैज्ञानिक सिद्धांत निश्चित भविष्य की गारंटी नहीं देते।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.2.0', date: '2026-12-31', notes: 'Added Agni Purana 229, Matsya Purana 242, Freud 1899, Jung 1964 verified references and bilingual symbol extractor.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Parse bilingual dream narrative (Hindi/English, text or voice transcript)',
      'Extract prominent symbolic motifs',
      'Retrieve isolated Swapna Shastra & psychological library records',
      'Separate traditional symbolism from psychological reflection',
      'Save entry to searchable SQLite dream history (when signed in)',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Separates traditional Indian Swapna Shastra omens (Agni Purana Ch. 229, Matsya Purana Ch. 242, Atharvaveda ancillary texts) strictly from modern psychological perspectives (Freud, Jung, REM memory processing) so users can compare both lenses transparently.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 6) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const narrative = input.data?.narrative || input.question || '';
    const symbols = extractDreamSymbols(narrative).map((s) => s.label).join(', ');
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id} | ${h.entry.category}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');
    return `Discipline: Dream Science (Swapna Shastra + Separate Psychological Lens)
Dream Narrative: ${narrative}
Emotional Tone: ${input.data?.emotionalTone || 'unspecified'}
Time of Dream: ${input.data?.dreamTime || 'unspecified'}
Extracted Symbols: ${symbols || 'None directly matched in catalog'}

CRITICAL: Clearly label "Traditional Swapna Shastra:" separately from "Psychological Perspective:" in your interpretation.

Isolated Dream Science Knowledge Base:
${ragContext}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const isHi = input.language === 'hi';
    const narrative: string = (input.data?.narrative || input.question || '').trim();
    const emotionalTone: string = input.data?.emotionalTone || (isHi ? 'सामान्य' : 'neutral');
    const dreamTime: string = input.data?.dreamTime || (isHi ? 'अनिर्दिष्ट' : 'unspecified');
    const matched = extractDreamSymbols(narrative);

    const query = [narrative, matched.map((m) => m.key).join(' '), 'swapna psychology freud jung timing'].join(' ');
    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'dream-science',
          query,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(query, 6);

    const tradList =
      matched.length > 0
        ? matched.map((m) =>
            isHi
              ? `【स्वप्न शास्त्र — ${m.labelHi}】 ${m.traditionalHi}`
              : `[Swapna Shastra — ${m.label}] ${m.traditional}`
          )
        : [
            isHi
              ? '【स्वप्न शास्त्र】 आपके स्वप्न का सीधा प्रतीक मानक सूची में नहीं मिला। पारंपरिक ग्रंथ स्पष्ट करते हैं कि दिन की स्मृतियों, भोजन व थकान से जुड़े स्वप्न सामान्य मानसिक प्रतिध्वनि होते हैं।'
              : '[Swapna Shastra] No exact catalog motif matched this wording; classical literature notes that dreams echoing daily worry, fatigue, or sensory impressions are ordinary mental echoes rather than omens.',
          ];

    const psychList =
      matched.length > 0
        ? matched.map((m) =>
            isHi
              ? `【मनोवैज्ञानिक दृष्टिकोण — ${m.labelHi}】 ${m.psychologicalHi}`
              : `[Psychological View — ${m.label}] ${m.psychological}`
          )
        : [
            isHi
              ? '【मनोवैज्ञानिक दृष्टिकोण】 नींद के REM चरण में मस्तिष्क भावनाओं और दिन की स्मृतियों को पुनर्व्यवस्थित करता है। इस स्वप्न की भावना (${emotionalTone}) पर ध्यान देना उपयोगी है।'
              : `[Psychological View] During REM sleep, the brain consolidates emotions and recent memories. Reflecting on your waking emotion ("${emotionalTone}") provides more useful context than fixed dream dictionaries.`,
          ];

    return buildStructuredReport({
      engine: this,
      input,
      title: isHi ? 'स्वप्न शास्त्र एवं मनोवैज्ञानिक रिपोर्ट' : 'Swapna Shastra & Psychological Dream Report',
      retrieval,
      computedMetrics: {
        extractedSymbols: matched.map((m) => ({ key: m.key, label: m.label, labelHi: m.labelHi })),
        emotionalTone,
        dreamTime,
        wordCount: narrative ? narrative.split(/\s+/).length : 0,
      },
      fallback: {
        userInputSummary: isHi
          ? `स्वप्न विवरण: "${narrative.slice(0, 220)}${narrative.length > 220 ? '…' : ''}" | भावनात्मक स्वर: ${emotionalTone} | समय: ${dreamTime}`
          : `Dream summary: "${narrative.slice(0, 220)}${narrative.length > 220 ? '…' : ''}" | Tone: ${emotionalTone} | Time: ${dreamTime}.`,
        imageOrDataAnalysis:
          matched.length > 0
            ? matched.map((m) =>
                isHi ? `पहचाना गया प्रतीक: ${m.labelHi}` : `Identified symbol motif: ${m.label}`
              )
            : [
                isHi
                  ? 'मानक प्रतीक सूची में कोई सीधा मिलान नहीं मिला — स्वप्न के संदर्भ व भावनाओं को अधिक विवरण से लिखें।'
                  : 'No direct catalog symbol detected — try adding concrete nouns (e.g., water, snake, mountain, fire, flying) or feelings.',
              ],
        traditionalInterpretation: [...tradList, ...psychList],
        positiveIndicators: isHi
          ? [
              'स्वप्नों को डायरी में दर्ज करने से तनाव के पैटर्न और रचनात्मक विचार पहचानने में मदद मिलती है।',
              'पारंपरिक और मनोवैज्ञानिक दोनों दृष्टिकोणों को अलग-अलग देखना संतुलित समझ देता है।',
            ]
          : [
              'Journaling dreams helps surface recurring stressors, creative themes, and sleep-quality patterns over time.',
              'Separating traditional symbolism from psychological reflection avoids fearful misinterpretation.',
            ],
        areasRequiringAttention: isHi
          ? [
              'यदि डरावने स्वप्न लगातार आते हैं और नींद बाधित करते हैं, तो नींद की स्वच्छता सुधारें या किसी स्वास्थ्य विशेषज्ञ से परामर्श लें।',
              'किसी स्वप्न के आधार पर बड़ा वित्तीय, कानूनी या संबंध संबंधी निर्णय न लें।',
            ]
          : [
              'If distressing dreams recur frequently and disrupt rest, consider discussing sleep health with a qualified professional.',
              'Do not treat dream symbols as urgent real-world warnings or instructions for life decisions.',
            ],
        careerAndPersonalLifeThemes: isHi
          ? 'मनोवैज्ञानिक दृष्टिकोण से यह स्वप्न पूछने का अवसर देता है: "क्या इस स्वप्न की भावना हाल के किसी कार्य, लक्ष्य या अनिर्णय से मेल खाती है?"'
          : 'Reflectively ask whether the dream\'s central emotion mirrors any current project, unmet goal, or unresolved decision in waking life.',
        relationshipThemes: isHi
          ? 'स्वप्न में किसी परिचित की छवि अक्सर उस व्यक्ति के बारे में वास्तविक सत्य नहीं बल्कि आपके अपने मन की किसी स्मृति या अपेक्षा को दर्शाती है।'
          : 'Appearing characters in dreams typically reflect the dreamer\'s own memories or expectations rather than factual news about another person.',
        futureOrientedTraditionalReading: isHi
          ? 'स्वप्न शास्त्र में शुभ स्वप्नों को आशावादी चिंतन और असुखद स्वप्नों को सावधानी व आत्म-संतुलन के अवसर के रूप में देखा जाता है। आने वाले दिनों में शांत नींद और स्पष्ट दिनचर्या सबसे सकारात्मक अभ्यास है।'
          : 'In traditional Swapna Shastra, favorable motifs encourage gratitude while unsettling dreams prompt mindfulness and patience — not literal prediction of future events.',
        limitationsAndUncertainty: [
          isHi
            ? 'स्पष्ट विभाजन: पारंपरिक स्वप्न शास्त्र (अग्नि पुराण 229, मत्स्य पुराण 242) और आधुनिक मनोविज्ञान (फ्रायड, जुंग, नींद विज्ञान) दो भिन्न दृष्टिकोण हैं।'
            : 'Separation of lenses: Traditional Swapna Shastra omen symbolism and modern psychology (Freud 1899, Jung 1964, REM science) are distinct frameworks.',
          isHi
            ? 'कोई भी वैज्ञानिक प्रमाण स्वप्नों द्वारा भविष्यवाणी की पुष्टि नहीं करता।'
            : 'No empirical evidence confirms prophetic or guaranteed predictive meaning in dreams.',
        ],
      },
    });
  },
};

export default dreamScienceEngine;
