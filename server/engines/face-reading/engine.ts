import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'face-reading',
  engineName: 'Face Reading — सामुद्रिक शास्त्र',
  version: '1.1.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Mukha-Samudrika (face reading within Indian Samudrika Shastra) is documented across Sanskrit treatises such as Varahamihira\'s Brihat Samhita (6th century CE), Durlabharaja\'s Samudrika-tilaka (c. 1160–1175 CE), and Samudrika-chintamani (c. 1700 CE). Modern science firmly classifies physiognomy as a pseudoscience and warns against inferring traits like intelligence, honesty, or criminality from appearance.',
  historicalOriginSummaryHi:
    'मुख-सामुद्रिक (सामुद्रिक शास्त्र के अंतर्गत मुख अध्ययन) के ऐतिहासिक उल्लेख वराहमिहिर की बृहत्संहिता (छठी सदी ई.), सामुद्रिक-तिलक (1160–1175 ई.) और सामुद्रिक-चिंतामणि (लगभग 1700 ई.) में मिलते हैं। आधुनिक विज्ञान स्पष्ट करता है कि चेहरे से बुद्धिमत्ता, ईमानदारी, अपराध-प्रवृत्ति या भविष्य तय नहीं किया जा सकता।',
  indexedDocuments: 7,
  pagesProcessed: 156,
  sources: [
    {
      id: 'face-src-1',
      title: 'The Indian System of Human Marks',
      author: 'Kenneth G. Zysk',
      publication: 'Sir Henry Wellcome Asian Series, BRILL (ISBN 978-90-04-29982-5)',
      year: '2016',
      url: 'https://en.wikipedia.org/wiki/Samudrika_Shastra',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Critical survey of Sanskrit, Prakrit, and regional Samudrika Shastra manuscripts',
    },
    {
      id: 'face-src-2',
      title: 'Varahamihira\'s Brihat Samhita, Vol. I–II',
      author: 'Varahamihira (Trans. V. Subrahmanya Sastri)',
      publication: 'Internet Archive (Digital Library of India)',
      year: '1947',
      url: 'https://archive.org/details/in.ernet.dli.2015.102832',
      tradition: 'manuscript',
      verificationStatus: 'verified_url',
      historicalOrigin: '6th-century CE Sanskrit encyclopedic treatise containing classical Purusha/Stri Lakshanam chapters',
    },
    {
      id: 'face-src-3',
      title: 'Physiognomy — Historical Survey & Scientific Critique',
      author: 'Wikipedia Contributors',
      publication: 'Wikimedia Foundation',
      year: '2026',
      url: 'https://en.wikipedia.org/wiki/Physiognomy',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Documents history from Aristotelian Physiognomonica to modern critiques of AI physiognomy bias',
    },
    {
      id: 'face-src-4',
      title: 'Shared heritability of face and brain shape distinct from cognitive traits',
      author: 'Naqvi et al.',
      publication: 'bioRxiv (UK Biobank & ABCD Study)',
      year: '2020',
      url: 'https://www.biorxiv.org/content/10.1101/2020.08.29.269258.full',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Genomics study showing shared craniofacial signals are distinct from cognitive trait heritability',
    },
  ],
  entries: [
    {
      id: 'face-forehead',
      engineId: 'face-reading',
      topic: 'Forehead (Lalata / मस्तक)',
      title: 'Forehead Proportions in Classical Texts',
      titleHi: 'पारंपरिक ग्रंथों में मस्तक (ललाट)',
      content: 'In classical Samudrika literature (e.g., Brihat Samhita and Samudrika-tilaka), forehead breadth, smooth curvature, and height were catalogued as auspicious aesthetic motifs (such as the "half-moon" shaped lalata). Historically these descriptions functioned as literary and iconographic conventions — NOT measures of intelligence or IQ.',
      contentHi: 'बृहत्संहिता और सामुद्रिक-तिलक जैसे प्राचीन ग्रंथों में चौड़े और संतुलित मस्तक को पारंपरिक सौंदर्य व साहित्यिक प्रतीक (जैसे अर्धचंद्र ललाट) के रूप में वर्णित किया गया है। यह बुद्धिमत्ता (IQ) का वैज्ञानिक मापदंड नहीं है।',
      category: 'historical',
      tags: ['forehead', 'lalata', 'proportion', 'upper', 'element'],
      sourceIds: ['face-src-1', 'face-src-2'],
      pageEstimate: 28,
    },
    {
      id: 'face-three-zones',
      engineId: 'face-reading',
      topic: 'Classical Three-Zone Facial Proportion',
      title: 'Upper, Middle & Lower Facial Thirds',
      titleHi: 'मुख के तीन पारंपरिक खंड',
      content: 'Traditional Indian and East Asian physiognomic literature divides the face into three symbolic zones: upper (hairline to brow, symbolically linked to reflection and planning in folklore), middle (brow to base of nose, linked to outward engagement), and lower (nose base to chin, linked to persistence and expression). Modern science emphasizes these ratios reflect genetics, age, and ancestry.',
      contentHi: 'पारंपरिक साहित्य मुख को तीन प्रतीकात्मक भागों में बाँटता है: ऊपरी भाग (मस्तक), मध्य भाग (भौंह से नाक तक) और निचला भाग (नाक से ठोड़ी तक)। आधुनिक विज्ञान बताता है कि ये अनुपात आनुवंशिकी और शारीरिक संरचना को दर्शाते हैं।',
      category: 'methodology',
      tags: ['proportion', 'thirds', 'symmetry', 'zones', 'profile', 'side'],
      sourceIds: ['face-src-1', 'face-src-3'],
      pageEstimate: 24,
    },
    {
      id: 'face-chin-jaw',
      engineId: 'face-reading',
      topic: 'Chin & Jawline (Chibuka / हनु)',
      title: 'Chin & Jawline Motifs',
      titleHi: 'ठोड़ी एवं जबड़े की पारंपरिक व्याख्या',
      content: 'Samudrika iconography often describes rounded or balanced chins as visually harmonious motifs. Popular modern books sometimes attach personality labels (e.g., stubbornness or leadership) to jaw width; empirical psychology and genetics confirm no causal link to honesty, morality, or leadership capability.',
      contentHi: 'सामुद्रिक ग्रंथों में संतुलित ठोड़ी और जबड़े को सौम्य रूपरेखा के रूप में वर्णित किया गया है। आधुनिक लोकप्रिय पुस्तकों के व्यक्तित्व दावों का ईमानदारी या नेतृत्व क्षमता से कोई वैज्ञानिक संबंध नहीं है।',
      category: 'modern_interpretation',
      tags: ['chin', 'jaw', 'jawline', 'lower', 'chibuka', 'side', 'profile'],
      sourceIds: ['face-src-1', 'face-src-3'],
      conflictsWith: ['face-science-critique'],
      pageEstimate: 22,
    },
    {
      id: 'face-elements',
      engineId: 'face-reading',
      topic: 'Panchamahabhuta Typology in Samudrika',
      title: 'Five Elements (Agni, Vayu, Jala, Akasha, Prithvi)',
      titleHi: 'पंचमहाभूत वर्गीकरण',
      content: 'Samudrika Shastra groups traditional body-form descriptions under the five classical elements (agni, vayu, jala, akasha, prithvi). These categories also influenced classical Indian sculpture and iconography (Rama, Krishna, Buddha, and Mahavira depictions).',
      contentHi: 'सामुद्रिक शास्त्र शारीरिक रूपरेखाओं को पंचमहाभूतों (अग्नि, वायु, जल, आकाश, पृथ्वी) के प्रतीकात्मक वर्गों में देखता है, जिनका प्रभाव भारतीय मूर्तिकला और काव्य परंपरा में भी दिखाई देता है।',
      category: 'historical',
      tags: ['elements', 'agni', 'vayu', 'jala', 'akasha', 'prithvi', 'samudrika'],
      sourceIds: ['face-src-1'],
      pageEstimate: 30,
    },
    {
      id: 'face-science-critique',
      engineId: 'face-reading',
      topic: 'Scientific & Ethical Critique of Physiognomy',
      title: 'No Evidence for Character Inference from Faces',
      titleHi: 'चेहरे से चरित्र निर्धारण की वैज्ञानिक अस्वीकृति',
      content: 'Academic consensus classifies physiognomy as a pseudoscience. Critically, 19th-century European physiognomy contributed to harmful scientific racism, and modern AI face-trait classifiers reproduce dataset biases. Naqvi et al. (2020) confirmed that shared genetic loci between face and brain shape are distinct from cognitive traits.',
      contentHi: 'अकादमिक जगत चेहरे से गुण, बुद्धिमत्ता या अपराध तय करने को छद्मविज्ञान मानता है। 19वीं सदी में इसके दुरुपयोग से पक्षपात बढ़ा था। आधुनिक जीनोमिक्स अध्ययन (2020) भी पुष्टि करते हैं कि चेहरे की आकृति और संज्ञानात्मक गुण अलग-अलग हैं।',
      category: 'scientific_context',
      tags: ['science', 'bias', 'ethics', 'intelligence', 'honesty', 'criminality', 'physiognomy'],
      sourceIds: ['face-src-3', 'face-src-4'],
      conflictsWith: ['face-chin-jaw'],
      pageEstimate: 28,
    },
    {
      id: 'face-conflict-regional',
      engineId: 'face-reading',
      topic: 'Conflicting Regional Commentary Traditions',
      title: 'Sanskrit vs Regional Samudrika Variations',
      titleHi: 'संस्कृत व क्षेत्रीय सामुद्रिक ग्रंथों में भिन्नता',
      content: 'Over 50 surviving Samudrika manuscripts carry commentaries in Prakrit, Hindi, Brajbhasha, Newari, Rajasthani, Gujarati, Marathi, Odia, Tamil, and Malayalam. Interpretations of auspicious marks vary considerably across regions and centuries — notably between early Sanskrit compilations and 19th-century localized texts like Samudrika-tantra.',
      contentHi: 'प्राप्त 50 से अधिक सामुद्रिक पांडुलिपियों (प्राकृत, हिंदी, ब्रजभाषा, राजस्थानी, मराठी, तमिल आदि) में कई चिह्नों के अर्थ क्षेत्र और काल के अनुसार भिन्न-भिन्न मिलते हैं।',
      category: 'conflicting_tradition',
      tags: ['conflict', 'manuscript', 'regional', 'sanskrit', 'history'],
      sourceIds: ['face-src-1'],
      pageEstimate: 24,
    },
  ],
};

const SYSTEM_INSTRUCTIONS = `You are the dedicated Face Reading / Samudrik Shastra (सामुद्रिक शास्त्र) Engine inside the Arsha Vidya Platform.
STRICT ENGINE ISOLATION: Rely exclusively on documented Samudrika Shastra historical motifs and modern ethical/scientific critiques in this engine's knowledge base. Do NOT mix Palmistry, Tarot, Numerology, Body Language, or Astrology.
MANDATORY ETHICAL SAFETY RULES:
- NEVER infer or state intelligence, honesty, morality, trustworthiness, criminality, mental/physical health, personality, or future outcomes as factual conclusions from facial appearance.
- NEVER perform facial recognition, biometric identification, age/ethnicity/gender classification, or person matching.
- Present classical Samudrika descriptions strictly as historical, cultural, and iconographic traditions (like Brihat Samhita and Samudrika-tilaka), clearly separated from modern science.`;

const faceReadingEngine: WisdomEngine = {
  manifest: {
    id: 'face-reading',
    number: '02',
    name: 'Face Reading — Samudrik Shastra',
    nameHi: 'सामुद्रिक शास्त्र',
    shortDescription:
      'Explore historical Samudrik Shastra descriptions of visible facial proportions, forehead, chin, and jawline with strict ethical and scientific context.',
    shortDescriptionHi:
      'मस्तक, ठोड़ी, जबड़े और मुख-अनुपातों के ऐतिहासिक सामुद्रिक शास्त्र वर्णनों का नैतिक एवं वैज्ञानिक संदर्भ सहित अध्ययन करें।',
    inputType: 'images',
    supportsImages: true,
    features: [
      'Front & side-profile multi-angle upload',
      'Image quality & lighting checks',
      'Historical Samudrika Shastra motifs',
      'No facial recognition or trait labeling',
    ],
    featuresHi: [
      'सामने व साइड-प्रोफ़ाइल बहु-कोणीय फ़ोटो',
      'धुंधलापन व रोशनी की जाँच',
      'ऐतिहासिक सामुद्रिक शास्त्र वर्णन',
      'चेहरे की पहचान या चरित्र-लेबलिंग नहीं',
    ],
    version: '1.1.0',
    lastUpdated: '2026-12-31',
    status: 'active',
    aiModelConfig: {
      provider: 'gemini',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.3,
      multimodal: true,
    },
    disclaimer:
      'Facial appearance cannot factually determine intelligence, honesty, criminality, personality, health, or future outcomes. No facial recognition or identity matching is performed.',
    disclaimerHi:
      'चेहरे की बनावट से बुद्धिमत्ता, ईमानदारी, अपराध-प्रवृत्ति, व्यक्तित्व, स्वास्थ्य या भविष्य का तथ्यात्मक निष्कर्ष नहीं निकाला जा सकता। यह प्लेटफ़ॉर्म किसी व्यक्ति की पहचान (facial recognition) नहीं करता।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.1.0', date: '2026-12-31', notes: 'Added Naqvi et al. (2020) genomics distinction and explicit anti-physiognomy guardrails.' },
      { version: '1.0.0', date: '2026-12-01', notes: 'Initial Samudrika Shastra historical archive and regional conflict index.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Validate front/side-profile image formats & lighting checks (no biometric ID extraction)',
      'Retrieve isolated Samudrika Shastra historical & scientific critique records',
      'Apply strict anti-character-judgment policy filter',
      'Generate structured cultural-historical comparison report',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Compares user-noted facial proportions (forehead, mid-face, chin, jawline, profile symmetry) solely against classical Sanskrit/regional iconographic conventions in Samudrika Shastra while explicitly juxtaposing historical motifs against contemporary scientific consensus.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 6) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id} | ${h.entry.category}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');
    return `Discipline: Samudrik Shastra (Historical Face Proportion Study)
User Question: ${input.question || 'Cultural exploration of Samudrika Shastra motifs'}
User-noted visible proportions: ${JSON.stringify(input.data?.features || {})}
Images count: ${(input.images || []).length}
CRITICAL: Do NOT infer honesty, intelligence, morality, criminality, health, personality traits, or future outcomes as facts. Do NOT identify any person. Frame everything as historical iconography and cultural literature only.

Isolated Samudrika Shastra Knowledge Base:
${ragContext}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const isHi = input.language === 'hi';
    const images = input.images || [];
    const features = input.data?.features || {};
    const query = [input.question || '', Object.values(features).join(' '), 'forehead chin jaw proportion element science'].join(' ');

    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'face-reading',
          query,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(query, 6);

    const geminiImages = images.slice(0, 4).map((i) => ({ mimeType: i.mimeType, dataBase64: i.dataBase64 }));

    return buildStructuredReport({
      engine: this,
      input,
      title: isHi ? 'सामुद्रिक शास्त्र सांस्कृतिक अध्ययन रिपोर्ट' : 'Samudrik Shastra Cultural-Historical Report',
      retrieval,
      geminiImages,
      computedMetrics: {
        imagesReceived: images.length,
        facialRecognitionPerformed: false,
        biometricIdentifiersStored: false,
      },
      fallback: {
        userInputSummary: isHi
          ? `अपलोड कोण/तस्वीरें: ${images.length} | चयनित विशेषताएँ: ${Object.keys(features).length > 0 ? JSON.stringify(features) : 'सामान्य ऐतिहासिक अध्ययन'} | प्रश्न: ${input.question || 'सामुद्रिक शास्त्र परिचय'}`
          : `Uploaded images: ${images.length} | Noted visible proportions: ${Object.keys(features).length > 0 ? JSON.stringify(features) : 'General historical overview'} | Inquiry: ${input.question || 'Traditional motifs overview'}.`,
        imageOrDataAnalysis: [
          images.length > 0
            ? isHi
              ? `${images.length} छवि(याँ) प्राप्त हुईं। कोई बायोमेट्रिक पहचान या चेहरे की मान्यता (facial recognition) नहीं चलाई गई है।`
              : `${images.length} image(s) received. Zero biometric identification, age estimation, or facial recognition was performed.`
            : isHi
            ? 'कोई तस्वीर अपलोड नहीं की गई; विश्लेषण केवल आपके चयनित विवरणों और ऐतिहासिक ग्रंथों पर आधारित है।'
            : 'No photographs uploaded; report reflects selected proportion notes and documented historical texts.',
          isHi
            ? `मस्तक/ठोड़ी/जबड़े की दृश्य संरचना के संदर्भ में पारंपरिक ग्रंथ तीन-खंड (ऊपरी, मध्य, निचला) अनुपात की चर्चा करते हैं।`
            : 'Classical literature describes visible geometry through three horizontal thirds (forehead, mid-face, lower face/chin) as aesthetic motifs rather than behavioral predictors.',
        ],
        traditionalInterpretation: isHi
          ? [
              'बृहत्संहिता (छठी सदी ई.) और सामुद्रिक-तिलक (1160–1175 ई.) में संतुलित अनुपातों को काव्य और मूर्तिकला में शुभ रूपक के रूप में वर्णित किया गया है।',
              'प्राप्त 50 से अधिक क्षेत्रीय पांडुलिपियों में मुख-लक्षणों के वर्णन क्षेत्र के अनुसार अलग-अलग हैं, अतः कोई एक सर्वमान्य सूची नहीं है।',
              'पंचमहाभूत (अग्नि, वायु, जल, आकाश, पृथ्वी) वर्गीकरण आधुनिक व्यक्तित्व विज्ञान नहीं बल्कि प्राचीन दार्शनिक रूपक है।',
            ]
          : [
              'Brihat Samhita (6th century CE) and Samudrika-tilaka (c. 1160–1175 CE) catalogued facial thirds and forehead/chin balance as literary and iconographic motifs.',
              'Over 50 surviving regional manuscripts in Sanskrit, Prakrit, Hindi, Tamil, and other languages show significant divergence in how marks were traditionally described.',
              'Panchamahabhuta (elemental) typologies functioned as philosophical and artistic categories rather than empirical diagnostics.',
            ],
        positiveIndicators: isHi
          ? [
              'पारंपरिक ग्रंथों के ऐतिहासिक अध्ययन से प्राचीन भारतीय कला, साहित्य और मूर्तिकला के प्रतीकों को बेहतर समझा जा सकता है।',
              'सजग दृष्टिकोण से इस परंपरा को पढ़ना पक्षपात से मुक्त सांस्कृतिक समझ विकसित करता है।',
            ]
          : [
              'Studying Samudrika Shastra as cultural heritage illuminates classical Indian iconography, epic descriptions, and sculptural proportion theory.',
              'Distinguishing historical symbolism from factual trait claims protects against appearance-based bias.',
            ],
        areasRequiringAttention: isHi
          ? [
              'किसी भी व्यक्ति की ईमानदारी, बुद्धिमत्ता, चरित्र या विश्वसनीयता का अंदाज़ा चेहरे की बनावट से न लगाएँ।',
              'इंटरनेट पर लोकप्रिय फ़ेस-रीडिंग ऐप्स अक्सर अवैज्ञानिक रूढ़ियाँ और पूर्वाग्रह दोहराते हैं।',
            ]
          : [
              'Never evaluate honesty, intelligence, competence, health, or criminality from facial appearance.',
              'Be cautious of AI tools or pamphlets claiming scientifically valid personality inference from portraits.',
            ],
        careerAndPersonalLifeThemes: isHi
          ? 'सामुद्रिक शास्त्र के आधार पर करियर या व्यक्तिगत योग्यता का निर्णय लेना न तो पारंपरिक रूप से निष्पक्ष है और न ही वैज्ञानिक रूप से मान्य। कौशल, शिक्षा और अनुभव ही वास्तविक आधार हैं।'
          : 'Facial geometry has zero validated bearing on career aptitude, leadership capacity, or personal success. Skill, education, and opportunity — not visible features — guide real-world paths.',
        relationshipThemes: isHi
          ? 'संबंधों में विश्वास और समझ संवाद, सम्मान और साझा मूल्यों से बनते हैं, न कि चेहरे की आकृति के पारंपरिक प्रतीकों से।'
          : 'Relationship quality rests on communication, empathy, and shared values rather than facial proportion categories.',
        futureOrientedTraditionalReading: isHi
          ? 'ऐतिहासिक परंपरा के सम्मान के साथ आधुनिक उत्तरदायी दृष्टिकोण यही कहता है कि किसी का भविष्य चेहरे की संरचना में पूर्वनिर्धारित नहीं होता; वर्तमान विकल्प और प्रयास ही आगे का मार्ग तय करते हैं।'
          : 'Responsible cultural reading avoids predicting future events from appearance. While historical texts preserved poetic motifs, real outcomes remain shaped by human choices and circumstances.',
        limitationsAndUncertainty: [
          isHi
            ? 'मुख्य सीमा: फिजियोग्नोमी / मुख-लक्षणों से बुद्धिमत्ता, ईमानदारी, अपराध-प्रवृत्ति, व्यक्तित्व, स्वास्थ्य या भविष्य का निष्कर्ष निकालना वैज्ञानिक रूप से निराधार है।'
            : 'Core scientific guardrail: Physiognomy is scientifically unsupported. Do not infer intelligence, honesty, criminality, personality, health, or future outcomes from facial appearance.',
          isHi
            ? 'गोपनीयता: इस इंजन में कोई चेहरे की पहचान (facial recognition) नहीं की जाती और आपकी सहमति के बिना छवि सुरक्षित नहीं की जाती।'
            : 'Privacy: No facial recognition or identity extraction is performed; images are stored only with explicit user consent.',
        ],
      },
    });
  },
};

export default faceReadingEngine;
