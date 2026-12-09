// Official Government Typing Exam presets, authentic passages, evaluation algorithms, and instructions
// Supports SSC, High Court, UP Police, Railway NTPC, UPPSC, etc.

export type ExamTheme = 'UP_POLICE' | 'TCS_ION' | 'RAILWAY' | 'MODERN';
export type ExamDifficulty = 'BASIC' | 'EASY' | 'MODERATE' | 'HARD';
export type BackspaceRule = 'ALLOWED' | 'RESTRICTED' | 'DISABLED';

export interface OfficialPassage {
  id: string;
  examId?: string;
  testId?: string;
  passageCode: string;
  title: string;
  examTitle: string;
  category: string;
  department: string;
  dateCreated: string;
  dateString: string;
  isNew: boolean;
  totalKeys: number;
  totalWords: number;
  durationMinutes: number;
  attemptsCount: number;
  difficulty: ExamDifficulty;
  difficultyLabel: 'B' | 'E' | 'M' | 'H';
  language: 'ENGLISH' | 'HINDI';
  keyboardLayout: 'QWERTY' | 'MANGAL' | 'KRUTIDEV' | 'INSCRIPT';
  theme: ExamTheme;
  backspaceRule: BackspaceRule;
  targetSpeed: number;
  minAccuracy: number;
  inputLimitWords: number;
  text: string;
  instructions: string[];
  tags: string[];
}

export const STANDARD_EXAM_INSTRUCTIONS: string[] = [
  'The candidates will be provided with the master text passage of about 400-500 words in English/Hindi.',
  'The typing can be of either word based typing or key strokes based typing.',
  'For example, 35 w.p.m. is about 10500 key depressions per hour and 30 w.p.m. corresponds to about 9000 key depression per hour.',
  'Time duration of typing test is 15:00 minutes (or standard exam configured duration).',
  'The countdown timer in the top right corner of screen will display the remaining time available for you to complete the examination. When the timer reaches zero, the examination will end by itself with typed passage, you are not required to end or submit your test.',
  'Candidates are not required to repeat the passage, if he/she has completed the passage once and has time in his/her disposal, however they are allowed to revise the typed text scrupulously in this regard.',
  'After every Punctuation mark, only One space is to be inserted, e.g. after comma, full stop, mark of interrogation etc. However, candidates are advised to follow the Question paper scrupulously in this regard.',
  'The combination of alphanumeric keys followed by one space is termed as one "Word".',
  'Once you have completed typing of the given passage and you do not find any errors or mistakes in it, you may submit it by pressing the submit button. After submission no editing or change in the typed passage is possible.',
  'If your computer is locked/switched off or for any type of technical help, please inform a nearby invigilator immediately.',
  'In any case of auto restart of the computer, you will be again provided with the full time to type the given passage.',
  'After typing given number of words in the master text passage the space bar will not allow further typing of additional words. For example, if there are 500 words in the master text passage, candidates can type only 500 words and after that space bar will not allow the candidates to type any additional word, however, keyboard will allow the candidate to continue typing without using the space bar.',
];

export interface ParsedExamConfig {
  theme: ExamTheme;
  backspaceRule: BackspaceRule;
  inputLimitWords: number;
  highlightWords: boolean;
  instructionsText: string;
  instructionsList: string[];
}

export function parseExamConfig(instructions?: string | null, category?: string): ParsedExamConfig {
  let defaultTheme: ExamTheme = 'UP_POLICE';
  if (category === 'SSC') defaultTheme = 'TCS_ION';
  else if (category === 'RAILWAY') defaultTheme = 'RAILWAY';
  else if (category === 'POLICE' || category === 'HIGH_COURT' || category === 'UPSSSC') defaultTheme = 'UP_POLICE';

  if (!instructions) {
    return {
      theme: defaultTheme,
      backspaceRule: 'ALLOWED',
      inputLimitWords: 406,
      highlightWords: false,
      instructionsText: STANDARD_EXAM_INSTRUCTIONS.map((ins, i) => `${i + 1}. ${ins}`).join('\n\n'),
      instructionsList: STANDARD_EXAM_INSTRUCTIONS,
    };
  }

  try {
    if (instructions.trim().startsWith('{')) {
      const parsed = JSON.parse(instructions);
      const text = parsed.instructionsText || '';
      const list = text
        ? text.split(/\n+/).map((line: string) => line.replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean)
        : STANDARD_EXAM_INSTRUCTIONS;

      return {
        theme: parsed.theme || defaultTheme,
        backspaceRule: parsed.backspaceRule || 'ALLOWED',
        inputLimitWords: parsed.inputLimitWords || 406,
        highlightWords: Boolean(parsed.highlightWords),
        instructionsText: text || STANDARD_EXAM_INSTRUCTIONS.map((ins, i) => `${i + 1}. ${ins}`).join('\n\n'),
        instructionsList: list.length > 0 ? list : STANDARD_EXAM_INSTRUCTIONS,
      };
    }
  } catch (e) {
    // not JSON
  }

  // Plain text fallback
  const list = instructions
    .split(/\n+/)
    .map((line) => line.replace(/^\d+[\.\)]\s*/, '').trim())
    .filter(Boolean);

  return {
    theme: defaultTheme,
    backspaceRule: 'ALLOWED',
    inputLimitWords: 406,
    highlightWords: false,
    instructionsText: instructions,
    instructionsList: list.length > 0 ? list : STANDARD_EXAM_INSTRUCTIONS,
  };
}

export function formatExamConfig(config: {
  theme: ExamTheme;
  backspaceRule: BackspaceRule;
  inputLimitWords: number;
  highlightWords: boolean;
  instructionsText: string;
}): string {
  return JSON.stringify(config);
}

export const OFFICIAL_EXAM_PASSAGES: OfficialPassage[] = [
  {
    id: 'dhc-pa-40106',
    passageCode: 'Id- 40106 - DHC PA Typing Passage - 08/10/2023 - S2',
    title: 'Delhi High Court PA SPA English Typing Skill Test',
    examTitle: 'UP Police SI/ASI/Computer Operator English Typing',
    category: 'HIGH_COURT',
    department: 'Delhi High Court / State Judiciary',
    dateCreated: 'SEP 10, 2024',
    dateString: '08/10/2023 - S2',
    isNew: true,
    totalKeys: 4000,
    totalWords: 406,
    durationMinutes: 15,
    attemptsCount: 2849,
    difficulty: 'HARD',
    difficultyLabel: 'H',
    language: 'ENGLISH',
    keyboardLayout: 'QWERTY',
    theme: 'UP_POLICE',
    backspaceRule: 'ALLOWED',
    targetSpeed: 35,
    minAccuracy: 95,
    inputLimitWords: 406,
    tags: ['AHC', 'High Court', 'Legal', 'DHC', 'English'],
    instructions: STANDARD_EXAM_INSTRUCTIONS,
    text: `Assessee before us is an individual, engaged in the medical profession, inter alia, running a premier private hospital by the name Jeevanjyoti in the holy town of Allahabad. As per the department, during this search, cash jewellery and other valuables, apart from the stock of medicines and various other documents were found by the search party. In support of the preliminary objection raised, Shri S. K. Garg, learned counsel for the assessee made manifold submissions. Making a preface, he submitted which was introduced w.e.f. 1-7-1995 brought about significant changes in the assessments relating to search. While sections 132 and 132A still survived, the necessity of passing any order under sub-section 12 of Section 132 of the Act was dispensed with. In the submission of Shri Garg, a block assessment had to be completed strictly in accordance with the provisions, which provided special procedure for assessment of search cases. It was a complete and exhaustive code by itself. Elaborating, it was contended that it required taking of various steps. The second, the Assessing Officer to serve a notice to the assessee subjected to search requiring him to furnish the details of his total income including the undisclosed income for the block period, within the specified period of 15 days. The third, determination of the undisclosed income for the block period as laid down in section 158BB of the Act. It was only then that finally the Assessing Officer would pass an order of assessment on the basis of the determination by him of the undisclosed income for the block period with the previous approval of the Commissioner of Income-tax. Shri Garg contended that both on factual basis and in law the assessee was fully entitled to know the reasons which actuated the competent authority to form, reason to believe, for authorising the search. In this connection he placed reliance on a decision of the jurisdictional High Court and submitted that although this decision related to the provisions of section 148 of the Act, yet its analogy applied on all fours to the facts of the present case. As per this decision, to eliminate the possibility of an arbitrary action, an officer who is required to record reasons was equally bound to give reasons, which inter alia could be looked into by a superior authority to satisfy himself that action had not been initiated arbitrarily. It was, however, open to him to withhold the name of informants and/or identify of sources if it was thought necessary to protect the sources and informants as per which after the assessee had participated in the proceedings if asked for, the reasons for forming the belief should be disclosed to him. Shri Garg submitted that this position held good only till before chapter 14-B was enacted in his submission in the earlier provisions relating to the completion of assessments of the Act, the Legislature has not drawn any distinction for the completion of assessments in search cases and in cases otherwise, while Chapter 14-B has specifically provided a procedure for`,
  },
  {
    id: 'uppsc-hindi-comp-op',
    passageCode: 'Id- 30214 - UPPSC Hindi Computer Operator - 23/08/2024 - S1',
    title: 'UPPSC Hindi Computer Operator Grade-B Examination',
    examTitle: 'UPPSC Hindi Computer Operator Examination 2024',
    category: 'UPSSSC',
    department: 'Uttar Pradesh Public Service Commission (UPPSC)',
    dateCreated: 'AUG 23, 2024',
    dateString: '23/08/2024 - S1',
    isNew: false,
    totalKeys: 2800,
    totalWords: 350,
    durationMinutes: 10,
    attemptsCount: 1067,
    difficulty: 'MODERATE',
    difficultyLabel: 'M',
    language: 'HINDI',
    keyboardLayout: 'MANGAL',
    theme: 'UP_POLICE',
    backspaceRule: 'ALLOWED',
    targetSpeed: 25,
    minAccuracy: 85,
    inputLimitWords: 350,
    tags: ['UPPSC', 'UP Police', 'Hindi', 'Mangal', 'Inscript'],
    instructions: STANDARD_EXAM_INSTRUCTIONS,
    text: `उत्तर प्रदेश में प्रशासनिक सुधार एवं सूचना प्रौद्योगिकी के अनुप्रयोग को गति देने के लिए ई-गवर्नेंस प्रणाली को व्यापक स्तर पर लागू किया गया है। लोक सेवा आयोग द्वारा आयोजित कंप्यूटर ऑपरेटर परीक्षा में अभ्यर्थियों की गति एवं शुद्धता का परीक्षण सरकारी कार्यालयों की कार्यप्रणाली के अनुरूप किया जाता है। आधुनिक युग में कंप्यूटर का उपयोग केवल डेटा प्रविष्टि तक सीमित नहीं है अपितु यह प्रशासनिक निर्णयों के त्वरित संपादन में भी सहायक सिद्ध हो रहा है। नागरिकों को समयबद्ध सेवाएं प्रदान करने के लिए डिजिटल माध्यमों का सहारा लिया जा रहा है जिससे पारदर्शिता और उत्तरदायित्व में उल्लेखनीय वृद्धि हुई है। हिंदी टंकण में यूनिकोड आधारित मंगल फॉन्ट और इनस्क्रिप्ट लेआउट का उपयोग अनिवार्य किया गया है ताकि सभी विभागों में मानक प्रारूप का पालन किया जा सके। नियमित अभ्यास से अभ्यर्थी अपनी गति और सटीकता में सुधार कर सकते हैं।`,
  },
  {
    id: 'uppsc-english-comp-op',
    passageCode: 'Id- 30219 - UPPSC English Computer Operator - 21/08/2024 - S2',
    title: 'UPPSC English Computer Operator Grade-B Skill Test',
    examTitle: 'UPPSC English Computer Operator Examination 2024',
    category: 'UPSSSC',
    department: 'Uttar Pradesh Public Service Commission (UPPSC)',
    dateCreated: 'AUG 21, 2024',
    dateString: '21/08/2024 - S2',
    isNew: false,
    totalKeys: 3200,
    totalWords: 500,
    durationMinutes: 10,
    attemptsCount: 2214,
    difficulty: 'MODERATE',
    difficultyLabel: 'M',
    language: 'ENGLISH',
    keyboardLayout: 'QWERTY',
    theme: 'UP_POLICE',
    backspaceRule: 'ALLOWED',
    targetSpeed: 30,
    minAccuracy: 90,
    inputLimitWords: 500,
    tags: ['UPPSC', 'English', 'Computer Operator', 'UPSSSC'],
    instructions: STANDARD_EXAM_INSTRUCTIONS,
    text: `The development of information technology infrastructure has revolutionized the administration of civil governance across the state. Under the digital transformation mission, all administrative departments have transitioned from traditional manual record keeping to automated electronic management systems. This migration requires computer personnel who possess not only typing proficiency but also sound technical judgment, consistency, and an understanding of administrative workflows. Fast and accurate keyboard entry ensures that official dispatches, government orders, and policy notifications are processed within strict deadlines. In governmental typing assessments, key depression metrics and net words per minute evaluate whether an aspirant can maintain calm concentration while adhering to punctuation, spelling, and spacing parameters under real examination conditions. Candidates are expected to practice methodically with varied texts including statutory notifications, administrative orders, and judicial summaries.`,
  },
  {
    id: 'jnu-assistants-hindi',
    passageCode: 'Id- 20118 - JNU Assistants Hindi Typing Skill Test - 04/08/2024',
    title: 'JNU Assistants Hindi Typing Skill Test',
    examTitle: 'JNU Non-Teaching Recruitment Typing Test',
    category: 'SSC',
    department: 'Jawaharlal Nehru University / NTA',
    dateCreated: 'AUG 04, 2024',
    dateString: '04/08/2024 - S1',
    isNew: false,
    totalKeys: 1500,
    totalWords: 300,
    durationMinutes: 10,
    attemptsCount: 632,
    difficulty: 'EASY',
    difficultyLabel: 'E',
    language: 'HINDI',
    keyboardLayout: 'KRUTIDEV',
    theme: 'TCS_ION',
    backspaceRule: 'ALLOWED',
    targetSpeed: 30,
    minAccuracy: 90,
    inputLimitWords: 300,
    tags: ['JNU', 'NTA', 'SSC', 'Hindi', 'Krutidev'],
    instructions: STANDARD_EXAM_INSTRUCTIONS,
    text: `विश्वविद्यालय प्रशासन में लिपिकीय संवर्ग के कर्मचारियों की भूमिका अत्यंत महत्वपूर्ण होती है। वे शिक्षकों, विद्यार्थियों तथा प्रशासनिक अधिकारियों के मध्य एक सेतु के समान कार्य करते हैं। पत्राचार, परीक्षा संचालन, प्रवेश प्रक्रिया एवं वित्तीय अभिलेखों के संधारण में टंकण दक्षता का विशेष योगदान है। राष्ट्रीय परीक्षण एजेंसी द्वारा आयोजित इस कौशल परीक्षा में न्यूनतम गति तीस शब्द प्रति मिनट निर्धारित की गई है। हिंदी टंकण में कृतिदेव अथवा मंगल फॉन्ट का प्रयोग करते समय मात्राओं और अनुस्वारों के सही स्थान का विशेष ध्यान रखना आवश्यक है। एक आदर्श टाइपिस्ट वही होता है जो गति के साथ शुद्धता को भी सर्वोच्च प्राथमिकता देता है।`,
  },
  {
    id: 'ssc-cgl-dest-2024',
    passageCode: 'Id- 50122 - SSC CGL DEST Tier-II Paper - 15/09/2024',
    title: 'SSC CGL Data Entry Skill Test (DEST) Tier-II',
    examTitle: 'SSC CGL Tier-II Official Typing Simulation',
    category: 'SSC',
    department: 'Staff Selection Commission (SSC)',
    dateCreated: 'SEP 15, 2024',
    dateString: '15/09/2024 - S1',
    isNew: true,
    totalKeys: 2000,
    totalWords: 380,
    durationMinutes: 15,
    attemptsCount: 4512,
    difficulty: 'MODERATE',
    difficultyLabel: 'M',
    language: 'ENGLISH',
    keyboardLayout: 'QWERTY',
    theme: 'TCS_ION',
    backspaceRule: 'ALLOWED',
    targetSpeed: 27,
    minAccuracy: 95,
    inputLimitWords: 400,
    tags: ['SSC CGL', 'DEST', 'TCS iON', 'SSC'],
    instructions: STANDARD_EXAM_INSTRUCTIONS,
    text: `The Government of India has placed special emphasis on fiscal discipline and transparent expenditure management across all ministries. The implementation of the Public Financial Management System has enabled real-time tracking of funds and direct benefit transfers to millions of beneficiaries without intermediate leakages. Modern tax administration has similarly witnessed unprecedented reforms with the adoption of faceless assessment and automated processing of returns. These structural reforms ensure that economic resources are allocated efficiently to priority sectors such as rural infrastructure, primary healthcare, public transport, and renewable energy. The role of assistants and inspectors in monitoring compliances, compiling statistical statements, and preparing analytical briefs is vital for the overall success of revenue administration. Candidates appearing for the data entry skill test must demonstrate steady speed and exceptional accuracy while transcribing economic and technical data.`,
  },
  {
    id: 'railway-rrb-ntpc-tst',
    passageCode: 'Id- 60105 - RRB NTPC Typing Skill Test - 12/09/2024',
    title: 'Railway RRB NTPC Senior Clerk-cum-Typist Skill Test',
    examTitle: 'RRB NTPC Typing Skill Test (TST) Official Simulator',
    category: 'RAILWAY',
    department: 'Railway Recruitment Control Board (RRB)',
    dateCreated: 'SEP 12, 2024',
    dateString: '12/09/2024 - S2',
    isNew: true,
    totalKeys: 2500,
    totalWords: 320,
    durationMinutes: 10,
    attemptsCount: 3890,
    difficulty: 'EASY',
    difficultyLabel: 'E',
    language: 'ENGLISH',
    keyboardLayout: 'QWERTY',
    theme: 'RAILWAY',
    backspaceRule: 'ALLOWED',
    targetSpeed: 30,
    minAccuracy: 95,
    inputLimitWords: 350,
    tags: ['NTPC', 'Railway', 'RRB', 'Clerk', 'English'],
    instructions: STANDARD_EXAM_INSTRUCTIONS,
    text: `Indian Railways is transitioning into a technologically advanced passenger and freight logistics network. With high density corridors being equipped with indigenous collision avoidance systems, freight transit times have improved considerably. Modernized railway stations now offer multi-modal connectivity, escalators, automated ticketing kiosks, and expansive concourses designed to handle large passenger volumes comfortably. Dedicated freight corridors have decongested primary trunk routes, allowing passenger express trains to operate with improved punctuality. Railway accounts and operating clerks handle continuous transaction documentation, requiring rapid, error-free typing capability on standard computer keyboards. The typing skill test is of qualifying nature and candidates must obtain a minimum of thirty words per minute in English or twenty-five words per minute in Hindi to secure their position in the final merit list.`,
  },
];

// Popular search keywords matching Page 1 screenshot
export const POPULAR_SEARCH_KEYWORDS = [
  'AHC',
  'AIIMS',
  'Agniveer',
  'BHU',
  'BSF',
  'Bombay',
  'KVS',
  'NTPC',
  'RSMSSB',
  'SPMCIL',
  'SSC CGL',
  'SSC CHSL',
  'UP Police',
  'UPSSSC',
  'View All',
];

export interface WordAnalysis {
  word: string;
  status: 'CORRECT' | 'FULL_MISTAKE' | 'HALF_MISTAKE' | 'OMISSION' | 'EXTRA' | 'UNTOUCHED';
  detail?: string;
}

export interface TypingEvaluationResult {
  totalWordsTyped: number;
  totalWordsGiven: number;
  fullMistakes: number;
  halfMistakes: number;
  netWrongWords: number;
  omissions: number;
  extraSpaces: number;
  backspaceCount: number;
  correctWords: number;
  grossSpeed: number; // WPM
  netSpeed: number; // WPM
  accuracy: number; // %
  isQualified: boolean;
  timeSpentSeconds: number;
  totalDurationSeconds: number;
  speedBasedOn: 'TIME_TAKEN' | 'FULL_DURATION';
  originalWordsAnalysis: WordAnalysis[];
  typedWordsAnalysis: WordAnalysis[];
}

/**
 * Standard Government Typing Evaluation Algorithm
 * Evaluates full mistakes, half mistakes, omissions, additions, gross/net speed, accuracy,
 * and produces word-by-word token analysis for the original and typed passages.
 */
export function evaluateTypingTest(params: {
  originalText: string;
  typedText: string;
  timeSpentSeconds: number;
  totalDurationSeconds: number;
  speedBasedOn: 'TIME_TAKEN' | 'FULL_DURATION';
  targetSpeed: number;
  minAccuracy: number;
  backspaceCount: number;
}): TypingEvaluationResult {
  const {
    originalText,
    typedText,
    timeSpentSeconds,
    totalDurationSeconds,
    speedBasedOn,
    targetSpeed,
    minAccuracy,
    backspaceCount,
  } = params;

  // Split into words by whitespace
  const origTokens = originalText.trim().split(/\s+/).filter(Boolean);
  const typedTokens = typedText.trim().split(/\s+/).filter(Boolean);

  const totalWordsGiven = origTokens.length;
  const totalWordsTyped = typedTokens.length;

  let correctWords = 0;
  let fullMistakes = 0;
  let halfMistakes = 0;
  let omissions = 0;
  let extraSpaces = 0;

  const originalWordsAnalysis: WordAnalysis[] = [];
  const typedWordsAnalysis: WordAnalysis[] = [];

  const maxLen = Math.max(origTokens.length, typedTokens.length);

  for (let i = 0; i < maxLen; i++) {
    const orig = origTokens[i];
    const typed = typedTokens[i];

    if (orig && typed) {
      if (orig === typed) {
        correctWords++;
        originalWordsAnalysis.push({ word: orig, status: 'CORRECT' });
        typedWordsAnalysis.push({ word: typed, status: 'CORRECT' });
      } else if (orig.toLowerCase() === typed.toLowerCase()) {
        // Capitalization mistake -> Half mistake
        halfMistakes++;
        originalWordsAnalysis.push({ word: orig, status: 'HALF_MISTAKE', detail: 'Capitalization Error' });
        typedWordsAnalysis.push({ word: typed, status: 'HALF_MISTAKE', detail: 'Capitalization Error' });
      } else {
        // Check punctuation difference
        const cleanOrig = orig.replace(/[^\w\s]/gi, '');
        const cleanTyped = typed.replace(/[^\w\s]/gi, '');
        if (cleanOrig === cleanTyped && cleanOrig.length > 0) {
          halfMistakes++;
          originalWordsAnalysis.push({ word: orig, status: 'HALF_MISTAKE', detail: 'Punctuation Error' });
          typedWordsAnalysis.push({ word: typed, status: 'HALF_MISTAKE', detail: 'Punctuation Error' });
        } else {
          // Full word spelling / substitution error
          fullMistakes++;
          originalWordsAnalysis.push({ word: orig, status: 'FULL_MISTAKE', detail: `Typed: "${typed}"` });
          typedWordsAnalysis.push({ word: typed, status: 'FULL_MISTAKE', detail: `Expected: "${orig}"` });
        }
      }
    } else if (orig && !typed) {
      // Omission (word in master text not typed)
      omissions++;
      fullMistakes++;
      originalWordsAnalysis.push({ word: orig, status: 'OMISSION', detail: 'Omitted' });
    } else if (!orig && typed) {
      // Extra word typed beyond master passage
      extraSpaces++;
      fullMistakes++;
      typedWordsAnalysis.push({ word: typed, status: 'EXTRA', detail: 'Extra Word' });
    }
  }

  // Net wrong words = Full Mistakes + (Half Mistakes * 0.5)
  const netWrongWords = fullMistakes + halfMistakes * 0.5;

  // Minutes calculation: based on toggle
  const minutes =
    speedBasedOn === 'TIME_TAKEN'
      ? Math.max(timeSpentSeconds / 60, 0.05)
      : Math.max(totalDurationSeconds / 60, 0.05);

  // Keystrokes count in typed text
  const totalKeystrokes = typedText.length;
  // Gross speed = (keystrokes / 5) / minutes
  const grossSpeed = Math.round(totalKeystrokes / 5 / minutes);

  // Net speed = Gross Speed - (Net Wrong Words / minutes)
  const penaltyWpm = netWrongWords / minutes;
  const netSpeed = Math.max(0, Math.round(grossSpeed - penaltyWpm));

  // Accuracy % = ((total words typed - net wrong words) / total words typed) * 100
  const accuracy =
    totalWordsTyped > 0
      ? Math.max(0, Math.min(100, Math.round(((totalWordsTyped - netWrongWords) / totalWordsTyped) * 1000) / 10))
      : 100;

  // Qualified check based on target cutoff speed and min accuracy
  const isQualified = netSpeed >= targetSpeed && accuracy >= minAccuracy;

  return {
    totalWordsTyped,
    totalWordsGiven,
    fullMistakes,
    halfMistakes,
    netWrongWords: Math.round(netWrongWords * 10) / 10,
    omissions,
    extraSpaces,
    backspaceCount,
    correctWords,
    grossSpeed,
    netSpeed,
    accuracy,
    isQualified,
    timeSpentSeconds,
    totalDurationSeconds,
    speedBasedOn,
    originalWordsAnalysis,
    typedWordsAnalysis,
  };
}
