export interface TarotCard {
  id: string;
  number: number;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  rank?: string;
  name: string;
  nameHi: string;
  symbol: string;
  element: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  uprightMeaningHi: string;
  reversedMeaningHi: string;
}

const MAJOR_ARCANA: TarotCard[] = [
  {
    id: 'major-0', number: 0, arcana: 'major', name: 'The Fool', nameHi: 'द फूल (आरंभ)', symbol: '✦', element: 'Air',
    uprightKeywords: ['new beginnings', 'spontaneity', 'curiosity', 'trust'],
    reversedKeywords: ['hesitation', 'recklessness', 'unexamined risk'],
    uprightMeaning: 'Traditionally represents stepping onto an unmapped path with openness, curiosity, and readiness to learn.',
    reversedMeaning: 'In Waite-inspired tradition, reversed placement warns against impulsive leaps or hesitating due to excessive doubt.',
    uprightMeaningHi: 'पारंपरिक रूप से यह खुले मन, जिज्ञासा और नए अनुभवों की शुरुआत का प्रतीक है।',
    reversedMeaningHi: 'उल्टा आने पर यह जल्दबाजी या बिना सोचे-समझे जोखिम लेने से बचने की सलाह देता है।',
  },
  {
    id: 'major-1', number: 1, arcana: 'major', name: 'The Magician', nameHi: 'द मैजिशियन (जादूगर)', symbol: '∞', element: 'Air / Mercury',
    uprightKeywords: ['skill', 'resourcefulness', 'focus', 'manifestation'],
    reversedKeywords: ['scattered effort', 'unused potential', 'misdirection'],
    uprightMeaning: 'Represents intentional alignment of tools, attention, and practical skill to shape an outcome.',
    reversedMeaning: 'Suggests energy diffused across too many pursuits or a gap between stated intention and disciplined action.',
    uprightMeaningHi: 'उपलब्ध संसाधनों, एकाग्रता और कौशल के सही उपयोग द्वारा लक्ष्य साधने का संकेत देता है।',
    reversedMeaningHi: 'बिखरे हुए प्रयासों और स्पष्ट योजना के अभाव पर ध्यान देने का संदेश देता है।',
  },
  {
    id: 'major-2', number: 2, arcana: 'major', name: 'The High Priestess', nameHi: 'द हाई प्रीस्टेस (महायाजिका)', symbol: '☽', element: 'Water / Moon',
    uprightKeywords: ['intuition', 'stillness', 'inner reflection', 'unseen facts'],
    reversedKeywords: ['ignoring instincts', 'over-noise', 'withheld context'],
    uprightMeaning: 'Symbolizes quiet observation, reflective patience, and waiting for missing information before acting.',
    reversedMeaning: 'Points toward disconnecting from reflective judgment or rushing ahead amidst ambiguous signals.',
    uprightMeaningHi: 'मौन चिंतन, अंतर्ज्ञान और सही जानकारी की प्रतीक्षा करने की प्रवृत्ति को दर्शाता है।',
    reversedMeaningHi: 'अधूरी जानकारी में जल्दबाज़ी करने या अपनी भीतरी समझ को अनदेखा करने का संकेत है।',
  },
  {
    id: 'major-3', number: 3, arcana: 'major', name: 'The Empress', nameHi: 'द एम्प्रेस (महारानी)', symbol: '♀', element: 'Earth / Venus',
    uprightKeywords: ['nurture', 'abundance', 'creativity', 'comfort'],
    reversedKeywords: ['creative block', 'neglect of self', 'over-dependence'],
    uprightMeaning: 'Embodies steady cultivation, creative growth, care for surroundings, and emotional warmth.',
    reversedMeaning: 'Highlights a need to restore personal balance, replenish energy, or loosen stifling expectations.',
    uprightMeaningHi: 'रचनात्मकता, पोषण, स्थिर विकास और भावनात्मक सौहार्द का प्रतीक है।',
    reversedMeaningHi: 'आत्म-देखभाल में कमी या रचनात्मक अवरोध की ओर संकेत करता है।',
  },
  {
    id: 'major-4', number: 4, arcana: 'major', name: 'The Emperor', nameHi: 'द एम्परर (सम्राट)', symbol: '♂', element: 'Fire / Aries',
    uprightKeywords: ['structure', 'order', 'boundaries', 'stability'],
    reversedKeywords: ['rigidity', 'control struggles', 'lack of structure'],
    uprightMeaning: 'Associated with disciplined frameworks, fair governance, clear boundaries, and long-term planning.',
    reversedMeaning: 'Traditionally signals either overly rigid control or the need to establish missing practical boundaries.',
    uprightMeaningHi: 'अनुशासन, स्पष्ट सीमाएँ, स्थिर संरचना और दीर्घकालिक योजना का प्रतीक है।',
    reversedMeaningHi: 'अत्यधिक कठोरता या व्यवस्था की कमी को संतुलित करने का संकेत देता है।',
  },
  {
    id: 'major-5', number: 5, arcana: 'major', name: 'The Hierophant', nameHi: 'द हायरोफैंट (आचार्य)', symbol: '☩', element: 'Earth / Taurus',
    uprightKeywords: ['tradition', 'mentorship', 'ethics', 'shared learning'],
    reversedKeywords: ['questioning norms', 'nonconformity', 'stale dogma'],
    uprightMeaning: 'Points to established wisdom, mentors, structured education, and shared community values.',
    reversedMeaning: 'Invites thoughtful re-examination of inherited rules to find what genuinely remains meaningful.',
    uprightMeaningHi: 'परंपरा, मार्गदर्शन, शिक्षा और स्थापित नैतिक मूल्यों का प्रतीक है।',
    reversedMeaningHi: 'पुरानी धारणाओं पर स्वतंत्र चिंतन करने और अपना मार्ग खोजने का संकेत देता है।',
  },
  {
    id: 'major-6', number: 6, arcana: 'major', name: 'The Lovers', nameHi: 'द लवर्स (प्रेमी युगल)', symbol: '♡', element: 'Air / Gemini',
    uprightKeywords: ['harmony', 'partnership', 'values alignment', 'conscious choice'],
    reversedKeywords: ['disharmony', 'indecision', 'misaligned priorities'],
    uprightMeaning: 'Signifies meaningful partnership, mutual respect, and a pivotal decision guided by core values.',
    reversedMeaning: 'Highlights tension between competing desires or a need for clearer communication in relationships.',
    uprightMeaningHi: 'सामंजस्य, साझेदारी, मूल्यों के मेल और जागरूक निर्णय का प्रतीक है।',
    reversedMeaningHi: 'प्राथमिकताओं में असंतुलन या स्पष्ट संवाद की आवश्यकता को दर्शाता है।',
  },
  {
    id: 'major-7', number: 7, arcana: 'major', name: 'The Chariot', nameHi: 'द चैरियट (रथ)', symbol: '◈', element: 'Water / Cancer',
    uprightKeywords: ['determination', 'momentum', 'self-discipline', 'direction'],
    reversedKeywords: ['loss of direction', 'forced haste', 'conflicting drives'],
    uprightMeaning: 'Represents channeling opposing impulses into unified momentum through patience and steady control.',
    reversedMeaning: 'Warns that pushing blindly without steering alignment can dissipate energy and focus.',
    uprightMeaningHi: 'दृढ़ संकल्प, आत्म-नियंत्रण और विपरीत परिस्थितियों को संतुलित कर आगे बढ़ने का प्रतीक है।',
    reversedMeaningHi: 'दिशाहीन प्रयास या जल्दबाजी से ऊर्जा के अपव्यय का संकेत है।',
  },
  {
    id: 'major-8', number: 8, arcana: 'major', name: 'Strength', nameHi: 'स्ट्रेंथ (शक्ति)', symbol: '♌', element: 'Fire / Leo',
    uprightKeywords: ['quiet courage', 'compassion', 'resilience', 'patience'],
    reversedKeywords: ['self-doubt', 'reactivity', 'fatigue'],
    uprightMeaning: 'Traditionally honors gentle composure and moral courage over forceful dominance.',
    reversedMeaning: 'Calls attention to emotional exhaustion or moments where gentle patience feels strained.',
    uprightMeaningHi: 'सौम्य साहस, धैर्य, करुणा और आंतरिक संतुलन का प्रतीक है।',
    reversedMeaningHi: 'आत्म-संदेह या मानसिक थकान में स्वयं के प्रति कोमल रहने का संदेश देता है।',
  },
  {
    id: 'major-9', number: 9, arcana: 'major', name: 'The Hermit', nameHi: 'द हर्मिट (एकांत साधक)', symbol: '🕯', element: 'Earth / Virgo',
    uprightKeywords: ['introspection', 'solitude', 'guidance', 'discernment'],
    reversedKeywords: ['isolation', 'avoidance', 'refusing counsel'],
    uprightMeaning: 'Symbolizes deliberate withdrawal to examine personal truth and illuminate the next small step.',
    reversedMeaning: 'Suggests solitude may have shifted into avoidance, or signals readiness to reconnect with others.',
    uprightMeaningHi: 'आत्मनिरीक्षण, शांत एकांत और विवेकपूर्ण मार्गदर्शन खोजने का प्रतीक है।',
    reversedMeaningHi: 'अत्यधिक अलगाव से निकलकर संवाद और बाहरी सहयोग अपनाने का संकेत है।',
  },
  {
    id: 'major-10', number: 10, arcana: 'major', name: 'Wheel of Fortune', nameHi: 'व्हील ऑफ फॉर्च्यून (भाग्य चक्र)', symbol: '☸', element: 'Fire / Jupiter',
    uprightKeywords: ['cycles', 'turning point', 'adaptability', 'timing'],
    reversedKeywords: ['resistance to change', 'delays', 'uncertainty'],
    uprightMeaning: 'Points to recurring cycles, shifting circumstances, and the value of adaptability during transitions.',
    reversedMeaning: 'Highlights temporary setbacks or discomfort when circumstances refuse to stay fixed.',
    uprightMeaningHi: 'परिवर्तनशील चक्र, समय की गति और अनुकूलनशीलता का प्रतीक है।',
    reversedMeaningHi: 'अनिश्चितता और बदलाव के प्रति प्रतिरोध से धैर्यपूर्वक निपटने का संकेत है।',
  },
  {
    id: 'major-11', number: 11, arcana: 'major', name: 'Justice', nameHi: 'जस्टिस (न्याय)', symbol: '⚖', element: 'Air / Libra',
    uprightKeywords: ['accountability', 'clarity', 'fairness', 'cause and effect'],
    reversedKeywords: ['bias', 'imbalance', 'avoiding responsibility'],
    uprightMeaning: 'Calls for candid honesty, balanced evaluation of evidence, and accepting consequences of past choices.',
    reversedMeaning: 'Suggests blind spots, inconsistent standards, or delaying a necessary correction.',
    uprightMeaningHi: 'निष्पक्षता, स्पष्टता, उत्तरदायित्व और संतुलित निर्णय का प्रतीक है।',
    reversedMeaningHi: 'पूर्वाग्रह या असंतुलित मूल्यांकन से सावधान रहने का संकेत है।',
  },
  {
    id: 'major-12', number: 12, arcana: 'major', name: 'The Hanged Man', nameHi: 'द हैंग्ड मैन (स्थगन)', symbol: '⟁', element: 'Water',
    uprightKeywords: ['pause', 'new perspective', 'surrender', 'reflection'],
    reversedKeywords: ['stagnation', 'impatience', 'clinging to old view'],
    uprightMeaning: 'Encourages a deliberate pause to view a dilemma from an inverted angle rather than forcing movement.',
    reversedMeaning: 'Signals restlessness inside a waiting period or resisting a shift in outlook.',
    uprightMeaningHi: 'रुककर नए दृष्टिकोण से परिस्थितियों को देखने और धैर्य रखने का प्रतीक है।',
    reversedMeaningHi: 'प्रतीक्षा में अधीरता या पुराने दृष्टिकोण से चिपके रहने का संकेत है।',
  },
  {
    id: 'major-13', number: 13, arcana: 'major', name: 'Death', nameHi: 'डेथ (रूपांतरण)', symbol: '☽', element: 'Water / Scorpio',
    uprightKeywords: ['closure', 'transformation', 'renewal', 'release'],
    reversedKeywords: ['clinging', 'delayed transition', 'fear of endings'],
    uprightMeaning: 'Traditionally symbolic of symbolic closure and major transition — never a literal prediction of mortality.',
    reversedMeaning: 'Indicates holding tightly to chapters or habits that have already run their course.',
    uprightMeaningHi: 'पारंपरिक रूप से यह किसी अध्याय की समाप्ति और गहरे रूपांतरण व नई शुरुआत का प्रतीक है।',
    reversedMeaningHi: 'पुरानी परिस्थितियों को छोड़ने में हिचकिचाहट और परिवर्तन में विलंब को दर्शाता है।',
  },
  {
    id: 'major-14', number: 14, arcana: 'major', name: 'Temperance', nameHi: 'टेम्परेंस (संयम)', symbol: '△', element: 'Fire / Sagittarius',
    uprightKeywords: ['moderation', 'integration', 'patience', 'middle way'],
    reversedKeywords: ['excess', 'imbalance', 'impatience'],
    uprightMeaning: 'Highlights thoughtful blending of opposites, steady pacing, and calm recalibration.',
    reversedMeaning: 'Points to extremes of work, emotion, or expectation requiring gentle rebalancing.',
    uprightMeaningHi: 'संयम, संतुलन, समन्वय और मध्यम मार्ग अपनाने का प्रतीक है।',
    reversedMeaningHi: 'असंतुलन या अति से बचकर स्थिरता लौटाने की सलाह देता है।',
  },
  {
    id: 'major-15', number: 15, arcana: 'major', name: 'The Devil', nameHi: 'द डेविल (बंधन)', symbol: '⛨', element: 'Earth / Capricorn',
    uprightKeywords: ['attachments', 'habits', 'compulsion', 'shadow awareness'],
    reversedKeywords: ['release', 'detachment', 'reclaiming agency'],
    uprightMeaning: 'Invites honest inspection of self-limiting loops, unhealthy habits, or illusions of helplessness.',
    reversedMeaning: 'Marks growing awareness and willingness to step free from restrictive patterns.',
    uprightMeaningHi: 'सीमित करने वाली आदतों, आसक्ति और स्वयं के बंधनों को पहचानने का प्रतीक है।',
    reversedMeaningHi: 'बंधन से मुक्ति और आत्म-नियंत्रण पुनः प्राप्त करने का संकेत है।',
  },
  {
    id: 'major-16', number: 16, arcana: 'major', name: 'The Tower', nameHi: 'द टॉवर (आकस्मिक परिवर्तन)', symbol: '⚡', element: 'Fire / Mars',
    uprightKeywords: ['disruption', 'truth revealed', 'collapse of shaky assumptions'],
    reversedKeywords: ['averted crisis', 'internal upheaval', 'gradual rebuilding'],
    uprightMeaning: 'Symbolizes sudden questioning of fragile foundations, clearing space for more honest structures.',
    reversedMeaning: 'Points to quiet resistance to needed change or slower, more manageable restructuring.',
    uprightMeaningHi: 'अस्थिर मान्यताओं के अचानक टूटने और सत्य के उजागर होने का प्रतीक है।',
    reversedMeaningHi: 'धीरे-धीरे होने वाले सुधार या आंतरिक बदलाव का संकेत देता है।',
  },
  {
    id: 'major-17', number: 17, arcana: 'major', name: 'The Star', nameHi: 'द स्टार (आशा का तारा)', symbol: '✧', element: 'Air / Aquarius',
    uprightKeywords: ['hope', 'renewal', 'clarity', 'calm optimism'],
    reversedKeywords: ['discouragement', 'fatigue', 'temporary doubt'],
    uprightMeaning: 'Follows upheaval with restorative calm, renewed purpose, and quiet confidence in gradual healing.',
    reversedMeaning: 'Reminds a reader to tend to discouragement gently rather than losing sight of steady progress.',
    uprightMeaningHi: 'आशा, मानसिक शांति, नवीनीकरण और उज्ज्वल दृष्टिकोण का प्रतीक है।',
    reversedMeaningHi: 'निराशा या थकान में आत्मविश्वास को धीरे-धीरे संजोने का संदेश है।',
  },
  {
    id: 'major-18', number: 18, arcana: 'major', name: 'The Moon', nameHi: 'द मून (चंद्रमा)', symbol: '☾', element: 'Water / Pisces',
    uprightKeywords: ['ambiguity', 'imagination', 'dreams', 'unverified fears'],
    reversedKeywords: ['emerging clarity', 'easing anxiety', 'fact-checking'],
    uprightMeaning: 'Represents uncertainty, vivid subconscious imagery, and caution against jumping to conclusions in dim light.',
    reversedMeaning: 'Suggests confusion lifting as real facts replace speculation.',
    uprightMeaningHi: 'अस्पष्टता, कल्पना, स्वप्न और अनदेखे भय के प्रति सजगता का प्रतीक है।',
    reversedMeaningHi: 'भ्रम दूर होने और वास्तविकता स्पष्ट होने का संकेत है।',
  },
  {
    id: 'major-19', number: 19, arcana: 'major', name: 'The Sun', nameHi: 'द सन (सूर्य)', symbol: '☼', element: 'Fire / Sun',
    uprightKeywords: ['vitality', 'warmth', 'clarity', 'joy'],
    reversedKeywords: ['muted enthusiasm', 'temporary cloud', 'over-optimism'],
    uprightMeaning: 'One of the most optimistic traditional emblems: openness, direct understanding, and shared vitality.',
    reversedMeaning: 'Points to brightness temporarily dimmed by fatigue or overlooking practical details.',
    uprightMeaningHi: 'ऊर्जा, स्पष्टता, उत्साह, सफलता की भावना और प्रसन्नता का प्रतीक है।',
    reversedMeaningHi: 'अस्थायी थकान या व्यावहारिक विवरणों पर ध्यान देने की सलाह देता है।',
  },
  {
    id: 'major-20', number: 20, arcana: 'major', name: 'Judgement', nameHi: 'जजमेंट (आत्म-मूल्यांकन)', symbol: '△', element: 'Fire / Pluto',
    uprightKeywords: ['awakening', 'reflection', 'second chance', 'calling'],
    reversedKeywords: ['self-criticism', 'indecision', 'ignoring lessons'],
    uprightMeaning: 'Invites stepping back to integrate past lessons honestly and respond to a clearer sense of purpose.',
    reversedMeaning: 'Warns against harsh self-judgment or postponing an overdue personal reckoning.',
    uprightMeaningHi: 'आत्म-मंथन, पिछले अनुभवों से सीख और नई दिशा के आह्वान का प्रतीक है।',
    reversedMeaningHi: 'स्वयं के प्रति अत्यधिक कठोर आलोचना या निर्णय टालने का संकेत है।',
  },
  {
    id: 'major-21', number: 21, arcana: 'major', name: 'The World', nameHi: 'द वर्ल्ड (पूर्णता)', symbol: '◎', element: 'Earth / Saturn',
    uprightKeywords: ['completion', 'wholeness', 'integration', 'new horizon'],
    reversedKeywords: ['unfinished threads', 'seeking closure', 'near completion'],
    uprightMeaning: 'Marks the harmonious culmination of a long cycle and readiness to begin at a wider horizon.',
    reversedMeaning: 'Suggests wrapping up lingering details before celebrating full closure.',
    uprightMeaningHi: 'एक चक्र की पूर्णता, संतुलन, उपलब्धि और नए क्षितिज के खुलने का प्रतीक है।',
    reversedMeaningHi: 'अधूरे कार्यों को समेटने और अंतिम चरण पूरा करने का संदेश है।',
  },
];

const SUIT_META: Record<
  'wands' | 'cups' | 'swords' | 'pentacles',
  { label: string; labelHi: string; element: string; symbol: string; domain: string; domainHi: string }
> = {
  wands: { label: 'Wands', labelHi: 'छड़ियाँ (Wands)', element: 'Fire', symbol: '🜂', domain: 'initiative, creativity, and energy', domainHi: 'पहल, रचनात्मकता और ऊर्जा' },
  cups: { label: 'Cups', labelHi: 'कप (Cups)', element: 'Water', symbol: '🜄', domain: 'emotions, relationships, and intuition', domainHi: 'भावनाएँ, संबंध और अंतर्ज्ञान' },
  swords: { label: 'Swords', labelHi: 'तलवारें (Swords)', element: 'Air', symbol: '🜁', domain: 'thought, conflict, and clarity', domainHi: 'विचार, संवाद और स्पष्टता' },
  pentacles: { label: 'Pentacles', labelHi: 'पेंटाकल्स (Pentacles)', element: 'Earth', symbol: '🜃', domain: 'work, finances, and craft', domainHi: 'कार्य, संसाधन और व्यावहारिकता' },
};

const RANKS: Array<{
  rank: string;
  rankHi: string;
  num: number;
  upKey: string[];
  revKey: string[];
  upDesc: string;
  revDesc: string;
  upDescHi: string;
  revDescHi: string;
}> = [
  { rank: 'Ace', rankHi: 'इक्का', num: 1, upKey: ['seed', 'spark', 'opening'], revKey: ['delay', 'hesitation'], upDesc: 'Fresh potential and a clear starting spark', revDesc: 'A promising beginning waiting on focus or timing', upDescHi: 'नई संभावना और प्रारंभिक ऊर्जा', revDescHi: 'सही समय या एकाग्रता की प्रतीक्षा' },
  { rank: 'Two', rankHi: 'दुग्गी', num: 2, upKey: ['choice', 'balance', 'partnership'], revKey: ['indecision', 'imbalance'], upDesc: 'Weighing two paths, planning, or early coordination', revDesc: 'Stalled choice or uneven partnership effort', upDescHi: 'दो विकल्पों के बीच संतुलन व योजना', revDescHi: 'अनिर्णय या असंतुलित तालमेल' },
  { rank: 'Three', rankHi: 'तिग्गी', num: 3, upKey: ['growth', 'collaboration', 'expansion'], revKey: ['friction', 'pause'], upDesc: 'Visible progress, teamwork, or expanding horizon', revDesc: 'Miscommunication or temporary creative friction', upDescHi: 'प्रगति, सहयोग और विस्तार', revDescHi: 'संवाद में बाधा या अस्थायी रुकावट' },
  { rank: 'Four', rankHi: 'चौगी', num: 4, upKey: ['stability', 'rest', 'foundation'], revKey: ['stagnation', 'restlessness'], upDesc: 'Consolidating gains, resting, or guarding stability', revDesc: 'Feeling boxed in or needing healthy renewal', upDescHi: 'स्थिरता, विश्राम और मजबूत आधार', revDescHi: 'एक ही स्थिति में अटकने का भाव' },
  { rank: 'Five', rankHi: 'पंजी', num: 5, upKey: ['challenge', 'friction', 'adjustment'], revKey: ['recovery', 'resolution'], upDesc: 'Productive tension, setback, or shifting expectations', revDesc: 'Easing conflict and lessons emerging after strain', upDescHi: 'चुनौती, बदलाव और समायोजन', revDescHi: 'संघर्ष के बाद सुधार और समाधान' },
  { rank: 'Six', rankHi: 'छक्की', num: 6, upKey: ['harmony', 'progress', 'exchange'], revKey: ['unevenness', 'delay'], upDesc: 'Constructive flow, fair exchange, or recognition', revDesc: 'Rebalancing effort, memories, or delayed progress', upDescHi: 'सौहार्द, संतुलित आदान-प्रदान और प्रगति', revDescHi: 'प्रयास और प्रतिफल के पुनः संतुलन की आवश्यकता' },
  { rank: 'Seven', rankHi: 'सत्ती', num: 7, upKey: ['perseverance', 'assessment', 'strategy'], revKey: ['second-guessing', 'fatigue'], upDesc: 'Defending progress, reflecting carefully, or refining strategy', revDesc: 'Rethinking methods to prevent scattered effort', upDescHi: 'धैर्य, मूल्यांकन और रणनीति', revDescHi: 'तरीकों पर पुनर्विचार की आवश्यकता' },
  { rank: 'Eight', rankHi: 'अट्ठी', num: 8, upKey: ['discipline', 'movement', 'craft'], revKey: ['overwhelm', 'repetition'], upDesc: 'Dedicated skill-building, swift momentum, or transition', revDesc: 'Breaking free from repetitive strain or haste', upDescHi: 'कौशल विकास, गति और अनुशासन', revDescHi: 'थकान या दोहराव से बाहर निकलने का संकेत' },
  { rank: 'Nine', rankHi: 'नहली', num: 9, upKey: ['maturity', 'resilience', 'self-reliance'], revKey: ['caution', 'burnout'], upDesc: 'Standing near fulfillment with tested endurance', revDesc: 'Easing defensiveness and checking hidden stress', upDescHi: 'परिपक्वता, आत्मनिर्भरता और सहनशीलता', revDescHi: 'अनावश्यक तनाव या थकान के प्रति सजगता' },
  { rank: 'Ten', rankHi: 'दहली', num: 10, upKey: ['culmination', 'legacy', 'completion'], revKey: ['overload', 'reset'], upDesc: 'Full cycle outcome and long-term impact', revDesc: 'Lightening excessive burden before the next cycle', upDescHi: 'पूर्ण परिणाम और एक चक्र का समापन', revDescHi: 'अतिरिक्त बोझ कम करने की सलाह' },
  { rank: 'Page', rankHi: 'पेज', num: 11, upKey: ['curiosity', 'message', 'student'], revKey: ['inexperience', 'unfocused news'], upDesc: 'Eager exploration, fresh news, or beginner mindset', revDesc: 'Grounding curiosity with practical follow-through', upDescHi: 'जिज्ञासा, नया संदेश और सीखने का भाव', revDescHi: 'अनुभव की कमी में ठोस तैयारी की सलाह' },
  { rank: 'Knight', rankHi: 'नाइट', num: 12, upKey: ['action', 'pursuit', 'drive'], revKey: ['haste', 'detour'], upDesc: 'Committed pursuit and active motion toward an aim', revDesc: 'Slowing down to avoid reactive shortcuts', upDescHi: 'सक्रिय प्रयास, गति और अभियान', revDescHi: 'जल्दबाजी से बचने और दिशा जांचने का संकेत' },
  { rank: 'Queen', rankHi: 'क्वीन', num: 13, upKey: ['receptivity', 'mastery', 'nurture'], revKey: ['over-extension', 'withdrawal'], upDesc: 'Inward mastery, emotional steadiness, and graceful leadership', revDesc: 'Protecting personal boundaries and quiet composure', upDescHi: 'आंतरिक दक्षता, संवेदनशीलता और संतुलित नेतृत्व', revDescHi: 'व्यक्तिगत सीमाओं की रक्षा करने का संकेत' },
  { rank: 'King', rankHi: 'किंग', num: 14, upKey: ['authority', 'stewardship', 'maturity'], revKey: ['rigidity', 'impatience'], upDesc: 'Responsible stewardship and composed outward leadership', revDesc: 'Tempering authority with openness to feedback', upDescHi: 'ज़िम्मेदार नेतृत्व, अनुभव और स्थिर मार्गदर्शन', revDescHi: 'कठोरता छोड़कर संवाद को महत्व देने का संदेश' },
];

const MINOR_ARCANA: TarotCard[] = (['wands', 'cups', 'swords', 'pentacles'] as const).flatMap((suit) => {
  const meta = SUIT_META[suit];
  return RANKS.map((r) => ({
    id: `${suit}-${r.num}`,
    number: r.num,
    arcana: 'minor' as const,
    suit,
    rank: r.rank,
    name: `${r.rank} of ${meta.label}`,
    nameHi: `${meta.labelHi} — ${r.rankHi}`,
    symbol: meta.symbol,
    element: meta.element,
    uprightKeywords: r.upKey,
    reversedKeywords: r.revKey,
    uprightMeaning: `${r.upDesc} within the domain of ${meta.domain}.`,
    reversedMeaning: `${r.revDesc} within the domain of ${meta.domain}.`,
    uprightMeaningHi: `${meta.domainHi} के क्षेत्र में ${r.upDescHi}।`,
    reversedMeaningHi: `${meta.domainHi} के क्षेत्र में ${r.revDescHi}।`,
  }));
});

export const FULL_TAROT_DECK: TarotCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export function getTarotCardById(id: string): TarotCard | undefined {
  return FULL_TAROT_DECK.find((c) => c.id === id);
}

export const TAROT_SPREADS = {
  'one-card': {
    id: 'one-card',
    name: 'One-Card Guidance',
    nameHi: 'एक-कार्ड मार्गदर्शन',
    positions: [{ key: 'focus', label: 'Core Focus', labelHi: 'मुख्य केंद्र' }],
  },
  'three-card': {
    id: 'three-card',
    name: 'Three-Card (Past / Present / Future)',
    nameHi: 'तीन-कार्ड (भूत / वर्तमान / भविष्य)',
    positions: [
      { key: 'past', label: 'Past Context', labelHi: 'भूतकाल का संदर्भ' },
      { key: 'present', label: 'Present Situation', labelHi: 'वर्तमान स्थिति' },
      { key: 'future', label: 'Emerging Theme', labelHi: 'उभरता हुआ विषय' },
    ],
  },
  'celtic-cross': {
    id: 'celtic-cross',
    name: 'Celtic Cross (10-Card)',
    nameHi: 'सेल्टिक क्रॉस (10-कार्ड)',
    positions: [
      { key: 'present', label: '1. Present Situation', labelHi: '1. वर्तमान स्थिति' },
      { key: 'challenge', label: '2. Immediate Challenge', labelHi: '2. तात्कालिक चुनौती' },
      { key: 'foundation', label: '3. Root / Foundation', labelHi: '3. मूल आधार' },
      { key: 'past', label: '4. Recent Past', labelHi: '4. निकट अतीत' },
      { key: 'crown', label: '5. Conscious Goal', labelHi: '5. जागरूक लक्ष्य' },
      { key: 'near_future', label: '6. Near-Term Trend', labelHi: '6. निकट भविष्य की प्रवृत्ति' },
      { key: 'self', label: '7. Your Attitude', labelHi: '7. आपका दृष्टिकोण' },
      { key: 'environment', label: '8. Environment / Others', labelHi: '8. परिवेश एवं अन्य लोग' },
      { key: 'hopes_fears', label: '9. Hopes & Concerns', labelHi: '9. आशाएँ एवं चिंताएँ' },
      { key: 'outcome', label: '10. Reflective Outcome', labelHi: '10. संभावित परिणाम' },
    ],
  },
} as const;
