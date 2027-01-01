import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'palmistry',
  engineName: 'Palmistry — हस्तरेखा विज्ञान',
  version: '1.2.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Palmistry (Hasta-Samudrika in India; Chiromancy/Cheirognomy in the Western tradition) appears in Sanskrit Samudrika Shastra literature from the medieval period (e.g., Samudrika-tilaka, c. 1160–1175 CE) and in 19th-century European/Victorian manuals such as Cheiro\'s Language of the Hand (1898) and Heron-Allen\'s Manual of Cheirosophy (1894).',
  historicalOriginSummaryHi:
    'हस्तरेखा विज्ञान (हस्त-सामुद्रिक) के ऐतिहासिक संदर्भ संस्कृत के सामुद्रिक शास्त्र ग्रंथों (जैसे सामुद्रिक-तिलक, लगभग 1160–1175 ई.) तथा 19वीं सदी के पाश्चात्य ग्रंथों जैसे कीरो की "लैंग्वेज ऑफ द हैंड" (1898) में मिलते हैं।',
  indexedDocuments: 9,
  pagesProcessed: 184,
  sources: [
    {
      id: 'palm-src-1',
      title: 'The Indian System of Human Marks (Samudrika Shastra)',
      author: 'Kenneth G. Zysk',
      publication: 'Sir Henry Wellcome Asian Series, BRILL (ISBN 978-90-04-29982-5)',
      year: '2016',
      url: 'https://en.wikipedia.org/wiki/Samudrika_Shastra',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'India (Sanskrit manuscript survey from c. 1160–1848 CE)',
      notes: 'Documents Samudrika-tilaka (Durlabharaja/Jagaddeva), Samudrika-chintamani (c. 1700 CE), and 50+ regional manuscripts.',
    },
    {
      id: 'palm-src-2',
      title: "Cheiro's Language of the Hand",
      author: 'Cheiro (William John Warner, 1866–1936)',
      publication: 'London, Nichols & Co. (Internet Archive digitized edition)',
      year: '1898',
      url: 'https://archive.org/details/cheiroslanguageo00chei_1',
      tradition: 'historical',
      verificationStatus: 'verified_url',
      historicalOrigin: '19th-century Western Cheirognomy & Cheiromancy synthesis',
      notes: 'Influential public-domain treatise classifying hand shapes, mounts, and major lines.',
    },
    {
      id: 'palm-src-3',
      title: 'A Manual of Cheirosophy',
      author: 'Edward Heron-Allen',
      publication: 'Ward, Lock & Bowden (Online Books Page, University of Pennsylvania)',
      year: '1894',
      url: 'https://onlinebooks.library.upenn.edu/webbin/book/browse?type=lcsubc&key=Palmistry&c=x',
      tradition: 'historical',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Late 19th-century European palmistry taxonomy',
    },
    {
      id: 'palm-src-4',
      title: 'Palmistry — Overview & Historical Context',
      author: 'Wikipedia Contributors',
      publication: 'Wikimedia Foundation',
      year: '2026',
      url: 'https://en.wikipedia.org/wiki/Palmistry',
      tradition: 'institutional',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Cross-cultural history & modern scientific critique',
    },
    {
      id: 'palm-src-5',
      title: 'Hast Samudrika Shastra: The Indian Science of Hand Reading',
      author: 'K. C. Sen',
      publication: 'D. B. Taraporevala Sons',
      year: '1965',
      url: 'https://en.wikipedia.org/wiki/Samudrika_Shastra',
      tradition: 'modern_reference',
      verificationStatus: 'bibliographic_record',
      historicalOrigin: '20th-century Indian palmistry reference',
    },
  ],
  entries: [
    {
      id: 'palm-line-heart',
      engineId: 'palmistry',
      topic: 'Heart Line (Hridaya Rekha)',
      title: 'Heart Line (हृदय रेखा)',
      titleHi: 'हृदय रेखा (Heart Line)',
      content: 'Runs across the upper palm below the mounts of Mercury, Sun, Saturn, and Jupiter. Historically, Cheiro (1898) associates its curvature and ending mount with emotional expression style: ending under Jupiter symbolizes idealism in affection, under Saturn symbolizes practical restraint, and a deep unbroken curve reflects consistent warmth. Scientific note: palmar flexion creases form during fetal hand movement and carry no verified predictive power.',
      contentHi: 'हृदय रेखा हथेली के ऊपरी भाग में बुध, सूर्य, शनि और बृहस्पति पर्वतों के नीचे जाती है। कीरो (1898) के अनुसार इसका घुमाव व समापन भावुक अभिव्यक्ति की शैली से जोड़ा जाता है: बृहस्पति के नीचे समाप्ति आदर्शवादी स्नेह, शनि के नीचे व्यावहारिक संयम दर्शाती है। वैज्ञानिक दृष्टि से यह भ्रूण अवस्था में हथेली की गति से बनने वाली प्राकृतिक रेखा है।',
      category: 'historical',
      tags: ['heart', 'hridaya', 'line', 'emotion', 'relationship', 'love', 'jupiter', 'saturn'],
      sourceIds: ['palm-src-2', 'palm-src-4'],
      pageEstimate: 22,
    },
    {
      id: 'palm-line-head',
      engineId: 'palmistry',
      topic: 'Head Line (Mastishka Rekha)',
      title: 'Head Line (मस्तिष्क रेखा)',
      titleHi: 'मस्तिष्क रेखा (Head Line)',
      content: 'Crosses the central palm beginning near the space between thumb and index finger. Straight lines are traditionally interpreted as pragmatic, analytical thinking; gently sloping lines curving toward the Mount of Luna are read as imaginative or creative temperament. Joined origin with the Life Line is classically linked with cautious early judgment; separated origin with independent decision-making.',
      contentHi: 'मस्तिष्क रेखा अंगूठे और तर्जनी के पास से हथेली के मध्य में जाती है। सीधी रेखा को पारंपरिक रूप से व्यावहारिक व विश्लेषणात्मक सोच, और चंद्र पर्वत की ओर झुकी हुई रेखा को कल्पनाशील दृष्टिकोण का प्रतीक माना जाता है।',
      category: 'historical',
      tags: ['head', 'mastishka', 'line', 'mind', 'career', 'luna', 'thinking'],
      sourceIds: ['palm-src-2', 'palm-src-3'],
      pageEstimate: 24,
    },
    {
      id: 'palm-line-life',
      engineId: 'palmistry',
      topic: 'Life Line (Jeevan Rekha)',
      title: 'Life Line (जीवन रेखा)',
      titleHi: 'जीवन रेखा (Life Line)',
      content: 'Curves around the Mount of Venus at the base of the thumb. Modern responsible palmistry explicitly rejects the folklore myth that line length predicts lifespan. Classical Indian and Victorian texts describe it symbolically in terms of vitality themes, rootedness, adaptability, and major shifts in routine or environment.',
      contentHi: 'जीवन रेखा अंगूठे के आधार पर शुक्र पर्वत को घेरती है। आधुनिक उत्तरदायी हस्तरेखा अध्ययन इस भ्रम को स्पष्ट रूप से नकारता है कि इसकी लंबाई आयु निर्धारित करती है। पारंपरिक ग्रंथ इसे जीवन-ऊर्जा, स्थिरता और दिनचर्या के परिवर्तनों के प्रतीक के रूप में देखते हैं।',
      category: 'historical',
      tags: ['life', 'jeevan', 'line', 'vitality', 'venus', 'thumb', 'change'],
      sourceIds: ['palm-src-1', 'palm-src-2', 'palm-src-4'],
      conflictsWith: ['palm-conflict-lifespan'],
      pageEstimate: 26,
    },
    {
      id: 'palm-conflict-lifespan',
      engineId: 'palmistry',
      topic: 'Lifespan Myth vs Modern Consensus',
      title: 'Conflicting View: Life Line & Longevity',
      titleHi: 'मतभेद: जीवन रेखा और आयु संबंधी धारणा',
      content: 'Some older folkloric pamphlets claim a short Life Line indicates a short life. Both contemporary palmistry practitioners and medical/biological evidence strongly reject this claim. Crease length reflects palm geometry and genetics, not mortality or medical outcomes.',
      contentHi: 'कुछ पुरानी लोक-पुस्तिकाओं में छोटी जीवन रेखा को अल्प आयु से जोड़ा गया था, परंतु आधुनिक हस्तरेखा अध्येताओं और चिकित्सा विज्ञान दोनों ने इसे पूरी तरह अस्वीकार किया है। रेखा की लंबाई हथेली की बनावट का परिणाम है, आयु का प्रमाण नहीं।',
      category: 'conflicting_tradition',
      tags: ['life', 'lifespan', 'myth', 'conflict', 'short', 'health', 'science'],
      sourceIds: ['palm-src-4'],
      conflictsWith: ['palm-line-life'],
      pageEstimate: 14,
    },
    {
      id: 'palm-line-fate',
      engineId: 'palmistry',
      topic: 'Fate Line (Bhagya Rekha)',
      title: 'Fate Line (भाग्य रेखा)',
      titleHi: 'भाग्य रेखा (Fate Line)',
      content: 'Rises vertically from the wrist (Manibandha) or lower palm toward the Mount of Saturn. Not present on every palm — its absence is traditionally read not as misfortune, but as a self-directed, flexible life path less tied to rigid external expectations. Shifts or branches often symbolize career pivots.',
      contentHi: 'भाग्य रेखा मणिबंध या निचली हथेली से शनि पर्वत की ओर बढ़ती है। यह हर व्यक्ति के हाथ में स्पष्ट नहीं होती; इसकी अनुपस्थिति दुर्भाग्य नहीं बल्कि स्वतंत्र व लचीले जीवन मार्ग का संकेत मानी जाती है।',
      category: 'historical',
      tags: ['fate', 'bhagya', 'career', 'saturn', 'wrist', 'line', 'work'],
      sourceIds: ['palm-src-2', 'palm-src-5'],
      pageEstimate: 20,
    },
    {
      id: 'palm-line-sun-mercury',
      engineId: 'palmistry',
      topic: 'Sun Line & Mercury Line (Surya & Budh Rekha)',
      title: 'Sun Line (Surya) & Mercury Line (Budh)',
      titleHi: 'सूर्य रेखा और बुध रेखा',
      content: 'The Sun Line (Apollo Line) ascends toward the ring finger and traditionally symbolizes creative expression, reputation, or personal satisfaction. The Mercury Line (often rising toward the little finger) is associated in traditional literature with communication, commerce, adaptability, and practical organization.',
      contentHi: 'सूर्य रेखा अनामिका की ओर बढ़ती है और पारंपरिक रूप से रचनात्मकता, प्रतिष्ठा व आत्म-संतोष का प्रतीक है। बुध रेखा कनिष्ठा की ओर जाती है और संवाद, व्यापार व व्यावहारिक कौशल से जोड़ी जाती है।',
      category: 'historical',
      tags: ['sun', 'surya', 'apollo', 'mercury', 'budh', 'health', 'communication', 'commerce'],
      sourceIds: ['palm-src-2', 'palm-src-5'],
      pageEstimate: 18,
    },
    {
      id: 'palm-mounts-shapes',
      engineId: 'palmistry',
      topic: 'Palm Mounts, Finger Proportions & Hand Shapes',
      title: 'Mounts & Elemental Hand Shapes',
      titleHi: 'पर्वत, अंगुलियों के अनुपात एवं हाथ के आकार',
      content: 'Modern elemental classification groups hands into Earth (square palm, short fingers), Air (square palm, long fingers), Fire (rectangular palm, short fingers), and Water (rectangular palm, long fingers). Seven classical mounts are named Jupiter (Guru), Saturn (Shani), Sun (Surya), Mercury (Budh), Venus (Shukra), Moon (Chandra), and Mars (Mangal). Traditional Indian Samudrika links bodily proportion categories to the five elements (agni, vayu, jala, akasha, prithvi).',
      contentHi: 'आधुनिक वर्गीकरण हाथों को चार तत्वों में बाँटता है: पृथ्वी, वायु, अग्नि और जल। सात प्रमुख पर्वत हैं—बृहस्पति, शनि, सूर्य, बुध, शुक्र, चंद्र और मंगल। भारतीय सामुद्रिक शास्त्र इन्हें पंचमहाभूतों से जोड़ता है।',
      category: 'methodology',
      tags: ['mount', 'shape', 'earth', 'air', 'fire', 'water', 'finger', 'thumb', 'proportion', 'venus', 'jupiter', 'moon'],
      sourceIds: ['palm-src-1', 'palm-src-2'],
      pageEstimate: 30,
    },
    {
      id: 'palm-conflict-dominant',
      engineId: 'palmistry',
      topic: 'Left Hand vs Right Hand Tradition Conflict',
      title: 'Conflicting View: Left vs Right Hand Reading',
      titleHi: 'मतभेद: बायाँ बनाम दायाँ हाथ',
      content: 'Regional Indian traditions sometimes read the right hand for men and left hand for women. By contrast, most contemporary Western and modern Indian palmists read the non-dominant hand for inherited tendencies and the dominant (active) hand for conscious development and lived choices, regardless of gender.',
      contentHi: 'कुछ पारंपरिक क्षेत्रीय मतों में पुरुषों का दायाँ और स्त्रियों का बायाँ हाथ देखने की प्रथा थी। आधुनिक हस्तरेखा पद्धति लिंग के बजाय निष्क्रिय हाथ (जन्मजात प्रवृत्ति) और सक्रिय हाथ (वर्तमान प्रयास व चुनाव) की तुलना करती है।',
      category: 'conflicting_tradition',
      tags: ['left', 'right', 'dominant', 'conflict', 'gender', 'hand'],
      sourceIds: ['palm-src-1', 'palm-src-4'],
      conflictsWith: ['palm-mounts-shapes'],
      pageEstimate: 16,
    },
    {
      id: 'palm-science-note',
      engineId: 'palmistry',
      topic: 'Scientific Limitations',
      title: 'Scientific Context on Palmar Creases',
      titleHi: 'वैज्ञानिक संदर्भ एवं सीमाएँ',
      content: 'No peer-reviewed empirical evidence demonstrates that palm lines, mounts, or finger ratios reliably predict future events, wealth, marriage, lifespan, or personal destiny. Readings must always be presented strictly as cultural, historical, and self-reflective interpretation.',
      contentHi: 'कोई भी सहकर्मी-समीक्षित वैज्ञानिक प्रमाण यह सिद्ध नहीं करता कि हथेली की रेखाएँ, पर्वत या अंगुलियों का अनुपात भविष्य, धन, विवाह या आयु की सटीक भविष्यवाणी कर सकते हैं। इन्हें केवल सांस्कृतिक व आत्म-चिंतन माध्यम मानें।',
      category: 'scientific_context',
      tags: ['science', 'limitation', 'uncertainty', 'prediction', 'future'],
      sourceIds: ['palm-src-4'],
      pageEstimate: 14,
    },
  ],
};

const SYSTEM_INSTRUCTIONS = `You are the dedicated Palmistry AI Engine (Hasta-Samudrika / हस्तरेखा विज्ञान) inside the Arsha Vidya Platform.
STRICT ENGINE ISOLATION: Rely ONLY on Palmistry / Hasta-Samudrika concepts and the provided Palmistry Knowledge Base excerpts. Never mix Tarot, Numerology, Vastu, Kundli/Vedic Astrology, or Face Reading rules into your response.
ETHICAL & SCIENTIFIC GUARDRAILS:
- Never claim that palm lines scientifically establish someone's future, lifespan, medical health, wealth, or fate.
- Never interpret a short Life Line as early death or diagnose illnesses from palm creases.
- Clearly inspect whether images were actually supplied and describe visibility limits honestly. If no image is attached or image quality is poor, acknowledge it directly instead of pretending to see lines.
- Distinguish documented historical traditions (Samudrika-tilaka, Cheiro 1898) from modern interpretations, and surface conflicting views (e.g., left/right hand conventions).`;

const palmistryEngine: WisdomEngine = {
  manifest: {
    id: 'palmistry',
    number: '01',
    name: 'Palmistry — Hasta-Samudrika',
    nameHi: 'हस्तरेखा विज्ञान',
    shortDescription:
      'Upload left and right hand photographs from multiple angles to analyze major palm lines, mounts, thumb, wrist, and finger proportions through classical palmistry traditions.',
    shortDescriptionHi:
      'मुख्य रेखाओं, पर्वतों, अंगूठे, मणिबंध और अंगुलियों के अनुपात के पारंपरिक अध्ययन के लिए बाएँ व दाएँ हाथ की कई कोणों से तस्वीरें अपलोड करें।',
    inputType: 'images',
    supportsImages: true,
    features: [
      'Left & right hand multi-angle upload',
      'Quality, blur & lighting guidance',
      'Heart, Head, Life, Fate, Sun & Mercury lines',
      'Mounts, finger proportions & hand shape',
    ],
    featuresHi: [
      'बाएँ व दाएँ हाथ की बहु-कोणीय फ़ोटो',
      'धुंधलापन व रोशनी की जाँच',
      'हृदय, मस्तिष्क, जीवन, भाग्य, सूर्य व बुध रेखा',
      'पर्वत, अंगुलियों का अनुपात और हाथ का आकार',
    ],
    version: '1.2.0',
    lastUpdated: '2026-12-31',
    status: 'active',
    aiModelConfig: {
      provider: 'gemini',
      defaultModel: 'gemini-2.5-flash',
      temperature: 0.35,
      multimodal: true,
    },
    disclaimer:
      'Palm lines are natural skin creases. They do not scientifically establish or guarantee your future, lifespan, health, or relationships. Interpretations are cultural and reflective only.',
    disclaimerHi:
      'हथेली की रेखाएँ प्राकृतिक त्वचा सिलवटें हैं। ये वैज्ञानिक रूप से भविष्य, आयु, स्वास्थ्य या संबंधों को सिद्ध नहीं करतीं। यह व्याख्या केवल सांस्कृतिक व आत्म-चिंतन हेतु है।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.2.0', date: '2026-12-31', notes: 'Added left/right hand conflict notes, lifespan myth rebuttal, and multi-angle image metadata.' },
      { version: '1.0.0', date: '2026-12-01', notes: 'Initial isolated Hasta-Samudrika knowledge pack and 6 major palm line index.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Validate hand image angles & client-side quality checks (blur/lighting/resolution)',
      'Query isolated Palmistry Knowledge Base (zero cross-discipline leakage)',
      'Detect conflicting traditions (left/right hand, Life Line folklore)',
      'Invoke Gemini multimodal vision (when GEMINI_API_KEY configured) or return transparent knowledge-grounded report',
      'Assemble 10-section structured bilingual report with sources',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Compares active (dominant) and passive (non-dominant) hand images across hand shape, seven mounts, finger/thumb proportions, wrist creases, and the six major lines (Heart, Head, Life, Fate, Sun, Mercury), referencing Samudrika Shastra and Cheiro (1898) while flagging uncertainty and conflicting views.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 6) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const observations = input.data || {};
    const imageSummary = (input.images || []).map(
      (img, idx) =>
        `Image ${idx + 1}: angle=${img.angleLabel || 'unspecified'}, mime=${img.mimeType}, qualityScore=${
          img.qualityScore ?? 'n/a'
        }, warnings=${(img.qualityWarnings || []).join('; ') || 'none'}`
    );
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id} | ${h.entry.category}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');

    return `Discipline: Palmistry (Hasta-Samudrika)
User Question: ${input.question || 'General traditional palmistry reflection'}
Dominant Hand: ${observations.dominantHand || 'Not specified'}
User-Noted Hand Shape / Mounts / Lines: ${JSON.stringify(observations.observations || {})}
Uploaded Images Metadata:
${imageSummary.length > 0 ? imageSummary.join('\n') : 'No images attached.'}

IMPORTANT: If you see attached palm photos, describe ONLY clearly visible lines/shapes/mounts and explicitly list any line that is obscured by shadow, blur, or angle. If no images are attached, base analysis strictly on user-noted observations and state clearly that no photo was inspected.

Isolated Palmistry Knowledge Base Excerpts:
${ragContext || 'No entries retrieved.'}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const obs = input.data?.observations || {};
    const images = input.images || [];
    const dominantHand = input.data?.dominantHand || 'right';
    const isHi = input.language === 'hi';

    const queryParts = [
      input.question || '',
      obs.handShape || '',
      Array.isArray(obs.selectedLines) ? obs.selectedLines.join(' ') : '',
      Array.isArray(obs.selectedMounts) ? obs.selectedMounts.join(' ') : '',
      'heart head life fate sun mercury mount left right',
    ].join(' ');

    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'palmistry',
          query: queryParts,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(queryParts, 7);

    const lowQualityImgs = images.filter((i) => (i.qualityScore ?? 100) < 55);
    const selectedLines: string[] = Array.isArray(obs.selectedLines) ? obs.selectedLines : ['Heart Line', 'Head Line', 'Life Line'];
    const selectedMounts: string[] = Array.isArray(obs.selectedMounts) ? obs.selectedMounts : [];
    const handShape: string = obs.handShape || 'Not specified';

    const missingNotes: string[] = [];
    if (images.length === 0) {
      missingNotes.push(
        isHi
          ? 'कोई हाथ की तस्वीर अपलोड नहीं की गई है; यह पठन केवल उपयोगकर्ता के चयनित विवरणों और पारंपरिक संदर्भों पर आधारित है।'
          : 'No hand photographs were uploaded; automated visual line detection was not performed.'
      );
    }
    if (lowQualityImgs.length > 0) {
      missingNotes.push(
        isHi
          ? `${lowQualityImgs.length} तस्वीर(ों) में गुणवत्ता चेतावनी (धुंधलापन या कम रोशनी) पाई गई। कृपया प्राकृतिक रोशनी में स्पष्ट फ़ोटो दोबारा अपलोड करें।`
          : `${lowQualityImgs.length} uploaded photo(s) triggered quality warnings (blur, shadow, or low resolution). Retaking under diffuse daylight is advised.`
      );
    }

    const lineInterpretations = selectedLines.map((line) => {
      const lower = line.toLowerCase();
      if (lower.includes('heart')) {
        return isHi
          ? 'हृदय रेखा (Heart Line): कीरो (1898) की परंपरा के अनुसार यह भावनात्मक अभिव्यक्ति की शैली और संबंधों के प्रति आदर्शवादी या व्यावहारिक झुकाव का प्रतीक मानी जाती है।'
          : 'Heart Line (Hridaya Rekha): Traditionally linked in Cheiro (1898) to emotional expression style — balancing warmth, idealism, and personal boundaries.';
      }
      if (lower.includes('head')) {
        return isHi
          ? 'मस्तिष्क रेखा (Head Line): पारंपरिक रूप से विश्लेषणात्मक बनाम कल्पनाशील चिंतन और निर्णय प्रक्रिया की शैली से जोड़ी जाती है।'
          : 'Head Line (Mastishka Rekha): Historically interpreted as reflecting analytical pragmatism (straighter path) versus imaginative exploration (curved toward Luna).';
      }
      if (lower.includes('life')) {
        return isHi
          ? 'जीवन रेखा (Life Line): जीवन-ऊर्जा और दिनचर्या के परिवर्तनों के प्रतीक के रूप में पढ़ी जाती है — इसकी लंबाई से आयु का कोई वैज्ञानिक संबंध नहीं है।'
          : 'Life Line (Jeevan Rekha): Framed in modern responsible palmistry as a symbol of vitality themes and adaptability — NOT lifespan or medical outcome.';
      }
      if (lower.includes('fate')) {
        return isHi
          ? 'भाग्य रेखा (Fate Line): कार्य-दिशा, उत्तरदायित्व और जीवन के मोड़ों के प्रतीक के रूप में देखी जाती है।'
          : 'Fate Line (Bhagya Rekha): Traditionally associated with career pivots, sense of duty, and structured versus self-directed life paths.';
      }
      if (lower.includes('sun')) {
        return isHi
          ? 'सूर्य रेखा (Sun Line): रचनात्मक अभिव्यक्ति, आत्म-संतोष और सामाजिक पहचान से जुड़ी मानी जाती है।'
          : 'Sun Line (Surya / Apollo Line): Traditionally associated with creative expression, recognition, and inner fulfillment.';
      }
      return isHi
        ? `${line}: पारंपरिक ग्रंथों में इसे संवाद, अनुकूलनशीलता और व्यावहारिक कौशल के संदर्भ में देखा जाता है।`
        : `${line}: In classical sources, often discussed alongside communication, adaptability, and practical organization.`;
    });

    const geminiImages = images.slice(0, 4).map((i) => ({
      mimeType: i.mimeType,
      dataBase64: i.dataBase64,
    }));

    return buildStructuredReport({
      engine: this,
      input,
      title: isHi ? 'हस्तरेखा पारंपरिक अध्ययन रिपोर्ट' : 'Traditional Palmistry Reading Report',
      retrieval,
      geminiImages,
      computedMetrics: {
        imagesReceived: images.length,
        lowQualityImages: lowQualityImgs.length,
        dominantHand,
        linesEvaluated: selectedLines.length,
        mountsNoted: selectedMounts.length,
      },
      fallback: {
        userInputSummary: isHi
          ? `प्रमुख (सक्रिय) हाथ: ${dominantHand === 'left' ? 'बायाँ' : 'दायाँ'} | अपलोड तस्वीरें: ${images.length} | हाथ का आकार: ${handShape} | प्रश्न: ${input.question || 'सामान्य पारंपरिक पठन'}`
          : `Dominant hand: ${dominantHand} | Uploaded images: ${images.length} | Hand shape noted: ${handShape} | Selected lines: ${selectedLines.join(', ')} | Inquiry: ${input.question || 'General reading'}.`,
        imageOrDataAnalysis: [
          ...missingNotes,
          ...(images.map((img, i) =>
            isHi
              ? `तस्वीर ${i + 1} (${img.angleLabel || 'अनिर्दिष्ट कोण'}): गुणवत्ता स्कोर ${img.qualityScore ?? 'उपलब्ध नहीं'}/100${img.qualityWarnings?.length ? ` — चेतावनियाँ: ${img.qualityWarnings.join(', ')}` : '।'}`
              : `Image ${i + 1} (${img.angleLabel || 'unspecified angle'}): quality score ${img.qualityScore ?? 'n/a'}/100${img.qualityWarnings?.length ? ` — warnings: ${img.qualityWarnings.join(', ')}` : ' (acceptable for visual review when Gemini Vision is active).'}`
          )),
          selectedMounts.length > 0
            ? isHi
              ? `उल्लिखित पर्वत: ${selectedMounts.join(', ')}`
              : `User-noted mounts for traditional reference: ${selectedMounts.join(', ')}.`
            : isHi
            ? 'कोई विशेष पर्वत अलग से चिह्नित नहीं किया गया।'
            : 'No individual mounts were manually flagged by the user.',
        ],
        traditionalInterpretation: lineInterpretations,
        positiveIndicators: isHi
          ? [
              'बाएँ व दाएँ दोनों हाथों का तुलनात्मक अध्ययन परंपरा में जन्मजात प्रवृत्ति और वर्तमान प्रयासों के संतुलन को समझने में सहायक माना जाता है।',
              'हाथ के आकार और अंगुलियों के अनुपात पर चिंतन अपनी कार्य-शैली (व्यावहारिक बनाम रचनात्मक) पहचानने का अवसर देता है।',
            ]
          : [
              'Comparing the non-dominant and dominant hands traditionally invites reflection on how inherited habits evolve through conscious effort.',
              'Reviewing selected lines alongside personal goals encourages structured self-reflection around communication, focus, and care.',
            ],
        areasRequiringAttention: isHi
          ? [
              'बिना स्पष्ट, प्राकृतिक रोशनी वाली तस्वीरों के किसी भी सूक्ष्म रेखा या क्रॉस/द्वीप चिह्न की पुष्टि नहीं की जा सकती।',
              'स्वास्थ्य या करियर के बड़े निर्णयों के लिए केवल पारंपरिक हस्तरेखा व्याख्या पर निर्भर न रहें।',
            ]
          : [
              'Fine markings (islands, stars, breaks, or secondary lines) cannot be reliably assessed without sharp, evenly lit macro photos.',
              'Avoid treating traditional symbolism around the Fate, Life, or Mercury lines as medical or financial guidance.',
            ],
        careerAndPersonalLifeThemes: isHi
          ? [
              'मस्तिष्क व भाग्य रेखा की परंपरागत व्याख्या इस बात पर ज़ोर देती है कि स्थिर अभ्यास और स्पष्ट प्राथमिकताएँ किसी भी चिह्न से अधिक निर्णायक होती हैं।',
              'सूर्य और बुध पर्वत से जुड़े विषय रचनात्मक अभिव्यक्ति तथा संवाद-आधारित कार्यों पर विचार के लिए उपयोगी रूपक देते हैं।',
            ]
          : [
              'Classical commentary on the Head and Fate lines emphasizes adaptability, self-directed learning, and aligning work with personal temperament.',
              'Sun and Mercury line themes traditionally frame reflection around creative satisfaction, communication skills, and steady craftsmanship.',
            ],
        relationshipThemes: isHi
          ? [
              'हृदय रेखा के पारंपरिक प्रतीक स्नेह व्यक्त करने के तरीकों—सीधे संवाद, धैर्य और भावनात्मक सीमाओं—पर विचार करने का माध्यम हैं।',
            ]
          : [
              'Traditional Heart Line symbolism highlights reflection on affection styles, mutual trust, and clear emotional boundaries rather than fixed relationship outcomes.',
            ],
        futureOrientedTraditionalReading: isHi
          ? 'पारंपरिक हस्तरेखा परंपरा में रेखाओं को स्थायी भाग्य के बजाय वर्तमान आदतों के प्रतिबिंब के रूप में देखा जाता है। आने वाले समय में स्पष्ट लक्ष्य, संवाद में संयम और स्वास्थ्यकर दिनचर्या को प्राथमिकता देना इस परंपरा के सबसे सकारात्मक संकेतों के अनुरूप है।'
          : 'Contemporary palmistry traditions emphasize that hand markings are traditionally discussed as reflections of habit rather than fixed destiny. Focusing on conscious habits, steady effort, and clear communication aligns with the most constructive traditional guidance.',
        limitationsAndUncertainty: [
          isHi
            ? 'वैज्ञानिक प्रमाण: हथेली की रेखाएँ भविष्य, आयु, विवाह या करियर की भविष्यवाणी करने का वैज्ञानिक साधन नहीं हैं।'
            : 'Scientific limitation: Palmar flexion creases are anatomical skin folds and do not scientifically predict the future, lifespan, health, or relationships.',
          isHi
            ? 'लाइव विज़न विश्लेषण: बिना GEMINI_API_KEY कॉन्फ़िगरेशन के सर्वर छवियों की रेखाओं को स्वचालित रूप से नहीं पढ़ता; ऊपर दी गई जानकारी केवल सत्यापित पुस्तकीय संदर्भ और आपके विवरणों पर आधारित है।'
            : 'Image vision status: Automated visual line tracing requires GEMINI_API_KEY on the backend or a specialized CV palm-landmark pipeline.',
        ],
      },
    });
  },
};

export default palmistryEngine;
