import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'other-vidyas',
  engineName: 'Explore More Vidyas — अन्य विद्याएँ',
  version: '1.1.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Independent reference hub covering four classical traditions outside detailed Kundli/Vedic Astrology: (1) Ramal Shastra (geomancy / Ilm al-Raml adapted in South Asia), (2) Vastu Shastra (Brihat Samhita ch. 53, Mayamata, Manasara), (3) Nadi palm-leaf manuscript heritage (Tamil Nadu, Saraswati Mahal archives), and (4) Prashna Shastra (Prashna Marga, 1650 CE).',
  historicalOriginSummaryHi:
    'यह खंड कुंडली और विस्तृत वैदिक ज्योतिष से बाहर चार पारंपरिक विद्याओं का परिचय देता है: (1) रमल शास्त्र (ज्यामितीय बिन्दु परंपरा), (2) वास्तु शास्त्र (बृहत्संहिता, मयमत, मानसार), (3) नाड़ी ताड़पत्र परंपरा (तमिलनाडु), तथा (4) प्रश्न शास्त्र (प्रश्न मार्ग, 1650 ई.)।',
  indexedDocuments: 10,
  pagesProcessed: 245,
  sources: [
    {
      id: 'ov-src-ramal',
      title: 'Geomancy & Arabic Geomancy (Ilm al-Raml)',
      author: 'Wikipedia Contributors',
      publication: 'Wikimedia Foundation',
      year: '2026',
      url: 'https://en.wikipedia.org/wiki/Geomancy',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: '16 four-line binary geomantic figures originating in Arabic ilm al-raml and widely adapted across Asia',
    },
    {
      id: 'ov-src-manasara',
      title: 'Architecture of Manasara (Translated from Original Sanskrit, Vol. 4)',
      author: 'Prasanna Kumar Acharya',
      publication: 'Internet Archive (Digital Library of India)',
      year: '1934',
      url: 'https://archive.org/details/in.ernet.dli.2015.108320',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Major South Indian Vastu-Shilpa treatise using the 81-plot dwelling diagram',
    },
    {
      id: 'ov-src-mayamata',
      title: 'Mayamata: An Indian Treatise on Housing Architecture and Iconography',
      author: 'Bruno Dagens',
      publication: 'Motilal Banarsidass (Internet Archive Vol. 1)',
      year: '1985',
      url: 'https://archive.org/details/GwHQ_mayamata-by-bruno-dagens-vol.-1-motilal-banarasi-das',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: '9th–12th century CE South Indian architectural treatise (64-part dwelling grid)',
    },
    {
      id: 'ov-src-nadi',
      title: 'Nadi Astrology — Historical Overview of Tamil Nadu Palm-Leaf Manuscripts',
      author: 'Wikipedia Contributors',
      publication: 'Wikimedia Foundation',
      year: '2026',
      url: 'https://en.wikipedia.org/wiki/Nadi_astrology',
      tradition: 'institutional',
      verificationStatus: 'verified_url',
      historicalOrigin: 'References Thanjavur Saraswati Mahal Library archive & hereditary Vaitheeswaran Koil collections',
    },
    {
      id: 'ov-src-prashna',
      title: 'Prasna Marga, Part 1 (1650 CE text, English Translation & Devanagari)',
      author: 'B. V. Raman (Translator)',
      publication: 'Motilal Banarsidass',
      year: '1991',
      url: 'https://www.motilalbanarsidass.com/products/prasna-marga-part-1-english-translation-with-original-text-in-devanagari-and-notes',
      tradition: 'historical',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Classical 17th-century Kerala horary (Prashna) and omen (Nimitta) compilation',
    },
  ],
  entries: [
    {
      id: 'ov-ramal',
      engineId: 'other-vidyas',
      topic: 'Ramal Shastra (Geomancy)',
      title: 'Ramal Shastra — 16 Binary Dot Figures',
      titleHi: 'रमल शास्त्र — 16 बिंदु आकृतियाँ',
      content: 'Ramal Shastra derives historically from "ilm al-raml" ("science of sand"). Four lines of odd (1 dot) or even (2 dots) produce 16 classical figures (e.g., Via, Populus, Fortuna Major, Acquisitio, Laetitia). Readings map randomized marks into symbolic reflection.',
      contentHi: 'रमल शास्त्र ऐतिहासिक रूप से "इल्म अल-रमल" (रेत पर बिंदु बनाने की विधि) से जुड़ा है। चार पंक्तियों में विषम (1 बिंदु) व सम (2 बिंदु) के संयोजन से 16 पारंपरिक आकृतियाँ बनती हैं।',
      category: 'historical',
      tags: ['ramal', 'geomancy', 'sand', 'dots', 'figures', 'रमल'],
      sourceIds: ['ov-src-ramal'],
      pageEstimate: 44,
    },
    {
      id: 'ov-vastu',
      engineId: 'other-vidyas',
      topic: 'Vastu Shastra — Classical Architecture & Conflicts',
      title: 'Vastu Shastra: 64-Grid vs 81-Grid & Kitchen Rule Conflicts',
      titleHi: 'वास्तु शास्त्र: 64 बनाम 81 पद एवं रसोई मतभेद',
      content: 'Classical Sanskrit architectural treatises disagree on key rules: Brihat Samhita (6th c. CE, ch. 53) puts kitchens in the south-east (53.118), whereas Manasara (XXXVI.26) places kitchens in the north, north-east, or Parjanya quarter. Similarly, Mayamata (27.15b–16) lays houses on a 64-part grid while Manasara (XXXVI.14) names an 81-plot grid. Modern apartments often apply daylight, ventilation, and practical ergonomics alongside micro-grid adaptations.',
      contentHi: 'प्राचीन वास्तु ग्रंथों में महत्वपूर्ण मतभेद मिलते हैं: बृहत्संहिता (53.118) रसोई को आग्नेय (दक्षिण-पूर्व) में रखती है, जबकि मानसार (XXXVI.26) उत्तर/ईशान की चर्चा करता है। मयमत घरों के लिए 64-पद और मानसार 81-पद मंडल बताता है।',
      category: 'conflicting_tradition',
      tags: ['vastu', 'kitchen', 'direction', 'mayamata', 'manasara', 'brihat samhita', 'conflict', 'वास्तु'],
      sourceIds: ['ov-src-manasara', 'ov-src-mayamata'],
      pageEstimate: 88,
    },
    {
      id: 'ov-nadi',
      engineId: 'other-vidyas',
      topic: 'Nadi-Based Traditional Knowledge',
      title: 'Nadi Palm-Leaf Manuscripts — Archival Availability Limit',
      titleHi: 'नाड़ी ताड़पत्र परंपरा — स्रोत उपलब्धता की सीमा',
      content: 'Nadi Jyothidam is a Tamil Nadu palm-leaf manuscript heritage historically linked to Thanjavur\'s Saraswati Mahal Library and hereditary reader families around Vaitheeswaran Koil. Because authentic manuscripts are private physical archives rather than open public digitized datasets, this platform documents Nadi history strictly for reference and does NOT fabricate personal leaf readings.',
      contentHi: 'नाड़ी परंपरा तमिलनाडु के ताड़पत्र अभिलेखों (विशेषकर तंजावुर सरस्वती महल पुस्तकालय और वैथीश्वरन कोइल के वंशानुगत संग्रहों) से जुड़ी है। चूँकि मूल पांडुलिपियाँ सार्वजनिक डिजिटल डेटासेट नहीं हैं, यह प्लेटफ़ॉर्म कोई काल्पनिक नाड़ी पठन तैयार नहीं करता।',
      category: 'scientific_context',
      tags: ['nadi', 'palm leaf', 'tamil', 'manuscript', 'archive', 'नाड़ी'],
      sourceIds: ['ov-src-nadi'],
      pageEstimate: 53,
    },
    {
      id: 'ov-prashna',
      engineId: 'other-vidyas',
      topic: 'Prashna Shastra (Question-Time Inquiry)',
      title: 'Prashna Marga (1650 CE) — Reflective Question Framework',
      titleHi: 'प्रश्न शास्त्र — प्रश्न मार्ग (1650 ई.)',
      content: 'Prashna Shastra traditionally interprets the moment and sincerity of a specific question (Nimitta / Prashna Marga, 1650 CE, trans. B. V. Raman). Detailed planetary Kundli / Prashna charts remain OUT OF SCOPE for v1.0, so this module provides a structured question-clarification inquiry framework based on traditional categories (goal, obstacle, timing, action).',
      contentHi: 'प्रश्न शास्त्र किसी विशिष्ट प्रश्न पूछे जाने के क्षण और उसके स्वरूप पर केंद्रित परंपरा है (प्रश्न मार्ग, 1650 ई.)। विस्तृत ग्रह-गणना व कुंडली v1.0 के कार्यक्षेत्र से बाहर हैं, अतः यह मॉड्यूल केवल प्रश्न-स्पष्टीकरण ढाँचा प्रदान करता है।',
      category: 'methodology',
      tags: ['prashna', 'question', 'horary', 'nimitta', 'प्रश्न'],
      sourceIds: ['ov-src-prashna'],
      pageEstimate: 60,
    },
  ],
};

export const RAMAL_FIGURES: Array<{ pattern: string; name: string; nameHi: string; theme: string; themeHi: string }> = [
  { pattern: '1111', name: 'Via (The Way)', nameHi: 'विया (मार्ग)', theme: 'Movement, journey, transition, and fresh perspective.', themeHi: 'यात्रा, गति और परिवर्तन।' },
  { pattern: '2222', name: 'Populus (The People)', nameHi: 'पॉपुलस (जनसमूह)', theme: 'Collective mood, gatherings, and mirroring surroundings.', themeHi: 'समूह, संवाद और परिवेश का प्रभाव।' },
  { pattern: '1122', name: 'Fortuna Major', nameHi: 'फ़ॉर्चुना मेजर', theme: 'Steady resilience and inner alignment over time.', themeHi: 'धैर्य, स्थिर शक्ति और आंतरिक संतुलन।' },
  { pattern: '2211', name: 'Fortuna Minor', nameHi: 'फ़ॉर्चुना माइनर', theme: 'Brief opening requiring swift, modest action.', themeHi: 'शीघ्र व संक्षिप्त अवसर।' },
  { pattern: '2121', name: 'Acquisitio (Gain)', nameHi: 'एक्विज़िटियो (लाभ)', theme: 'Accumulating resources, learning, or constructive partnerships.', themeHi: 'संसाधन, ज्ञान या सहयोग का संचय।' },
  { pattern: '1212', name: 'Amissio (Loss/Release)', nameHi: 'एमिसियो (त्याग)', theme: 'Letting go of excess or outdated commitments.', themeHi: 'अनावश्यक बोझ या पुरानी बातों को छोड़ना।' },
  { pattern: '1222', name: 'Laetitia (Joy)', nameHi: 'लेटीशिया (प्रसन्नता)', theme: 'Uplifting morale, creativity, and hopeful momentum.', themeHi: 'उत्साह, प्रसन्नता और सकारात्मक दृष्टिकोण।' },
  { pattern: '2221', name: 'Tristitia (Sorrow/Pause)', nameHi: 'ट्रिस्टिशिया (स्थिरता)', theme: 'Grounded reflection, slowing down, and honoring limits.', themeHi: 'गंभीर चिंतन, धीमी गति और धैर्य।' },
  { pattern: '1221', name: 'Carcer (Enclosure)', nameHi: 'कार्सर (संरचना)', theme: 'Boundaries, protection, or feeling constrained by rules.', themeHi: 'सीमाएँ, अनुशासन और सुरक्षा।' },
  { pattern: '2112', name: 'Conjunctio (Union)', nameHi: 'कंजंक्टियो (मिलन)', theme: 'Reconnection, synthesis, and bringing threads together.', themeHi: 'पुनर्मिलन, समन्वय और विचारों का संगम।' },
  { pattern: '2122', name: 'Albus (White/Clarity)', nameHi: 'अल्बस (स्पष्टता)', theme: 'Calm wisdom, study, and clear ethical judgment.', themeHi: 'शांत विवेक, अध्ययन और स्पष्टता।' },
  { pattern: '2212', name: 'Rubeus (Red/Intensity)', nameHi: 'रूबियस (तीव्रता)', theme: 'High energy demanding careful temper and restraint.', themeHi: 'उच्च ऊर्जा जिसमें संयम आवश्यक है।' },
  { pattern: '1112', name: 'Puella (Harmony)', nameHi: 'पुएला (सौंदर्य)', theme: 'Grace, aesthetics, and diplomatic receptivity.', themeHi: 'सौम्यता, कलात्मकता और कूटनीति।' },
  { pattern: '2111', name: 'Puer (Impulse)', nameHi: 'पुएर (साहस)', theme: 'Directness and bold initiative — avoid haste.', themeHi: 'सीधी पहल और साहस — जल्दबाजी से बचें।' },
  { pattern: '1121', name: 'Caput Draconis', nameHi: 'कैपुट ड्रेकोनिस', theme: 'Opening doorway, study, and constructive entry.', themeHi: 'नए अवसर का प्रवेश और सीखना।' },
  { pattern: '1211', name: 'Cauda Draconis', nameHi: 'कौडा ड्रेकोनिस', theme: 'Closing chapter and clearing unfinished threads.', themeHi: 'पुराने अध्याय की समाप्ति और नई तैयारी।' },
];

const SYSTEM_INSTRUCTIONS = `You are the dedicated Explore More Vidyas Engine covering Ramal Shastra, Vastu Shastra, Nadi manuscript heritage, and Prashna Shastra.
STRICT SCOPE RULES:
- Detailed Kundli and Vedic planetary Astrology are explicitly OUT OF SCOPE for v1.0.
- Never fabricate personal Nadi palm-leaf transcripts — Nadi archives are physical manuscripts in Tamil Nadu.
- Always surface textual conflicts in Vastu (e.g., Mayamata 64-grid vs Manasara 81-grid; Brihat Samhita SE kitchen vs Manasara N/NE kitchen).`;

const otherVidyasEngine: WisdomEngine = {
  manifest: {
    id: 'other-vidyas',
    number: '07',
    name: 'Explore More Vidyas',
    nameHi: 'अन्य पारंपरिक विद्याएँ',
    shortDescription:
      'Ramal Shastra interactive figure cast, Vastu Shastra classical grid/direction comparator, Nadi palm-leaf heritage notes, and Prashna Shastra inquiry framing.',
    shortDescriptionHi:
      'रमल शास्त्र बिंदु-चक्र, वास्तु शास्त्र (मयमत बनाम मानसार तुलना), नाड़ी ताड़पत्र ऐतिहासिक संदर्भ और प्रश्न शास्त्र प्रश्न-ढाँचा।',
    inputType: 'multi_discipline',
    supportsImages: false,
    features: [
      'Ramal Shastra 16-figure cast',
      'Vastu grid & direction comparator',
      'Nadi archive availability honesty note',
      'Prashna Shastra inquiry builder',
    ],
    featuresHi: [
      'रमल शास्त्र 16-आकृति चक्र',
      'वास्तु 64/81 पद व दिशा तुलना',
      'नाड़ी ताड़पत्र स्रोत सीमा स्पष्टीकरण',
      'प्रश्न शास्त्र प्रश्न-निर्माण',
    ],
    version: '1.1.0',
    lastUpdated: '2026-12-31',
    status: 'active',
    aiModelConfig: {
      provider: 'gemini',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.35,
      multimodal: false,
    },
    disclaimer:
      'Kundli and detailed Vedic Astrology are intentionally excluded from v1.0 (designed as a future Engine Registry plugin). Nadi readings are never fabricated without authentic manuscript archives.',
    disclaimerHi:
      'कुंडली और विस्तृत वैदिक ज्योतिष प्रारंभिक संस्करण (v1.0) के बाहर रखे गए हैं। बिना मूल पांडुलिपि अभिलेखों के काल्पनिक नाड़ी पठन नहीं बनाया जाता।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.1.0', date: '2026-12-31', notes: 'Added Ramal 16-figure table, Vastu Mayamata vs Manasara conflicts, Nadi archive notice, and Prashna framework.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Select sub-discipline: Ramal, Vastu, Nadi Heritage, or Prashna',
      'Retrieve isolated knowledge entries & conflicting textual variants',
      'Generate structured bilingual guidance report (excluding Kundli)',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Provides discrete, isolated mini-modules for Ramal Shastra (binary 4-row cast), Vastu Shastra (cross-referencing Brihat Samhita, Mayamata, and Manasara conflicts), Nadi heritage documentation, and Prashna Shastra structured inquiry.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 5) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');
    return `Discipline: Other Traditional Vidyas — Sub-module: ${input.data?.subVidya || 'ramal'}
User Question: ${input.question || 'General inquiry'}
Data: ${JSON.stringify(input.data || {})}

Isolated Knowledge Base:
${ragContext}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const isHi = input.language === 'hi';
    const subVidya = String(input.data?.subVidya || 'ramal');
    const query = [subVidya, input.question || '', JSON.stringify(input.data || {})].join(' ');
    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'other-vidyas',
          query,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(query, 5);

    let title = isHi ? 'अन्य विद्याएँ अध्ययन रिपोर्ट' : 'Traditional Vidya Study Report';
    let analysis: string[] = [];
    let interpretation: string[] = [];
    const computedMetrics: Record<string, any> = { subVidya };

    if (subVidya === 'ramal') {
      const pattern = String(input.data?.pattern || '1122').replace(/[^12]/g, '').slice(0, 4).padEnd(4, '1');
      const fig = RAMAL_FIGURES.find((f) => f.pattern === pattern) || RAMAL_FIGURES[0];
      computedMetrics.ramalFigure = fig;
      title = isHi ? `रमल शास्त्र रिपोर्ट — ${fig.nameHi}` : `Ramal Shastra — ${fig.name}`;
      analysis = [
        isHi ? `रमल पैटर्न: ${fig.pattern.split('').map((d) => (d === '1' ? '•' : '••')).join(' / ')} (${fig.nameHi})` : `Cast binary lines: ${fig.pattern} (${fig.name}).`,
      ];
      interpretation = [isHi ? fig.themeHi : fig.theme];
    } else if (subVidya === 'vastu') {
      const room = String(input.data?.room || 'kitchen');
      const direction = String(input.data?.direction || 'SE');
      computedMetrics.room = room;
      computedMetrics.direction = direction;
      title = isHi ? `वास्तु शास्त्र तुलना रिपोर्ट — ${room}` : `Vastu Shastra Comparator — ${room}`;
      analysis = [
        isHi ? `चयनित कक्ष: ${room} | दिशा: ${direction}` : `Selected room: ${room} | Facing/Zone: ${direction}.`,
        isHi
          ? 'व्यावहारिक आधुनिक पक्ष: प्राकृतिक प्रकाश, हवा का प्रवाह (cross-ventilation) और सुरक्षा को हमेशा प्राथमिकता दें।'
          : 'Practical baseline: Always prioritize daylight, cross-ventilation, fire safety, and structural ergonomics.',
      ];
      interpretation = [
        isHi
          ? 'बृहत्संहिता (53.118) रसोई को दक्षिण-पूर्व (आग्नेय) में वर्णित करती है, जबकि मानसार (XXXVI.26) उत्तर, उत्तर-पूर्व या पर्जन्य कोण का भी उल्लेख करता है।'
          : 'Textual conflict: Brihat Samhita (53.118) places kitchens in the south-east, while Manasara (XXXVI.26) places kitchens in the north, north-east, or Parjanya quarter.',
        isHi
          ? 'मयमत (27.15b–16) गृह-निर्माण हेतु 64-पद मंडल बताता है, जबकि मानसार (XXXVI.14) 81-पद मंडल का निर्देश देता है।'
          : 'Grid conflict: Mayamata (27.15b–16) prescribes a 64-part dwelling grid, whereas Manasara (XXXVI.14) prescribes an 81-plot grid.',
      ];
    } else if (subVidya === 'nadi') {
      title = isHi ? 'नाड़ी ताड़पत्र परंपरा — स्रोत विवरण' : 'Nadi Palm-Leaf Heritage — Archive Note';
      analysis = [
        isHi
          ? 'नाड़ी पांडुलिपियाँ तमिलनाडु (तंजावुर सरस्वती महल पुस्तकालय एवं वैथीश्वरन कोइल के वंशानुगत संग्रहों) में भौतिक रूप से संरक्षित हैं।'
          : 'Authentic Nadi palm-leaf manuscripts reside in regional physical archives (e.g., Thanjavur Saraswati Mahal history & hereditary families near Vaitheeswaran Koil).',
      ];
      interpretation = [
        isHi
          ? 'ईमानदारी नीति: चूँकि आपके नाम की कोई सत्यापित डिजिटल नाड़ी पांडुलिपि सार्वजनिक रूप से उपलब्ध नहीं है, यह इंजन काल्पनिक नाड़ी भविष्यवाणी नहीं बनाता।'
          : 'Source integrity policy: No public digitized manuscript dataset exists to match an individual thumbprint online, so this platform intentionally avoids fabricating Nadi leaf readings.',
      ];
    } else {
      title = isHi ? 'प्रश्न शास्त्र — संरचित विचार रिपोर्ट' : 'Prashna Shastra — Structured Inquiry Report';
      analysis = [
        isHi ? `प्रश्न: "${input.question || 'अनिर्दिष्ट'}"` : `Inquiry recorded: "${input.question || 'Unspecified'}"`,
        isHi
          ? 'ध्यान दें: ग्रह-स्थिति व प्रश्न-कुंडली की गणना v1.0 के कार्यक्षेत्र से बाहर रखी गई है।'
          : 'Scope note: Detailed planetary Prashna Kundli calculations are excluded from v1.0 by design.',
      ];
      interpretation = [
        isHi
          ? 'प्रश्न मार्ग (1650 ई.) के संदर्भ में प्रश्न की स्पष्टता, तात्कालिक बाधा, उपलब्ध संसाधन और अगले व्यावहारिक कदम की समीक्षा की जाती है।'
          : 'Drawing on the structured inquiry spirit of Prashna Marga (1650 CE), clarify: (1) core intent, (2) controllable obstacle, (3) realistic timing, and (4) smallest reversible action.',
      ];
    }

    return buildStructuredReport({
      engine: this,
      input,
      title,
      retrieval,
      computedMetrics,
      fallback: {
        userInputSummary: isHi
          ? `उप-विद्या: ${subVidya} | प्रश्न: ${input.question || 'सामान्य अन्वेषण'}`
          : `Sub-discipline: ${subVidya} | Inquiry: ${input.question || 'General traditional exploration'}.`,
        imageOrDataAnalysis: analysis,
        traditionalInterpretation: interpretation,
        positiveIndicators: [
          isHi
            ? 'विभिन्न प्राचीन ग्रंथों के मतभेदों को साथ रखकर पढ़ना अंधविश्वास से बचाता है और शोध-समझ बढ़ाता है।'
            : 'Comparing classical treatises side by side preserves historical accuracy rather than flattening diverse Indian traditions into one rigid rule.',
        ],
        areasRequiringAttention: [
          isHi
            ? 'वास्तु में संरचनात्मक तोड़फोड़ या भारी खर्च से पहले वास्तविक इंजीनियरिंग, वेंटिलेशन और सुरक्षा आवश्यकताओं को प्राथमिकता दें।'
            : 'Never undertake expensive structural renovations or major financial commitments solely from traditional directional folklore.',
        ],
        careerAndPersonalLifeThemes: isHi
          ? 'इन सभी परंपराओं का सबसे उपयोगी प्रयोग वर्तमान स्थिति को शांत मन से व्यवस्थित और स्पष्ट करने में है।'
          : 'Used thoughtfully, these traditional frameworks encourage structured reflection on timing, environment, and intentional action.',
        relationshipThemes: isHi
          ? 'परिवार व साझेदारी से जुड़े निर्णय आपसी सहमति, आराम और स्पष्ट संवाद के आधार पर लें।'
          : 'Shared spaces and major decisions benefit most from open consensus among everyone affected.',
        futureOrientedTraditionalReading: isHi
          ? 'विस्तृत कुंडली / वैदिक ज्योतिष मॉड्यूल को भविष्य के विस्तार हेतु इंजन रजिस्ट्री में स्वतंत्र स्लॉट के रूप में आरक्षित रखा गया है।'
          : 'Future roadmap: A separate Kundli / Vedic Astrology module can be registered cleanly in the Engine Registry without modifying existing engines.',
        limitationsAndUncertainty: [
          isHi
            ? 'रमल, वास्तु और प्रश्न शास्त्र पारंपरिक ज्ञान प्रणालियाँ हैं, वैज्ञानिक भविष्यवाणी नहीं।'
            : 'Ramal, Vastu, Nadi, and Prashna are cultural/historical traditions rather than empirically verified predictive sciences.',
          isHi
            ? 'नाड़ी ताड़पत्र पठन केवल प्रमाणिक अभिलेखों के अभाव में जानबूझकर अनुपस्थित है।'
            : 'Personalized Nadi leaf generation is intentionally disabled until authentic verified manuscript sources are integrated.',
        ],
      },
    });
  },
};

export default otherVidyasEngine;
