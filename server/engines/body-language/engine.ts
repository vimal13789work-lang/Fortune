import type { EngineKnowledgePack, EngineRunInput, RetrievalResult, StructuredReport, WisdomEngine } from '../types.js';
import { computePackSha256, computePackSizeBytes, retrieveFromPack } from '../shared/rag.js';
import { buildStructuredReport } from '../shared/reportBuilder.js';

const KNOWLEDGE_PACK: EngineKnowledgePack = {
  engineId: 'body-language',
  engineName: 'Body Language Analysis',
  version: '1.1.0',
  lastUpdated: '2026-12-31',
  historicalOriginSummary:
    'Empirical nonverbal communication research developed in the late 20th century through pioneers such as Albert Mehrabian (1967–1971), Paul Ekman (Facial Action Coding System, 1972), and Bella DePaulo et al.\'s landmark 2003 meta-analysis in Psychological Bulletin showing that single nonverbal cues rarely reveal deception reliably (median effect size d ≈ 0.10).',
  historicalOriginSummaryHi:
    'ग़ैर-मौखिक संवाद (बॉडी लैंग्वेज) का आधुनिक शोध अल्बर्ट मेहराबियन (1967–1971), पॉल एकमैन (1972) और बेला डीपॉलो (2003) के मेटा-विश्लेषण पर आधारित है। शोध सिद्ध करते हैं कि अकेले किसी मुद्रा या संकेत से झूठ या मन की छिपी बात निश्चित रूप से नहीं पकड़ी जा सकती।',
  indexedDocuments: 6,
  pagesProcessed: 148,
  sources: [
    {
      id: 'bl-src-1',
      title: 'Cues to Deception (Meta-Analysis of 158 Cues)',
      author: 'Bella M. DePaulo, James J. Lindsay, Brian E. Malone et al.',
      publication: 'Psychological Bulletin (APA), 129(1), 74–118',
      year: '2003',
      url: 'https://www.researchgate.net/publication/10927264_Cues_to_Deception',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Landmark peer-reviewed meta-analysis demonstrating median d ≈ 0.10 across nonverbal deception cues',
    },
    {
      id: 'bl-src-2',
      title: 'Misconceptions About Nonverbal Cues to Deception',
      author: 'Aldert Vrij & Ronald P. Fisher (PMC / NIH Archive)',
      publication: 'PubMed Central (PMC7667016)',
      year: '2020',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7667016/',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Peer-reviewed review refuting myths like gaze aversion or fidgeting reliably indicating lies',
    },
    {
      id: 'bl-src-3',
      title: 'Nonverbal Communication from the Other Side (citing Mehrabian 1968)',
      author: 'San Diego Law Review Archive',
      publication: 'University of San Diego Digital Repository',
      year: '1968',
      url: 'https://digital.sandiego.edu/cgi/viewcontent.cgi?article=1381&context=sdlr',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Contextualizes Mehrabian\'s narrow 7/38/55 formula (applicable only to ambiguous feelings/attitudes, not all speech)',
    },
    {
      id: 'bl-src-4',
      title: 'Nonverbal cues to deception: insights from a mock crime scenario',
      author: 'Frontiers / PMC Archive',
      publication: 'PubMed Central (PMC10884279)',
      year: '2024',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10884279/',
      tradition: 'academic',
      verificationStatus: 'verified_url',
      historicalOrigin: 'Confirms "no Pinocchio\'s nose" — individual differences, culture, and cognitive load confound cue reading',
    },
  ],
  entries: [
    {
      id: 'bl-posture',
      engineId: 'body-language',
      topic: 'Open vs Closed Posture',
      title: 'Posture & Multiple Alternative Explanations',
      titleHi: 'शारीरिक मुद्रा (Posture) और वैकल्पिक कारण',
      content: 'Crossed arms, hunched shoulders, or leaning back are often labeled "defensive" in pop psychology. However, empirical communication studies emphasize alternative explanations: cold room temperature, chair ergonomics, back fatigue, comfort habit, cultural politeness, or deep concentration.',
      contentHi: 'हाथ बाँधकर बैठना या पीछे झुकना अक्सर "रक्षात्मक" बताया जाता है, लेकिन इसके कई सामान्य कारण हो सकते हैं—जैसे कमरे की ठंड, कुर्सी की असुविधा, थकान, आदत, सांस्कृतिक शिष्टाचार या गहरा ध्यान।',
      category: 'methodology',
      tags: ['posture', 'arms', 'crossed', 'leaning', 'shoulders', 'open', 'closed'],
      sourceIds: ['bl-src-2', 'bl-src-4'],
      pageEstimate: 32,
    },
    {
      id: 'bl-eye-gaze',
      engineId: 'body-language',
      topic: 'Eye Contact & Gaze Aversion Myths',
      title: 'Gaze Aversion Does Not Prove Deception',
      titleHi: 'नज़र चुराना झूठ का प्रमाण नहीं है',
      content: 'Meta-analytic findings (DePaulo et al., 2003) and deception reviews (PMC7667016) refute the widespread myth that looking away signals lying. Gaze changes occur with cognitive recall, shyness, neurodivergence (e.g., autism), cultural norms of respect, or sensory distraction.',
      contentHi: 'डीपॉलो (2003) और NIH शोध सिद्ध करते हैं कि नज़र न मिलाना झूठ का संकेत नहीं है। यह किसी बात को याद करने, संकोच, सांस्कृतिक सम्मान या मानसिक एकाग्रता के कारण भी होता है।',
      category: 'scientific_context',
      tags: ['eye', 'gaze', 'contact', 'deception', 'lie', 'myth', 'culture'],
      sourceIds: ['bl-src-1', 'bl-src-2'],
      conflictsWith: ['bl-mehrabian-myth'],
      pageEstimate: 34,
    },
    {
      id: 'bl-gestures',
      engineId: 'body-language',
      topic: 'Illustrators & Self-Adaptor Gestures',
      title: 'Hand Gestures, Fidgeting & Self-Touch',
      titleHi: 'हाथ के इशारे एवं आत्म-स्पर्श (Self-Adaptors)',
      content: 'Self-adaptors (touching face, adjusting sleeves, tapping fingers) frequently reflect self-soothing, dry skin, caffeine, impatience, or cognitive load — not hidden motives. Illustrators (expressive hand movements synchronized with speech) tend to vary widely by cultural background and individual baseline.',
      contentHi: 'चेहरा छूना, उँगलियाँ थपथपाना या कपड़े ठीक करना सामान्यतः बेचैनी, थकान, आदत या ध्यान के संकेतक हो सकते हैं—छिपे इरादों के नहीं। हाथ से बात करने की शैली संस्कृति व व्यक्ति के अनुसार भिन्न होती है।',
      category: 'methodology',
      tags: ['gesture', 'hands', 'fidget', 'self-touch', 'adaptor', 'movement'],
      sourceIds: ['bl-src-1', 'bl-src-4'],
      pageEstimate: 30,
    },
    {
      id: 'bl-mehrabian-myth',
      engineId: 'body-language',
      topic: 'Mehrabian 7-38-55 Rule Misapplication',
      title: 'Conflicting Context: Mehrabian\'s 93% Rule',
      titleHi: 'मतभेद एवं संदर्भ: मेहराबियन का 7-38-55 नियम',
      content: 'Popular training manuals often claim "93% of all communication is nonverbal." This overgeneralizes Albert Mehrabian\'s narrow 1967–1968 experiments, which only measured single-word tone/facial congruency when expressing liking or feelings in ambiguous laboratory tasks.',
      contentHi: 'कई लोकप्रिय पुस्तकें दावा करती हैं कि "93% संवाद ग़ैर-मौखिक है"। यह मेहराबियन के 1967–68 के सीमित प्रयोगशाला प्रयोगों का अति-सामान्यीकरण है, जो केवल भावनात्मक पसंद व्यक्त करने के विशेष संदर्भ में किए गए थे।',
      category: 'conflicting_tradition',
      tags: ['mehrabian', '93%', '55%', '38%', 'conflict', 'context', 'myth'],
      sourceIds: ['bl-src-3'],
      conflictsWith: ['bl-eye-gaze'],
      pageEstimate: 26,
    },
    {
      id: 'bl-baseline',
      engineId: 'body-language',
      topic: 'Contextual Baseline Requirement',
      title: 'Why Single Snapshots Cannot Read Intent',
      titleHi: 'एकल तस्वीर से इरादा क्यों नहीं पढ़ा जा सकता',
      content: 'Reliable communication observation compares an individual\'s behavior against their own relaxed baseline across multiple situations — and even then yields hypotheses to verify through direct, respectful verbal conversation.',
      contentHi: 'विश्वसनीय अवलोकन के लिए व्यक्ति की सामान्य (बेसलाइन) शैली को कई स्थितियों में समझना आवश्यक है। उसके बाद भी किसी निष्कर्ष की पुष्टि केवल स्पष्ट और सम्मानजनक संवाद से ही हो सकती है।',
      category: 'scientific_context',
      tags: ['baseline', 'photo', 'video', 'intent', 'context', 'verification'],
      sourceIds: ['bl-src-2', 'bl-src-4'],
      pageEstimate: 26,
    },
  ],
};

const SYSTEM_INSTRUCTIONS = `You are the dedicated Body Language Analysis Engine inside the Arsha Vidya Platform.
STRICT ENGINE ISOLATION: Rely ONLY on evidence-based nonverbal communication research and this engine's knowledge base. Do NOT invoke Palmistry, Samudrik Shastra, Tarot, Numerology, or Astrology.
MANDATORY ETHICAL & SCIENTIFIC RULES:
- NEVER claim that body language can reliably reveal hidden thoughts, deception, lies, guilt, loyalty, or someone's true intentions.
- For EVERY observed posture, gesture, or movement, always present MULTIPLE alternative explanations (e.g., comfort, fatigue, temperature, habit, culture, neurodivergence, cognitive load).
- Explicitly emphasize that single images lack baseline and temporal context.`;

const bodyLanguageEngine: WisdomEngine = {
  manifest: {
    id: 'body-language',
    number: '04',
    name: 'Body Language Analysis',
    nameHi: 'शारीरिक भाषा विश्लेषण',
    shortDescription:
      'Analyze observable posture, gestures, and interaction patterns from images or video frames with multiple alternative explanations and empirical context.',
    shortDescriptionHi:
      'तस्वीरों या वीडियो फ़्रेम से दिखाई देने वाली मुद्राओं, इशारों और संवाद पैटर्न का विश्लेषण करें — प्रत्येक संकेत के अनेक संभावित वैकल्पिक कारणों सहित।',
    inputType: 'images_or_video_frames',
    supportsImages: true,
    features: [
      'Image & video-frame upload support',
      'Posture, gesture & interaction patterns',
      'Mandatory alternative explanations',
      'APA deception-myth rebuttal context',
    ],
    featuresHi: [
      'इमेज व वीडियो-फ़्रेम अपलोड',
      'मुद्रा, इशारे और संवाद पैटर्न',
      'हर संकेत के वैकल्पिक कारण',
      'वैज्ञानिक शोध आधारित सीमाएँ',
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
      'Body language cannot reliably detect deception, hidden thoughts, guilt, or true intentions. Every visible cue has multiple everyday explanations (comfort, culture, temperature, fatigue, habit).',
    disclaimerHi:
      'शारीरिक भाषा से झूठ, छिपे विचार या किसी व्यक्ति के वास्तविक इरादों का विश्वसनीय पता नहीं लगाया जा सकता। हर संकेत के अनेक सामान्य कारण (सुविधा, संस्कृति, थकान, आदत आदि) हो सकते हैं।',
    libraryStats: {
      sourceCount: KNOWLEDGE_PACK.sources.length,
      indexedDocuments: KNOWLEDGE_PACK.indexedDocuments,
      pagesProcessed: KNOWLEDGE_PACK.pagesProcessed,
      verificationStatus: 'verified_urls_and_bib',
      downloadSizeBytes: computePackSizeBytes(KNOWLEDGE_PACK),
      sha256: computePackSha256(KNOWLEDGE_PACK),
    },
    updateHistory: [
      { version: '1.1.0', date: '2026-12-31', notes: 'Added DePaulo (2003), PMC7667016, and PMC10884279 citations plus mandatory alternative-explanation framing.' },
    ],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: [
      'Accept image or extracted video keyframe(s) + observed cues checklist',
      'Retrieve isolated nonverbal communication research library',
      'Generate hypothesis-based interpretations with ≥2 alternative causes each',
      'Flag missing baseline & deception-detection limitations',
    ],
  },
  systemInstructions: SYSTEM_INSTRUCTIONS,
  interpretationMethodology:
    'Documents strictly observable physical configurations (posture openness, hand gestures, leaning, pacing, gaze context) and pairs each cue with competing everyday explanations grounded in peer-reviewed nonverbal communication research.',
  getKnowledgePack: () => KNOWLEDGE_PACK,
  retrieve: (query, limit = 6) => retrieveFromPack(KNOWLEDGE_PACK, query, limit),
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult) {
    const cues: string[] = Array.isArray(input.data?.observedCues) ? input.data.observedCues : [];
    const context = input.data?.setting || 'unspecified context';
    const ragContext = retrieval.hits
      .map((h) => `[${h.entry.id}] ${h.entry.title}: ${h.entry.content}`)
      .join('\n\n');
    return `Discipline: Evidence-Based Body Language Analysis
Setting / Context: ${context}
User-Observed Cues: ${cues.join(', ') || 'None specified'}
Notes / Question: ${input.question || 'General communication reflection'}
Images/Video Frames Attached: ${(input.images || []).length}
CRITICAL: Never claim deception, lying, guilt, or hidden thoughts. Offer multiple alternative explanations for every cue.

Isolated Body Language Research Library:
${ragContext}`;
  },
  async run(input: EngineRunInput): Promise<StructuredReport> {
    const isHi = input.language === 'hi';
    const cues: string[] = Array.isArray(input.data?.observedCues) ? input.data.observedCues : [];
    const setting: string = input.data?.setting || (isHi ? 'सामान्य संवाद' : 'General conversation');
    const images = input.images || [];
    const query = [cues.join(' '), setting, input.question || '', 'posture gesture gaze baseline deception'].join(' ');

    const retrieval = input.simulateKnowledgeFailure
      ? {
          engineId: 'body-language',
          query,
          hits: [],
          conflictsDetected: [],
          sourcesUsed: [],
          status: 'error' as const,
          errorMessage: 'Simulated knowledge base retrieval failure.',
        }
      : this.retrieve(query, 6);

    const cueExplanations =
      cues.length > 0
        ? cues.map((cue) => {
            const l = cue.toLowerCase();
            if (l.includes('arm') || l.includes('cross')) {
              return isHi
                ? `${cue}: संभावित व्याख्याएँ — (1) ठंडक या आरामदायक मुद्रा, (2) कुर्सी पर हाथ टिकाने की सुविधा, (3) गहरा चिंतन, या (4) हल्की झिझक। किसी भी स्थिति में यह सीधे अस्वीकृति का प्रमाण नहीं।`
                : `${cue}: Possible interpretations — (1) physical comfort or cold temperature, (2) lack of armrests, (3) focused listening, or (4) momentary hesitation. Never proof of defensiveness alone.`;
            }
            if (l.includes('eye') || l.includes('gaze')) {
              return isHi
                ? `${cue}: संभावित व्याख्याएँ — (1) किसी बात को याद करने की मानसिक प्रक्रिया, (2) सांस्कृतिक सम्मान/विनम्रता, (3) संकोच, या (4) ध्यान भटकना। शोध (DePaulo et al., 2003) इसे झूठ का प्रमाण नहीं मानते।`
                : `${cue}: Possible interpretations — (1) memory recall load, (2) cultural norms of politeness, (3) shyness or neurodivergence, or (4) visual distraction. Not a reliable cue to deception (DePaulo et al., 2003).`;
            }
            if (l.includes('lean') || l.includes('posture')) {
              return isHi
                ? `${cue}: संभावित व्याख्याएँ — (1) कमर/पीठ की सुविधा, (2) थकान या विश्राम की मुद्रा, (3) बातचीत में रुचि, या (4) व्यक्तिगत दूरी का समायोजन।`
                : `${cue}: Possible interpretations — (1) ergonomic back comfort, (2) fatigue or relaxation, (3) conversational pacing, or (4) personal-space preference.`;
            }
            return isHi
              ? `${cue}: इसके अनेक सामान्य कारण हो सकते हैं—व्यक्तिगत आदत, संदर्भ (${setting}), थकान, मानसिक भार या तात्कालिक भावनात्मक स्थिति।`
              : `${cue}: Multiple everyday explanations apply — individual baseline habit, setting (${setting}), fatigue, cognitive load, or momentary comfort.`;
          })
        : [
            isHi
              ? 'कोई विशेष मुद्रा/इशारा चयनित नहीं किया गया। अधिक सार्थक विश्लेषण के लिए संदर्भ व दिखाई देने वाले व्यवहार जोड़ें।'
              : 'No specific observable cues were selected. Add setting details and concrete observations (or upload clear images/video frames) to compare competing interpretations.',
          ];

    return buildStructuredReport({
      engine: this,
      input,
      title: isHi ? 'शारीरिक भाषा अवलोकन रिपोर्ट' : 'Body Language Observation Report',
      retrieval,
      geminiImages: images.slice(0, 4).map((i) => ({ mimeType: i.mimeType, dataBase64: i.dataBase64 })),
      computedMetrics: {
        imagesOrFramesReceived: images.length,
        cuesEvaluated: cues.length,
        deceptionClaimMade: false,
      },
      fallback: {
        userInputSummary: isHi
          ? `संदर्भ: ${setting} | संलग्न फ़ाइलें/फ़्रेम: ${images.length} | चिह्नित संकेत: ${cues.join(', ') || 'कोई नहीं'}`
          : `Context: ${setting} | Attached images/video frames: ${images.length} | Observed cues: ${cues.join(', ') || 'None specified'}.`,
        imageOrDataAnalysis: [
          images.length > 0
            ? isHi
              ? `${images.length} दृश्य फ़ाइलें प्राप्त हुईं। ध्यान दें कि स्थिर तस्वीरों में समय के साथ व्यवहार में होने वाला बदलाव (बेसलाइन) नहीं दिखता।`
              : `${images.length} visual file(s)/frame(s) received. Note that static images omit vocal tone, timeline, and baseline behavior.`
            : isHi
            ? 'कोई छवि या वीडियो फ़्रेम संलग्न नहीं किया गया।'
            : 'No image or video frames attached; analysis uses selected cue notes only.',
        ],
        traditionalInterpretation: cueExplanations,
        positiveIndicators: isHi
          ? [
              'वैकल्पिक कारणों पर विचार करने से गलत धारणाएँ कम होती हैं और संवाद में सहानुभूति बढ़ती है।',
              'सीधे प्रश्न पूछना और सामने वाले की बात ध्यान से सुनना किसी भी संकेत-अनुमान से कहीं अधिक विश्वसनीय है।',
            ]
          : [
              'Listing alternative explanations reduces confirmation bias during interpersonal conversations.',
              'Comparing behavior against context and checking in verbally supports clearer, more respectful communication.',
            ],
        areasRequiringAttention: isHi
          ? [
              'एकल संकेत (जैसे नज़र हटाना या हाथ बाँधना) को कभी भी धोखे या झूठ के सबूत के रूप में न मानें।',
              'सांस्कृतिक विविधता, स्वास्थ्य स्थिति और तंत्रिका-विविधता (neurodivergence) शारीरिक भाषा को गहराई से प्रभावित करते हैं।',
            ]
          : [
              'Avoid treating any isolated cue as a "tell" for lying, anxiety, or hostility.',
              'Remember cultural differences, physical discomfort, and neurodivergence heavily shape resting posture and eye contact.',
            ],
        careerAndPersonalLifeThemes: isHi
          ? 'कार्यस्थल और साक्षात्कार में आरामदायक, स्पष्ट मुद्रा और सक्रिय सुनने की आदतें संवाद को सहज बनाती हैं — परंतु किसी सहकर्मी की मंशा केवल उसकी मुद्रा से तय न करें।'
          : 'In meetings or interviews, open pacing and attentive listening improve mutual clarity — avoid judging colleagues\' intent from isolated posture snapshots.',
        relationshipThemes: isHi
          ? 'निजी संबंधों में स्पष्ट और सम्मानजनक मौखिक संवाद ही भावनाओं को समझने का विश्वसनीय रास्ता है।'
          : 'Direct, empathetic verbal check-ins are far more accurate than silently decoding a partner\'s or friend\'s gestures.',
        futureOrientedTraditionalReading: isHi
          ? 'यह विश्लेषण कोई भविष्यवाणी नहीं करता; अगली बातचीत में अनुमान लगाने के बजाय खुले प्रश्न पूछने और दोनों पक्षों की सहजता पर ध्यान देने की सलाह दी जाती है।'
          : 'This engine does not predict future behavior. Use these notes simply as prompts for open, curiosity-led communication in future interactions.',
        limitationsAndUncertainty: [
          isHi
            ? 'वैज्ञानिक सीमा (DePaulo et al., 2003; PMC7667016): शारीरिक भाषा से झूठ, छिपे विचार या वास्तविक इरादों का विश्वसनीय निर्धारण नहीं हो सकता।'
            : 'Empirical limit (DePaulo et al., 2003; PMC7667016): No nonverbal cue reliably detects deception, hidden thoughts, or true intentions (median d ≈ 0.10).',
          isHi
            ? 'मेहराबियन के 7-38-55 प्रतिशत को हर बातचीत पर लागू करना शोध का अति-सरलीकरण है।'
            : 'Popular claims that "93% of all communication is nonverbal" overgeneralize Mehrabian\'s narrow 1967–1968 experiments.',
        ],
      },
    });
  },
};

export default bodyLanguageEngine;
