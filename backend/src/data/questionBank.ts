export type Competency =
  | 'Analytical'
  | 'Technical'
  | 'Creative'
  | 'Communication'
  | 'Leadership'
  | 'Research';

export interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface Question {
  id: string;
  step: 1 | 2 | 3 | 4;
  question: string;
  options: QuestionOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  primaryCompetency: Competency;
  secondaryCompetency?: Competency;
  secondaryWeight?: number;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  marks: number;
  academicLevel: 'Foundational' | 'High School' | 'College' | 'All';
}

export interface SanitizedQuestion {
  id: string;
  step: 1 | 2 | 3 | 4;
  question: string;
  options: QuestionOption[];
  primaryCompetency: Competency;
  secondaryCompetency?: Competency;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  marks: number;
  academicLevel: 'Foundational' | 'High School' | 'College' | 'All';
}

export interface CompetencyScoreResult {
  marksEarned: number;
  totalMarks: number;
  percentage: number;
}

export interface AssessmentEvaluationResult {
  totalMarksEarned: number;
  totalMarksAvailable: number;
  overallPercentage: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  performance: string;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  competencyScores: Record<Competency, number>;
  competencyDetails: Record<Competency, CompetencyScoreResult>;
  strongestCompetency: Competency;
  needsImprovement: Competency[];
  questionResults: {
    questionId: string;
    studentAnswer?: string;
    correctAnswer: string;
    isCorrect: boolean;
    marksAwarded: number;
    explanation: string;
    primaryCompetency: Competency;
  }[];
  topicFeedback: { topic: string; feedback: string; mastered: boolean }[];
  recommendedNextSteps: string[];
}

export const QUESTION_BANK: Question[] = [
  // ==========================================
  // 1. ANALYTICAL COMPETENCY (12 Questions)
  // ==========================================
  {
    id: 'q_ana_01',
    step: 2,
    question: 'Consider the numerical sequence: 2, 6, 12, 20, 30, ... What is the next number in this sequence?',
    options: [
      { id: 'A', text: '40' },
      { id: 'B', text: '42' },
      { id: 'C', text: '44' },
      { id: 'D', text: '46' }
    ],
    correctAnswer: 'B',
    explanation: 'The differences between consecutive terms increase by 2: +4, +6, +8, +10. Therefore, the next difference is +12, making 30 + 12 = 42 (or n * (n+1)).',
    primaryCompetency: 'Analytical',
    topic: 'Patterns & Sequences',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_ana_02',
    step: 2,
    question: 'If all Bloomers are Whims, and all Whims are Zips, which of the following statements MUST be logically true?',
    options: [
      { id: 'A', text: 'All Zips are Bloomers' },
      { id: 'B', text: 'All Bloomers are Zips' },
      { id: 'C', text: 'No Zips are Bloomers' },
      { id: 'D', text: 'Some Bloomers are not Whims' }
    ],
    correctAnswer: 'B',
    explanation: 'By the transitive property of categorical syllogisms: Bloomers ⊆ Whims ⊆ Zips. Therefore, every Bloomer is necessarily a Zip.',
    primaryCompetency: 'Analytical',
    secondaryCompetency: 'Research',
    topic: 'Logical Syllogisms',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_ana_03',
    step: 1,
    question: 'A computer server processes 150 requests in 3 seconds. Assuming a constant processing rate, how many requests will it process in 12 seconds?',
    options: [
      { id: 'A', text: '450' },
      { id: 'B', text: '500' },
      { id: 'C', text: '600' },
      { id: 'D', text: '750' }
    ],
    correctAnswer: 'C',
    explanation: 'Rate = 150 requests / 3 seconds = 50 requests/second. In 12 seconds: 50 * 12 = 600 requests.',
    primaryCompetency: 'Analytical',
    secondaryCompetency: 'Technical',
    topic: 'Rate & Proportion',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_ana_04',
    step: 2,
    question: 'What is the logical negation of the proposition: "All students in the class passed the examination"?',
    options: [
      { id: 'A', text: 'No students in the class passed the examination.' },
      { id: 'B', text: 'At least one student in the class did not pass the examination.' },
      { id: 'C', text: 'All students in the class failed the examination.' },
      { id: 'D', text: 'Most students in the class did not pass the examination.' }
    ],
    correctAnswer: 'B',
    explanation: 'The logical negation of a universal affirmative ("For all x, P(x)") is an existential negative ("There exists at least one x such that NOT P(x)").',
    primaryCompetency: 'Analytical',
    topic: 'Deductive Logic',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_ana_05',
    step: 2,
    question: 'In a dataset containing the values [4, 8, 12, 16, 20, 100], which measure of central tendency is least affected by the outlier (100)?',
    options: [
      { id: 'A', text: 'Mean' },
      { id: 'B', text: 'Median' },
      { id: 'C', text: 'Range' },
      { id: 'D', text: 'Standard Deviation' }
    ],
    correctAnswer: 'B',
    explanation: 'The median is a non-parametric statistic resistant to extreme outliers, whereas the mean, range, and standard deviation are directly skewed by the value 100.',
    primaryCompetency: 'Analytical',
    secondaryCompetency: 'Research',
    topic: 'Data Interpretation',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_ana_06',
    step: 2,
    question: 'A software error rate decreases from 8% to 2% after a security patch. By what percentage did the error rate decrease relative to its original rate?',
    options: [
      { id: 'A', text: '6%' },
      { id: 'B', text: '25%' },
      { id: 'C', text: '75%' },
      { id: 'D', text: '300%' }
    ],
    correctAnswer: 'C',
    explanation: 'Relative percentage reduction = ((8 - 2) / 8) * 100 = (6 / 8) * 100 = 75%. Note that 6% represents the absolute percentage point drop, not relative decrease.',
    primaryCompetency: 'Analytical',
    topic: 'Mathematical Logic',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_ana_07',
    step: 2,
    question: 'Look at the letter-pair pattern: AZ, BY, CX, DW, ... What is the next pair?',
    options: [
      { id: 'A', text: 'EV' },
      { id: 'B', text: 'EU' },
      { id: 'C', text: 'FU' },
      { id: 'D', text: 'EW' }
    ],
    correctAnswer: 'A',
    explanation: 'The first letter moves forward alphabetically (A, B, C, D, E), while the second letter moves backward (Z, Y, X, W, V). The next pair is EV.',
    primaryCompetency: 'Analytical',
    topic: 'Patterns & Sequences',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_ana_08',
    step: 2,
    question: 'If variable X is greater than Y, Y is greater than Z, and Z equals W, which relationship MUST be true?',
    options: [
      { id: 'A', text: 'X < W' },
      { id: 'B', text: 'X > W' },
      { id: 'C', text: 'Y = W' },
      { id: 'D', text: 'X + Y = Z + W' }
    ],
    correctAnswer: 'B',
    explanation: 'Since X > Y and Y > Z, it follows that X > Z. Substituting W for Z gives X > W.',
    primaryCompetency: 'Analytical',
    topic: 'Inequalities & Logic',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_ana_09',
    step: 2,
    question: 'In a group of 100 students, 60 study Python, 40 study Java, and 20 study both. How many students study NEITHER Python nor Java?',
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '20' },
      { id: 'C', text: '30' },
      { id: 'D', text: '40' }
    ],
    correctAnswer: 'B',
    explanation: 'By the Principle of Inclusion-Exclusion: Total studying either = 60 + 40 - 20 = 80. Students studying neither = 100 - 80 = 20.',
    primaryCompetency: 'Analytical',
    secondaryCompetency: 'Technical',
    topic: 'Set Theory & Venn Diagrams',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_ana_10',
    step: 1,
    question: 'At exactly 3:00, what is the interior angle formed between the hour hand and the minute hand of an analog clock?',
    options: [
      { id: 'A', text: '45 degrees' },
      { id: 'B', text: '60 degrees' },
      { id: 'C', text: '90 degrees' },
      { id: 'D', text: '120 degrees' }
    ],
    correctAnswer: 'C',
    explanation: 'A clock face is 360 degrees divided into 12 hours (30 degrees per hour). At 3:00, the hands are 3 hours apart: 3 * 30 = 90 degrees.',
    primaryCompetency: 'Analytical',
    topic: 'Geometric Reasoning',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_ana_11',
    step: 2,
    question: 'On a physical speed vs. time graph, what physical quantity does the area under the curve represent?',
    options: [
      { id: 'A', text: 'Acceleration' },
      { id: 'B', text: 'Total distance traveled' },
      { id: 'C', text: 'Momentum' },
      { id: 'D', text: 'Kinetic energy' }
    ],
    correctAnswer: 'B',
    explanation: 'Integrating speed with respect to time (Speed * Time) yields distance. The area under a speed-time curve represents total distance traveled.',
    primaryCompetency: 'Analytical',
    secondaryCompetency: 'Technical',
    topic: 'Graph Interpretation',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_ana_12',
    step: 2,
    question: 'You have two coins totaling $0.30, and one of them is NOT a nickel (5 cents). What are the two coins?',
    options: [
      { id: 'A', text: 'It is mathematically impossible.' },
      { id: 'B', text: 'A quarter (25 cents) and a nickel (5 cents).' },
      { id: 'C', text: 'Three dimes.' },
      { id: 'D', text: 'Two fifteen-cent tokens.' }
    ],
    correctAnswer: 'B',
    explanation: 'One of the coins is a quarter (which is not a nickel), and the other coin is indeed a nickel! The riddle specifies that ONE of them is not a nickel.',
    primaryCompetency: 'Analytical',
    topic: 'Critical Thinking Riddles',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'All'
  },

  // ==========================================
  // 2. TECHNICAL COMPETENCY (12 Questions)
  // ==========================================
  {
    id: 'q_tech_01',
    step: 3,
    question: 'Which fundamental data structure operates strictly on a First-In, First-Out (FIFO) access order?',
    options: [
      { id: 'A', text: 'Stack' },
      { id: 'B', text: 'Queue' },
      { id: 'C', text: 'Binary Tree' },
      { id: 'D', text: 'Hash Table' }
    ],
    correctAnswer: 'B',
    explanation: 'A Queue enforces FIFO (First-In, First-Out), like a line of people waiting. In contrast, a Stack operates on LIFO (Last-In, First-Out).',
    primaryCompetency: 'Technical',
    secondaryCompetency: 'Analytical',
    topic: 'Data Structures',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_tech_02',
    step: 3,
    question: 'What is the primary role of the Domain Name System (DNS) in computer networking?',
    options: [
      { id: 'A', text: 'Encrypting passwords before transmission over Wi-Fi' },
      { id: 'B', text: 'Translating human-readable domain names into IP addresses' },
      { id: 'C', text: 'Allocating hard drive space on remote servers' },
      { id: 'D', text: 'Scanning downloaded files for malware' }
    ],
    correctAnswer: 'B',
    explanation: 'DNS functions as the phonebook of the internet, mapping domain names (such as skillpath.ai) to machine-routable IP addresses.',
    primaryCompetency: 'Technical',
    topic: 'Networking & Web',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_tech_03',
    step: 3,
    question: 'In JavaScript and TypeScript, what does the expression 5 + "5" evaluate to?',
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '"55"' },
      { id: 'C', text: 'NaN' },
      { id: 'D', text: 'TypeError' }
    ],
    correctAnswer: 'B',
    explanation: 'When the + operator is used with a number and a string, JavaScript performs type coercion and concatenates them into the string "55".',
    primaryCompetency: 'Technical',
    topic: 'Programming Fundamentals',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_tech_04',
    step: 3,
    question: 'Which cryptographic protocol is used to secure communications between a web browser and a web server in HTTPS?',
    options: [
      { id: 'A', text: 'TLS (Transport Layer Security)' },
      { id: 'B', text: 'FTP (File Transfer Protocol)' },
      { id: 'C', text: 'DNSSEC only' },
      { id: 'D', text: 'SNMP' }
    ],
    correctAnswer: 'A',
    explanation: 'HTTPS relies on TLS (and formerly SSL) to provide asymmetric and symmetric encryption, authentication, and data integrity over the web.',
    primaryCompetency: 'Technical',
    topic: 'Cybersecurity Basics',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_tech_05',
    step: 3,
    question: 'What is the average time complexity for searching an element in a balanced Binary Search Tree (BST) with n nodes?',
    options: [
      { id: 'A', text: 'O(1)' },
      { id: 'B', text: 'O(log n)' },
      { id: 'C', text: 'O(n)' },
      { id: 'D', text: 'O(n^2)' }
    ],
    correctAnswer: 'B',
    explanation: 'Because each comparison halves the remaining search space in a balanced BST, the average search time is logarithmic: O(log n).',
    primaryCompetency: 'Technical',
    secondaryCompetency: 'Analytical',
    topic: 'Algorithms & Complexity',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_tech_06',
    step: 3,
    question: 'Which of the following practices is the most effective defense against SQL Injection vulnerabilities in backend databases?',
    options: [
      { id: 'A', text: 'Concatenating user inputs directly into SQL strings' },
      { id: 'B', text: 'Using Parameterized Queries (Prepared Statements)' },
      { id: 'C', text: 'Increasing database RAM' },
      { id: 'D', text: 'Using GET requests instead of POST requests' }
    ],
    correctAnswer: 'B',
    explanation: 'Parameterized queries separate SQL code from user-supplied data, ensuring input parameters are treated strictly as literals, preventing injection.',
    primaryCompetency: 'Technical',
    topic: 'Cybersecurity Basics',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_tech_07',
    step: 1,
    question: 'What is the primary function of a CPU cache memory in a computer system?',
    options: [
      { id: 'A', text: 'Permanent storage for files after shutdown' },
      { id: 'B', text: 'Ultra-fast temporary storage for frequently accessed instructions near the processor' },
      { id: 'C', text: 'Managing internet router connections' },
      { id: 'D', text: 'Rendering 3D polygon graphics' }
    ],
    correctAnswer: 'B',
    explanation: 'CPU cache (L1, L2, L3) sits directly on or adjacent to the processor core to provide low-latency access to frequently needed instructions and data.',
    primaryCompetency: 'Technical',
    topic: 'Computer Hardware Architecture',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_tech_08',
    step: 3,
    question: 'In Git version control, which command creates a new branch and immediately switches your working directory to it?',
    options: [
      { id: 'A', text: 'git branch -new' },
      { id: 'B', text: 'git checkout -b <branch-name>' },
      { id: 'C', text: 'git merge <branch-name>' },
      { id: 'D', text: 'git commit -b' }
    ],
    correctAnswer: 'B',
    explanation: '`git checkout -b <branch-name>` (or `git switch -c <branch-name>`) creates the branch if it does not exist and checks it out immediately.',
    primaryCompetency: 'Technical',
    topic: 'Developer Tools',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_tech_09',
    step: 3,
    question: 'What is the core distinction between a Relational Database (SQL) and a Document-based Database (NoSQL)?',
    options: [
      { id: 'A', text: 'Relational databases cannot store numbers' },
      { id: 'B', text: 'Relational databases use tables with fixed schemas; document databases store semi-structured JSON-like documents' },
      { id: 'C', text: 'NoSQL databases do not require any disk storage' },
      { id: 'D', text: 'Relational databases run only on personal computers' }
    ],
    correctAnswer: 'B',
    explanation: 'Relational databases (MySQL, PostgreSQL) organize data into structured tables with foreign keys, whereas NoSQL document stores (MongoDB) hold flexible JSON documents.',
    primaryCompetency: 'Technical',
    topic: 'Database Systems',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_tech_10',
    step: 3,
    question: 'In Object-Oriented Programming (OOP), what term describes bundling data and methods into a single unit while hiding internal implementation details?',
    options: [
      { id: 'A', text: 'Encapsulation' },
      { id: 'B', text: 'Polymorphism' },
      { id: 'C', text: 'Compilation' },
      { id: 'D', text: 'Iteration' }
    ],
    correctAnswer: 'A',
    explanation: 'Encapsulation restricts direct access to some of an object components and prevents accidental modification through private fields and public getters/setters.',
    primaryCompetency: 'Technical',
    topic: 'Programming Concepts',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_tech_11',
    step: 3,
    question: 'What type of cyber attack involves flooding a target web server with overwhelming traffic from thousands of compromised devices?',
    options: [
      { id: 'A', text: 'Phishing email attack' },
      { id: 'B', text: 'Distributed Denial of Service (DDoS)' },
      { id: 'C', text: 'Cross-Site Scripting (XSS)' },
      { id: 'D', text: 'Buffer Overflow' }
    ],
    correctAnswer: 'B',
    explanation: 'A DDoS (Distributed Denial of Service) attack harnesses a botnet of infected machines to exhaust the server bandwidth or compute capacity.',
    primaryCompetency: 'Technical',
    topic: 'Cybersecurity Basics',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_tech_12',
    step: 1,
    question: 'What does API stand for, and what is its primary purpose in modern software development?',
    options: [
      { id: 'A', text: 'Application Programming Interface; enables different software applications to communicate and exchange data' },
      { id: 'B', text: 'Automated Processing Index; organizes files in folders' },
      { id: 'C', text: 'Advanced Protocol Instruction; compiles machine code' },
      { id: 'D', text: 'Applied Pixel Image; renders vector graphics on mobile' }
    ],
    correctAnswer: 'A',
    explanation: 'An Application Programming Interface (API) defines a contract of endpoints, requests, and responses allowing diverse systems to communicate seamlessly.',
    primaryCompetency: 'Technical',
    topic: 'Software Architecture',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },

  // ==========================================
  // 3. CREATIVE COMPETENCY (12 Questions)
  // ==========================================
  {
    id: 'q_cre_01',
    step: 4,
    question: 'In the Stanford d.school Design Thinking framework, what is the FIRST fundamental phase?',
    options: [
      { id: 'A', text: 'Prototype' },
      { id: 'B', text: 'Empathize' },
      { id: 'C', text: 'Ideate' },
      { id: 'D', text: 'Test' }
    ],
    correctAnswer: 'B',
    explanation: 'Design Thinking begins with Empathy: observing, engaging, and listening to users to understand their lived experiences and implicit pain points.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Research',
    topic: 'Design Thinking',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_cre_02',
    step: 4,
    question: 'In visual UI/UX layout design, what essential purpose does "negative space" (white space) serve?',
    options: [
      { id: 'A', text: 'It indicates that the web server failed to load graphic assets' },
      { id: 'B', text: 'It creates visual breathing room, reduces cognitive fatigue, and accentuates focal elements' },
      { id: 'C', text: 'It decreases mobile data consumption by deleting text' },
      { id: 'D', text: 'It is an accidental byproduct of outdated CSS' }
    ],
    correctAnswer: 'B',
    explanation: 'Negative space is an intentional design choice that prevents cognitive overload, establishes visual hierarchy, and leads the user eye naturally.',
    primaryCompetency: 'Creative',
    topic: 'UI/UX Visual Principles',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_cre_03',
    step: 1,
    question: 'Which color harmony scheme utilizes two colors located directly opposite one another on the traditional 12-hue color wheel?',
    options: [
      { id: 'A', text: 'Monochromatic' },
      { id: 'B', text: 'Analogous' },
      { id: 'C', text: 'Complementary' },
      { id: 'D', text: 'Triadic' }
    ],
    correctAnswer: 'C',
    explanation: 'Complementary colors (such as blue and orange, or purple and yellow) sit opposite each other on the color wheel, creating maximum visual contrast.',
    primaryCompetency: 'Creative',
    topic: 'Color Theory',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_cre_04',
    step: 4,
    question: 'When an innovation team practices "divergent thinking" during brainstorming, what is their primary objective?',
    options: [
      { id: 'A', text: 'Immediately criticize and filter down to a single conservative option' },
      { id: 'B', text: 'Generate a broad, unconstrained quantity of diverse ideas and perspectives without premature judgment' },
      { id: 'C', text: 'Calculate the financial cost of a prototype' },
      { id: 'D', text: 'Vote on the final marketing slogan' }
    ],
    correctAnswer: 'B',
    explanation: 'Divergent thinking explores many possible solutions in a free-flowing manner to uncover non-obvious connections before convergent thinking selects the best one.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Leadership',
    topic: 'Lateral Thinking & Ideation',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_cre_05',
    step: 4,
    question: 'In digital product design, what is a "user persona"?',
    options: [
      { id: 'A', text: 'A real customer personal identification number' },
      { id: 'B', text: 'A semi-fictional, research-backed archetype representing key goals, behaviors, and challenges of a user segment' },
      { id: 'C', text: 'The biography of the company founder' },
      { id: 'D', text: 'A 3D avatar used in video games' }
    ],
    correctAnswer: 'B',
    explanation: 'User personas synthesize ethnographic and behavioral research into memorable archetypes that keep product teams focused on real human needs.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Research',
    topic: 'User Experience Research',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_cre_06',
    step: 4,
    question: 'A classic lateral thinking problem: Office workers complained that building elevators were intolerably slow. The most creative and cost-effective solution was:',
    options: [
      { id: 'A', text: 'Demolishing the elevator shafts to install expensive high-speed rocket motors' },
      { id: 'B', text: 'Installing full-length mirrors next to elevators so people occupied themselves and perceived wait times as much shorter' },
      { id: 'C', text: 'Forcing all employees to take the stairs' },
      { id: 'D', text: 'Fining workers who arrived during peak hours' }
    ],
    correctAnswer: 'B',
    explanation: 'This famous case in problem reframing showed that the real problem was not mechanical elevator speed, but passenger boredom during waiting.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Analytical',
    topic: 'Problem Reframing',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_cre_07',
    step: 4,
    question: 'What is the primary role of a "low-fidelity wireframe" before writing code for an application?',
    options: [
      { id: 'A', text: 'Finalizing pixel-perfect color gradients and production assets' },
      { id: 'B', text: 'Rapidly mapping out information architecture, layout structure, and navigation flow without visual distraction' },
      { id: 'C', text: 'Conducting automated security penetration tests' },
      { id: 'D', text: 'Writing terms of service legal agreements' }
    ],
    correctAnswer: 'B',
    explanation: 'Low-fidelity wireframes strip away styling details so teams can iterate rapidly on core functionality, user journey, and content layout.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Technical',
    topic: 'Prototyping & UX',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_cre_08',
    step: 4,
    question: 'Which UX design principle states that the time required to rapidly move to a target area is a function of the target distance and size?',
    options: [
      { id: 'A', text: "Fitts's Law" },
      { id: 'B', text: "Moore's Law" },
      { id: 'C', text: "Hick's Law" },
      { id: 'D', text: "Conway's Law" }
    ],
    correctAnswer: 'A',
    explanation: "Fitts's Law models human movement: larger interactive buttons positioned close to the user cursor/thumb are significantly faster and easier to tap accurately.",
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Analytical',
    topic: 'UX Laws & Psychology',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_cre_09',
    step: 1,
    question: 'In digital accessibility (WCAG), why is sufficient color contrast between text and background critical?',
    options: [
      { id: 'A', text: 'It prevents computer screens from overheating' },
      { id: 'B', text: 'It ensures content is legible for individuals with low vision, color blindness, or in bright sunlight' },
      { id: 'C', text: 'It reduces website hosting bandwidth costs' },
      { id: 'D', text: 'It is required to pass search engine spelling tests' }
    ],
    correctAnswer: 'B',
    explanation: 'WCAG contrast standards guarantee that text is distinguishable for all users, including those with visual impairments or situational lighting limits.',
    primaryCompetency: 'Creative',
    topic: 'Inclusive Design',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_cre_10',
    step: 4,
    question: 'What is the purpose of an A/B split test in digital user experience design?',
    options: [
      { id: 'A', text: 'Testing whether keyboard keys A and B are mechanically functioning' },
      { id: 'B', text: 'Comparing two design variants live with users to empirically measure which variant performs better against a defined goal' },
      { id: 'C', text: 'Checking if code compiles on two different operating systems' },
      { id: 'D', text: 'Splitting database records into two alphabetical partitions' }
    ],
    correctAnswer: 'B',
    explanation: 'A/B testing exposes randomized subsets of users to variation A vs variation B to validate creative hypotheses with real behavioral data.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Research',
    topic: 'Design Validation',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_cre_11',
    step: 4,
    question: 'What is "visual hierarchy" and how is it primarily established in a digital interface?',
    options: [
      { id: 'A', text: 'Listing employees by executive rank on an about page' },
      { id: 'B', text: 'Arranging interface elements using size, weight, contrast, and spacing to guide the viewer attention in order of importance' },
      { id: 'C', text: 'Using only bright neon colors across the entire screen' },
      { id: 'D', text: 'Ensuring all images are square shaped' }
    ],
    correctAnswer: 'B',
    explanation: 'Visual hierarchy guides the user scan path: dominant headings catch the eye first, followed by supportive subtext and calls-to-action.',
    primaryCompetency: 'Creative',
    topic: 'Visual Communication',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_cre_12',
    step: 4,
    question: 'In narrative communication and creative presentations, what is the purpose of the "hook"?',
    options: [
      { id: 'A', text: 'A concluding bibliography slide' },
      { id: 'B', text: 'A compelling opening statement, story, or question that seizes the audience emotional and intellectual curiosity immediately' },
      { id: 'C', text: 'A technical disclaimer' },
      { id: 'D', text: 'A font formatting style' }
    ],
    correctAnswer: 'B',
    explanation: 'The hook creates an immediate connection within the first seconds, making the listener care deeply about the core message that follows.',
    primaryCompetency: 'Creative',
    secondaryCompetency: 'Communication',
    topic: 'Storytelling & Engagement',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },

  // ==========================================
  // 4. COMMUNICATION COMPETENCY (12 Questions)
  // ==========================================
  {
    id: 'q_com_01',
    step: 4,
    question: 'Which of the following actions is a foundational cornerstone of genuine "active listening"?',
    options: [
      { id: 'A', text: 'Thinking about your counter-argument while the other person is still speaking' },
      { id: 'B', text: 'Paraphrasing and reflecting back what the speaker expressed to ensure shared understanding before responding' },
      { id: 'C', text: 'Interrupting immediately whenever you spot a minor factual error' },
      { id: 'D', text: 'Checking incoming phone notifications during a 1-on-1 discussion' }
    ],
    correctAnswer: 'B',
    explanation: 'Active listening requires full presence: withholding judgment, summarizing the speaker message in your own words, and verifying comprehension.',
    primaryCompetency: 'Communication',
    topic: 'Active Listening',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_com_02',
    step: 4,
    question: 'When presenting complex data to a non-technical audience, which communication practice is most effective?',
    options: [
      { id: 'A', text: 'Using dense mathematical notation and acronyms to establish authority' },
      { id: 'B', text: 'Using clear real-world analogies, concrete takeaways, and visual summaries while omitting unnecessary jargon' },
      { id: 'C', text: 'Reading code line-by-line off a presentation slide' },
      { id: 'D', text: 'Refusing to answer questions until the final slide' }
    ],
    correctAnswer: 'B',
    explanation: 'Great communicators adapt their language to their listeners, translating complex mechanics into intuitive real-world impacts.',
    primaryCompetency: 'Communication',
    secondaryCompetency: 'Leadership',
    topic: 'Audience Adaptation',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_com_03',
    step: 4,
    question: 'In professional written communication, what does the "BLUF" framework recommend?',
    options: [
      { id: 'A', text: 'Bottom Line Up Front: State the core conclusion, request, or recommendation in the very first sentence' },
      { id: 'B', text: 'Backwards Logic Under Fire: Hide conclusions at the end of long paragraphs' },
      { id: 'C', text: 'Brief Letters Using Fiction: Exaggerate project metrics' },
      { id: 'D', text: 'Bilingual Language Unified Format' }
    ],
    correctAnswer: 'A',
    explanation: 'BLUF (Bottom Line Up Front) respects the reader time by delivering the critical insight or action request immediately, followed by context.',
    primaryCompetency: 'Communication',
    topic: 'Business Writing',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_com_04',
    step: 4,
    question: 'A colleague sends a project email that appears curt and dismissive. What is the most constructive first response?',
    options: [
      { id: 'A', text: 'Reply all with an equally aggressive retort to defend your pride' },
      { id: 'B', text: 'Assume positive intent, address the factual points neutrally, or propose a brief synchronous audio/video sync to clarify' },
      { id: 'C', text: 'Forward the message to the CEO immediately with a complaint' },
      { id: 'D', text: 'Ignore all further collaboration with that colleague indefinitely' }
    ],
    correctAnswer: 'B',
    explanation: 'Written communication frequently strips away vocal tone. Professional communicators assume positive intent and de-escalate through clear, neutral dialogue.',
    primaryCompetency: 'Communication',
    secondaryCompetency: 'Leadership',
    topic: 'Conflict Resolution',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_com_05',
    step: 4,
    question: 'Which phrasing represents the most constructive way to deliver peer review feedback?',
    options: [
      { id: 'A', text: '"Your report is terrible and shows you did not pay attention."' },
      { id: 'B', text: '"I noticed the data analysis in Section 2 lacks citations for the 2025 metrics. Adding those references would strengthen the credibility."' },
      { id: 'C', text: '"I would never write it this way."' },
      { id: 'D', text: '"Everything looks fine, whatever."' }
    ],
    correctAnswer: 'B',
    explanation: 'Effective feedback is actionable, specific, and focused on the work rather than personal traits, providing a clear path to improvement.',
    primaryCompetency: 'Communication',
    topic: 'Constructive Feedback',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_com_06',
    step: 1,
    question: 'Which of the following sentences exhibits the highest clarity, precision, and economy of words?',
    options: [
      { id: 'A', text: 'It is widely believed that in all probability our team will endeavor to complete the task by tomorrow.' },
      { id: 'B', text: 'Our team will complete the task by tomorrow.' },
      { id: 'C', text: 'Due to the fact that tomorrow is the day, completion of the task is what our team will do.' },
      { id: 'D', text: 'There is a possibility of our task being done tomorrow by us.' }
    ],
    correctAnswer: 'B',
    explanation: 'Option B is active, concise, unambiguous, and eliminates redundant filler phrases without losing any essential meaning.',
    primaryCompetency: 'Communication',
    topic: 'Writing Clarity',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_com_07',
    step: 4,
    question: 'What is the primary function of establishing a structured agenda prior to a collaborative team meeting?',
    options: [
      { id: 'A', text: 'To prove that the meeting organizer is in authority' },
      { id: 'B', text: 'To clarify purpose, allocate focused time per topic, and enable participants to prepare thoughtful input in advance' },
      { id: 'C', text: 'To ensure meetings last at least two hours' },
      { id: 'D', text: 'To replace the need for taking any meeting notes' }
    ],
    correctAnswer: 'B',
    explanation: 'Agendas anchor discussions to tangible outcomes, respect attendees time, and keep conversations from drifting into unproductive tangents.',
    primaryCompetency: 'Communication',
    secondaryCompetency: 'Leadership',
    topic: 'Meeting Management',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_com_08',
    step: 4,
    question: 'In intercultural and cross-border teams, what communication awareness is most valuable?',
    options: [
      { id: 'A', text: 'Assuming that every culture interprets idioms and humor identically' },
      { id: 'B', text: 'Being mindful of differing cultural norms regarding directness, non-verbal cues, and colloquial expressions' },
      { id: 'C', text: 'Speaking louder if someone does not understand an English slang phrase' },
      { id: 'D', text: 'Restricting all conversations to single-word emails' }
    ],
    correctAnswer: 'B',
    explanation: 'Cross-cultural competence involves avoiding localized slang, verifying understanding patiently, and respecting varied communication styles.',
    primaryCompetency: 'Communication',
    topic: 'Cross-Cultural Communication',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_com_09',
    step: 4,
    question: 'When communicating bad news or a project delay to a client, what is the best professional approach?',
    options: [
      { id: 'A', text: 'Wait until after the deadline passes and hope they do not notice' },
      { id: 'B', text: 'Communicate proactively as soon as the issue is verified, explain root causes plainly, and present concrete recovery options' },
      { id: 'C', text: 'Blame junior colleagues or external vendors' },
      { id: 'D', text: 'Send an encrypted email that requires special software to open' }
    ],
    correctAnswer: 'B',
    explanation: 'Transparency preserves client trust. Early notification paired with realistic solutions allows partners to adapt their own schedules.',
    primaryCompetency: 'Communication',
    secondaryCompetency: 'Leadership',
    topic: 'Crisis Communication',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_com_10',
    step: 4,
    question: 'What non-verbal signal best demonstrates active engagement and openness during a video conference?',
    options: [
      { id: 'A', text: 'Looking directly toward the webcam, nodding in recognition, and maintaining an upright, attentive posture' },
      { id: 'B', text: 'Slouching away with arms tightly crossed and looking at a second monitor continuously' },
      { id: 'C', text: 'Keeping your camera off and remaining silent for an entire hour' },
      { id: 'D', text: 'Typing loudly on an unmuted mechanical keyboard' }
    ],
    correctAnswer: 'A',
    explanation: 'In remote communication, deliberate visual signals such as facing the camera and nodding simulate eye contact and reinforce connection.',
    primaryCompetency: 'Communication',
    topic: 'Non-Verbal Communication',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_com_11',
    step: 1,
    question: 'What is the primary role of an Executive Summary in a 40-page technical feasibility report?',
    options: [
      { id: 'A', text: 'To list the names of all printer and software vendors' },
      { id: 'B', text: 'To distill key findings, strategic implications, and actionable recommendations for decision-makers who lack time to read all 40 pages' },
      { id: 'C', text: 'To provide a glossary of everyday dictionary words' },
      { id: 'D', text: 'To serve as a copyright license agreement' }
    ],
    correctAnswer: 'B',
    explanation: 'Executive summaries allow stakeholders to understand the core problem, evidence, and strategic decision without getting bogged down in minutiae.',
    primaryCompetency: 'Communication',
    secondaryCompetency: 'Leadership',
    topic: 'Report Synthesis',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_com_12',
    step: 4,
    question: 'When crafting a persuasive presentation to secure funding for an NGO project, which element creates the strongest emotional resonance?',
    options: [
      { id: 'A', text: 'Unformatted tables containing 10,000 raw numbers' },
      { id: 'B', text: 'A human-centered narrative depicting how an individual life was transformed, backed by empirical aggregate impact metrics' },
      { id: 'C', text: 'Reading legal bylaws word-for-word' },
      { id: 'D', text: 'Apologizing repeatedly for taking up the audience time' }
    ],
    correctAnswer: 'B',
    explanation: 'Persuasion balances pathos (human story) and logos (data). Individual human narratives make statistics meaningful and memorable.',
    primaryCompetency: 'Communication',
    secondaryCompetency: 'Creative',
    topic: 'Persuasion & Advocacy',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },

  // ==========================================
  // 5. LEADERSHIP COMPETENCY (12 Questions)
  // ==========================================
  {
    id: 'q_lea_01',
    step: 4,
    question: 'When delegating a significant project milestone to a team member, what is the most empowering leadership behavior?',
    options: [
      { id: 'A', text: 'Prescribing every single mouse-click and checking in every 15 minutes' },
      { id: 'B', text: 'Clarifying the desired outcome, agreeing on success metrics, providing required resources, and granting autonomy over execution' },
      { id: 'C', text: 'Assigning the task without any context and walking away completely' },
      { id: 'D', text: 'Taking the task back the instant any small mistake occurs' }
    ],
    correctAnswer: 'B',
    explanation: 'Effective delegation focuses on outcomes rather than methods, fostering ownership, skill development, and accountability.',
    primaryCompetency: 'Leadership',
    topic: 'Effective Delegation',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_lea_02',
    step: 4,
    question: 'In modern organizational psychology, what does the term "Psychological Safety" within a high-performing team mean?',
    options: [
      { id: 'A', text: 'Installing security cameras in the breakroom' },
      { id: 'B', text: 'A shared belief that team members can speak up, ask questions, propose wild ideas, and acknowledge mistakes without fear of humiliation' },
      { id: 'C', text: 'Never giving critical feedback under any circumstances' },
      { id: 'D', text: 'Eliminating all project deadlines' }
    ],
    correctAnswer: 'B',
    explanation: 'Research (including Google Project Aristotle) proves psychological safety is the #1 predictor of team effectiveness and innovative breakthroughs.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Communication',
    topic: 'Team Culture & Dynamics',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_lea_03',
    step: 4,
    question: 'According to the Eisenhower Matrix for priority management, how should tasks categorized as "Urgent but Not Important" be handled?',
    options: [
      { id: 'A', text: 'Do them immediately yourself at all costs' },
      { id: 'B', text: 'Delegate them or automate them where possible' },
      { id: 'C', text: 'Spend the entire workday on them' },
      { id: 'D', text: 'Schedule them for your prime deep-work creative hours' }
    ],
    correctAnswer: 'B',
    explanation: 'Urgent but Not Important tasks (e.g. routine interruptions) consume valuable cognitive bandwidth and should be delegated or streamlined.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Analytical',
    topic: 'Time & Priority Management',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_lea_04',
    step: 4,
    question: 'Two talented engineers on your project team have reached a bitter impasse over which frontend framework to adopt. What should the team leader do?',
    options: [
      { id: 'A', text: 'Flip a coin and tell them to stop complaining' },
      { id: 'B', text: 'Facilitate an objective decision matrix evaluating framework options against agreed project criteria (performance, team skills, maintenance)' },
      { id: 'C', text: 'Fire whichever engineer has less seniority' },
      { id: 'D', text: 'Postpone the project indefinitely until they agree naturally' }
    ],
    correctAnswer: 'B',
    explanation: 'Leaders depersonalize conflict by redirecting debate back to objective project requirements, user needs, and empirical trade-offs.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Analytical',
    topic: 'Conflict Management',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_lea_05',
    step: 4,
    question: 'What is the core philosophy behind "Servant Leadership"?',
    options: [
      { id: 'A', text: 'Leaders should wait on employees at lunch counters' },
      { id: 'B', text: 'The leader primary obligation is to serve the team by removing blockers, developing people, and aligning work with shared purpose' },
      { id: 'C', text: 'Leaders should never make firm decisions' },
      { id: 'D', text: 'Employees should have no accountability for results' }
    ],
    correctAnswer: 'B',
    explanation: 'Servant leaders invert the traditional pyramid: their power is invested in uplifting their team members and facilitating their collective success.',
    primaryCompetency: 'Leadership',
    topic: 'Leadership Philosophies',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_lea_06',
    step: 4,
    question: 'When a critical production bug causes downtime due to an oversight by your team, what is the hallmark of ethical leadership?',
    options: [
      { id: 'A', text: 'Publicly naming and shaming the specific programmer who wrote the commit' },
      { id: 'B', text: 'Taking public ownership as team lead, conducting a blameless post-mortem, and fixing the systemic testing gaps that allowed the bug through' },
      { id: 'C', text: 'Deleting server logs to pretend the downtime never occurred' },
      { id: 'D', text: 'Blaming the internet service provider' }
    ],
    correctAnswer: 'B',
    explanation: 'True leaders absorb blame and share credit. Blameless post-mortems view mistakes as opportunities to fortify systemic processes rather than punish individuals.',
    primaryCompetency: 'Leadership',
    topic: 'Ethical Responsibility',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_lea_07',
    step: 1,
    question: 'What distinguishes a "leader" from a "micromanager"?',
    options: [
      { id: 'A', text: 'A leader specifies the strategic vision and empowers team autonomy; a micromanager dictates and inspects every granular activity' },
      { id: 'B', text: 'A micromanager earns more salary than a leader' },
      { id: 'C', text: 'There is no difference between the two terms' },
      { id: 'D', text: 'Leaders only work with external vendors' }
    ],
    correctAnswer: 'A',
    explanation: 'Micromanagement stifles initiative and trust. Exceptional leaders define the "what" and "why", encouraging their team to innovate on the "how".',
    primaryCompetency: 'Leadership',
    topic: 'Management Styles',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_lea_08',
    step: 4,
    question: 'During a prolonged crisis or high-stress pivot, how can a student or team lead best maintain team morale?',
    options: [
      { id: 'A', text: 'Pretend everything is flawless and deny that any pressure exists' },
      { id: 'B', text: 'Acknowledge the difficulty candidly, celebrate incremental milestones, and reconnect the team with their broader social impact' },
      { id: 'C', text: 'Threaten teammates with expulsion if goals slip' },
      { id: 'D', text: 'Cancel all breaks and mandate round-the-clock work' }
    ],
    correctAnswer: 'B',
    explanation: 'Resilience requires authentic empathy combined with optimistic direction. Celebrating small wins builds momentum during arduous stretches.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Communication',
    topic: 'Team Motivation',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_lea_09',
    step: 4,
    question: 'What is the primary value of building a diverse team with varied academic backgrounds, life experiences, and cultural perspectives?',
    options: [
      { id: 'A', text: 'It fulfills a superficial public relations checklist only' },
      { id: 'B', text: 'It combats groupthink, broadens problem framing, and yields more robust and resilient solutions for diverse end-users' },
      { id: 'C', text: 'It makes all internal meetings twice as fast' },
      { id: 'D', text: 'It eliminates the need for user testing' }
    ],
    correctAnswer: 'B',
    explanation: 'Homogeneous teams suffer from blind spots. Cognitive and background diversity challenges assumptions and drives superior problem solving.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Creative',
    topic: 'Diversity & Inclusion',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_lea_10',
    step: 4,
    question: 'In project management, what is "scope creep"?',
    options: [
      { id: 'A', text: 'A team member working slowly' },
      { id: 'B', text: 'The uncontrolled expansion of project features and deliverables without corresponding increases in time, budget, or resources' },
      { id: 'C', text: 'Cleaning old computer monitors' },
      { id: 'D', text: 'Downsizing the project budget' }
    ],
    correctAnswer: 'B',
    explanation: 'Scope creep sneaks in through ad-hoc requests. Leaders must protect project focus or renegotiate deadlines when scope expands.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Analytical',
    topic: 'Project Scope Management',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_lea_11',
    step: 4,
    question: 'When mentoring a junior student or team member, which coaching question is most effective in promoting independent growth?',
    options: [
      { id: 'A', text: '"Why did you do that so badly?"' },
      { id: 'B', text: '"What approaches have you considered so far, and what trade-offs do you see between them?"' },
      { id: 'C', text: '"Step aside and let me do it for you."' },
      { id: 'D', text: '"Can you just copy what another team did without asking questions?"' }
    ],
    correctAnswer: 'B',
    explanation: 'Powerful mentorship asks guiding questions that prompt mentees to formulate their own problem-solving frameworks rather than relying on spoon-fed answers.',
    primaryCompetency: 'Leadership',
    secondaryCompetency: 'Communication',
    topic: 'Mentorship & Coaching',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_lea_12',
    step: 4,
    question: 'A project is 48 hours away from submission, and the team realizes that only 80% of intended features are finished. What should the lead do?',
    options: [
      { id: 'A', text: 'Submit unfinished, buggy code for 100% of the features' },
      { id: 'B', text: 'Triage ruthlessly: Polish and guarantee the stability of the core MVP features, cleanly documenting planned future enhancements' },
      { id: 'C', text: 'Panic and delete the entire repository' },
      { id: 'D', text: 'Falsify test reports to hide incomplete features' }
    ],
    correctAnswer: 'B',
    explanation: 'Strategic triage prioritizes shipping a rock-solid, functional core over an unstable, half-baked suite of broken features.',
    primaryCompetency: 'Leadership',
    topic: 'Crisis Triage',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },

  // ==========================================
  // 6. RESEARCH COMPETENCY (12 Questions)
  // ==========================================
  {
    id: 'q_res_01',
    step: 4,
    question: 'Which of the following sources is considered the gold standard for verifying empirical scientific or medical claims?',
    options: [
      { id: 'A', text: 'A viral video with 5 million views on social media' },
      { id: 'B', text: 'A peer-reviewed study published in a reputable academic journal' },
      { id: 'C', text: 'An anonymous forum post' },
      { id: 'D', text: 'A sponsored advertorial selling wellness supplements' }
    ],
    correctAnswer: 'B',
    explanation: 'Peer review involves independent domain experts scrutinizing research methodology, statistical validity, and potential conflicts of interest.',
    primaryCompetency: 'Research',
    topic: 'Source Credibility',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_res_02',
    step: 4,
    question: 'What is "confirmation bias" in research and data analysis?',
    options: [
      { id: 'A', text: 'Verifying that data backups were successfully created' },
      { id: 'B', text: 'The unconscious tendency to search for, interpret, and recall information that confirms preexisting beliefs while disregarding contradictory evidence' },
      { id: 'C', text: 'Confirming an email subscription' },
      { id: 'D', text: 'Double-checking mathematical arithmetic' }
    ],
    correctAnswer: 'B',
    explanation: 'Confirmation bias undermines rigorous inquiry. Researchers must actively construct tests that have the potential to falsify their own hypotheses.',
    primaryCompetency: 'Research',
    secondaryCompetency: 'Analytical',
    topic: 'Cognitive Biases in Inquiry',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_res_03',
    step: 4,
    question: 'Why does the scientific principle "Correlation does not imply causation" matter in student research?',
    options: [
      { id: 'A', text: 'Because numbers cannot be correlated in reality' },
      { id: 'B', text: 'Because two variables moving in tandem may both be influenced by an unobserved third variable (confounder), or occur by pure coincidence' },
      { id: 'C', text: 'Because only qualitative research is valid' },
      { id: 'D', text: 'Because causation only exists in physics, never in biology' }
    ],
    correctAnswer: 'B',
    explanation: 'Ice cream sales and drowning rates both rise in summer (correlation), but the true causal driver is warm weather (confounding variable).',
    primaryCompetency: 'Research',
    secondaryCompetency: 'Analytical',
    topic: 'Causality vs Correlation',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_res_04',
    step: 4,
    question: 'What is the primary role of a "Control Group" in a controlled scientific experiment?',
    options: [
      { id: 'A', text: 'To ensure researchers do not leave the laboratory' },
      { id: 'B', text: 'To provide an unmanipulated baseline to isolate and measure the true effect of the independent variable' },
      { id: 'C', text: 'To reduce the financial cost of running the trial' },
      { id: 'D', text: 'To control the room temperature' }
    ],
    correctAnswer: 'B',
    explanation: 'Without a control group, researchers cannot determine whether observed changes resulted from the experimental intervention or external background factors.',
    primaryCompetency: 'Research',
    topic: 'Experimental Design',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_res_05',
    step: 1,
    question: 'What is the primary difference between Quantitative and Qualitative research data?',
    options: [
      { id: 'A', text: 'Quantitative data is numerical and measurable; qualitative data is descriptive, contextual, and exploratory' },
      { id: 'B', text: 'Quantitative data is always false; qualitative data is always true' },
      { id: 'C', text: 'Qualitative data is only used in chemistry labs' },
      { id: 'D', text: 'There is no difference between them' }
    ],
    correctAnswer: 'A',
    explanation: 'Quantitative methods answer "how many" or "how much" using numbers; qualitative methods answer "why" or "how" using words, interviews, and observations.',
    primaryCompetency: 'Research',
    topic: 'Research Methodologies',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  },
  {
    id: 'q_res_06',
    step: 4,
    question: 'What essential criterion must a scientific "hypothesis" meet to be considered valid for empirical investigation?',
    options: [
      { id: 'A', text: 'It must be guaranteed to be proven true before starting' },
      { id: 'B', text: 'It must be testable and capable of being proven false (falsifiable) through observable evidence' },
      { id: 'C', text: 'It must be at least 500 words long' },
      { id: 'D', text: 'It must agree with common popular opinion' }
    ],
    correctAnswer: 'B',
    explanation: 'Philosopher Karl Popper established that scientific theories must be falsifiable: there must exist a conceivable observation that could disprove them.',
    primaryCompetency: 'Research',
    secondaryCompetency: 'Analytical',
    topic: 'The Scientific Method',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_res_07',
    step: 4,
    question: 'The CRAAP Test is a widely taught framework for source evaluation. What does the acronym stand for?',
    options: [
      { id: 'A', text: 'Currency, Relevance, Authority, Accuracy, Purpose' },
      { id: 'B', text: 'Color, Resolution, Audio, Animation, Pixels' },
      { id: 'C', text: 'Creativity, Reading, Action, Art, Performance' },
      { id: 'D', text: 'Code, Repository, Algorithm, Architecture, Program' }
    ],
    correctAnswer: 'A',
    explanation: 'The CRAAP test helps students critically appraise information: Is it timely? Relevant? Who wrote it? Is it truthful? Why was it created?',
    primaryCompetency: 'Research',
    topic: 'Source Evaluation Frameworks',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_res_08',
    step: 4,
    question: 'Why is increasing the "sample size" (N) generally advantageous in quantitative statistical surveys?',
    options: [
      { id: 'A', text: 'It guarantees that all respondents answered honestly' },
      { id: 'B', text: 'It reduces random sampling error and produces narrower confidence intervals that better represent the target population' },
      { id: 'C', text: 'It ensures the survey will automatically win awards' },
      { id: 'D', text: 'It eliminates the need to calculate a standard deviation' }
    ],
    correctAnswer: 'B',
    explanation: 'By the Law of Large Numbers, larger random samples diminish the distortion of outliers and converge closer to true population parameters.',
    primaryCompetency: 'Research',
    secondaryCompetency: 'Analytical',
    topic: 'Statistical Sampling',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_res_09',
    step: 4,
    question: 'What is a "Double-Blind" study in scientific and medical clinical trials?',
    options: [
      { id: 'A', text: 'A study where researchers turn off all the lights' },
      { id: 'B', text: 'An experimental design where neither the participants nor the administering researchers know who receives the real treatment vs. the placebo' },
      { id: 'C', text: 'A study that has been reviewed by two separate eye doctors' },
      { id: 'D', text: 'An experiment conducted twice on blind mice' }
    ],
    correctAnswer: 'B',
    explanation: 'Double-blind protocols prevent both the placebo effect in participants and observer bias/expectancy effects in researchers.',
    primaryCompetency: 'Research',
    topic: 'Experimental Rigor',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_res_09b',
    step: 4,
    question: 'What defines academic or intellectual plagiarism?',
    options: [
      { id: 'A', text: 'Quoting an author while providing a direct quotation and citation' },
      { id: 'B', text: 'Presenting someone else ideas, text, code, or images as your own original work without explicit attribution' },
      { id: 'C', text: 'Disputing a published hypothesis in an editorial' },
      { id: 'D', text: 'Publishing open-source code under the MIT license' }
    ],
    correctAnswer: 'B',
    explanation: 'Plagiarism breaches academic and professional integrity by misappropriating another creator intellectual labor without giving due credit.',
    primaryCompetency: 'Research',
    topic: 'Academic Integrity',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'All'
  },
  {
    id: 'q_res_11',
    step: 4,
    question: 'What is a "Meta-Analysis" in academic literature?',
    options: [
      { id: 'A', text: 'An opinion article posted on social media' },
      { id: 'B', text: 'A statistical procedure combining and synthesizing quantitative findings from multiple independent scientific studies on the same topic' },
      { id: 'C', text: 'A computer script that scrapes website metadata' },
      { id: 'D', text: 'An author autobiographical memoir' }
    ],
    correctAnswer: 'B',
    explanation: 'Meta-analyses pool data across dozens or hundreds of trials to uncover overriding scientific consensus with higher statistical power than single studies.',
    primaryCompetency: 'Research',
    secondaryCompetency: 'Analytical',
    topic: 'Literature Synthesis',
    difficulty: 'Intermediate',
    marks: 1,
    academicLevel: 'High School'
  },
  {
    id: 'q_res_12',
    step: 1,
    question: 'When reading an online article that claims a miraculous health breakthrough, which red flag suggests the source is unreliable?',
    options: [
      { id: 'A', text: 'The article links directly to a clinical trial in the New England Journal of Medicine' },
      { id: 'B', text: 'The article uses sensationalist clickbait headlines, cites zero peer-reviewed data, and sells a proprietary bottle of pills at the bottom' },
      { id: 'C', text: 'The article identifies the author medical degrees and institutional affiliation' },
      { id: 'D', text: 'The article mentions potential side effects and study limitations' }
    ],
    correctAnswer: 'B',
    explanation: 'Unsubstantiated miraculous claims paired with commercial incentives and absence of peer-reviewed citations are classic hallmarks of disinformation.',
    primaryCompetency: 'Research',
    topic: 'Media Literacy',
    difficulty: 'Beginner',
    marks: 1,
    academicLevel: 'Foundational'
  }
];

// Helper: Get all questions
export function getAllQuestions(): Question[] {
  return QUESTION_BANK;
}

// Helper: Select a balanced subset of questions for an assessment
// Default: 24 questions (4 per competency, 6 per step)
export function getBalancedAssessmentQuestions(seed?: string): Question[] {
  const competencies: Competency[] = [
    'Analytical',
    'Technical',
    'Creative',
    'Communication',
    'Leadership',
    'Research'
  ];

  const selectedQuestions: Question[] = [];

  // Simple pseudo-random shuffle based on seed or random
  const shuffle = <T>(array: T[], seedStr?: string): T[] => {
    const arr = [...array];
    let s = 12345;
    if (seedStr) {
      for (let i = 0; i < seedStr.length; i++) {
        s = (s * 31 + seedStr.charCodeAt(i)) % 100000;
      }
    } else {
      s = Math.floor(Math.random() * 100000);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 1103515245 + 12345) % 2147483648;
      const j = Math.floor((s / 2147483648) * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Pick 4 questions per competency (total 24)
  for (const comp of competencies) {
    const compQuestions = QUESTION_BANK.filter(q => q.primaryCompetency === comp);
    const shuffled = shuffle(compQuestions, seed ? `${seed}_${comp}` : undefined);
    selectedQuestions.push(...shuffled.slice(0, 4));
  }

  // Sort by step (1, 2, 3, 4) then by difficulty
  selectedQuestions.sort((a, b) => {
    if (a.step !== b.step) return a.step - b.step;
    return a.id.localeCompare(b.id);
  });

  return selectedQuestions;
}

// Security: Strip answer keys and explanations before sending to client
export function sanitizeQuestionsForClient(questions: Question[]): SanitizedQuestion[] {
  return questions.map(q => ({
    id: q.id,
    step: q.step,
    question: q.question,
    options: q.options,
    primaryCompetency: q.primaryCompetency,
    secondaryCompetency: q.secondaryCompetency,
    topic: q.topic,
    difficulty: q.difficulty,
    marks: q.marks,
    academicLevel: q.academicLevel
  }));
}

// Automatic Evaluation Function
export function evaluateStudentSubmission(
  studentAnswers: Record<string, string>,
  evaluatedQuestionIds?: string[]
): AssessmentEvaluationResult {
  const competencies: Competency[] = [
    'Analytical',
    'Technical',
    'Creative',
    'Communication',
    'Leadership',
    'Research'
  ];

  // Identify which questions to grade
  const questionsToEvaluate = evaluatedQuestionIds && evaluatedQuestionIds.length > 0
    ? QUESTION_BANK.filter(q => evaluatedQuestionIds.includes(q.id))
    : QUESTION_BANK.filter(q => studentAnswers[q.id] !== undefined);

  // If no questions are found or provided, evaluate the standard balanced set
  const finalQuestions = questionsToEvaluate.length > 0 ? questionsToEvaluate : getBalancedAssessmentQuestions();

  let totalMarksEarned = 0;
  let totalMarksAvailable = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const compMarksEarned: Record<Competency, number> = {
    Analytical: 0,
    Technical: 0,
    Creative: 0,
    Communication: 0,
    Leadership: 0,
    Research: 0
  };

  const compMarksTotal: Record<Competency, number> = {
    Analytical: 0,
    Technical: 0,
    Creative: 0,
    Communication: 0,
    Leadership: 0,
    Research: 0
  };

  const topicResults: Record<string, { total: number; correct: number }> = {};

  const questionResults = finalQuestions.map(q => {
    const studentAns = studentAnswers[q.id];
    const isAnswered = studentAns !== undefined && studentAns !== null && studentAns.trim() !== '';
    const isCorrect = isAnswered && studentAns.trim().toUpperCase() === q.correctAnswer;
    const marksAwarded = isCorrect ? q.marks : 0;

    totalMarksAvailable += q.marks;
    compMarksTotal[q.primaryCompetency] += q.marks;

    if (q.secondaryCompetency && q.secondaryWeight) {
      compMarksTotal[q.secondaryCompetency] += q.marks * q.secondaryWeight;
    }

    if (!topicResults[q.topic]) {
      topicResults[q.topic] = { total: 0, correct: 0 };
    }
    topicResults[q.topic].total += 1;

    if (!isAnswered) {
      unansweredCount++;
    } else if (isCorrect) {
      correctCount++;
      totalMarksEarned += marksAwarded;
      compMarksEarned[q.primaryCompetency] += marksAwarded;
      if (q.secondaryCompetency && q.secondaryWeight) {
        compMarksEarned[q.secondaryCompetency] += marksAwarded * q.secondaryWeight;
      }
      topicResults[q.topic].correct += 1;
    } else {
      incorrectCount++;
    }

    return {
      questionId: q.id,
      studentAnswer: studentAns,
      correctAnswer: q.correctAnswer,
      isCorrect,
      marksAwarded,
      explanation: q.explanation,
      primaryCompetency: q.primaryCompetency
    };
  });

  // Calculate percentage and normalize each competency 0-100
  const competencyScores: Record<Competency, number> = {
    Analytical: 0,
    Technical: 0,
    Creative: 0,
    Communication: 0,
    Leadership: 0,
    Research: 0
  };

  const competencyDetails: Record<Competency, CompetencyScoreResult> = {} as any;

  for (const comp of competencies) {
    const earned = compMarksEarned[comp];
    const total = compMarksTotal[comp] || 1;
    const pct = Math.min(100, Math.max(0, Math.round((earned / total) * 100)));
    competencyScores[comp] = pct;
    competencyDetails[comp] = {
      marksEarned: Math.round(earned * 10) / 10,
      totalMarks: Math.round(total * 10) / 10,
      percentage: pct
    };
  }

  const overallPercentage = totalMarksAvailable > 0
    ? Math.min(100, Math.max(0, Math.round((totalMarksEarned / totalMarksAvailable) * 100)))
    : 0;

  // Grade Boundaries from specification
  let grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
  let performance = 'Needs More Practice';

  if (overallPercentage >= 90) {
    grade = 'A+';
    performance = 'Excellent';
  } else if (overallPercentage >= 80) {
    grade = 'A';
    performance = 'Very Good';
  } else if (overallPercentage >= 70) {
    grade = 'B';
    performance = 'Good';
  } else if (overallPercentage >= 60) {
    grade = 'C';
    performance = 'Satisfactory';
  } else if (overallPercentage >= 40) {
    grade = 'D';
    performance = 'Needs Improvement';
  } else {
    grade = 'F';
    performance = 'Needs More Practice';
  }

  // Find strongest and needs improvement
  const sortedComp = [...competencies].sort((a, b) => competencyScores[b] - competencyScores[a]);
  const strongestCompetency = sortedComp[0];
  const needsImprovement = sortedComp.filter(c => competencyScores[c] < 70);

  // Topic Feedback
  const topicFeedback = Object.entries(topicResults).map(([topic, stats]) => {
    const mastered = stats.correct / stats.total >= 0.7;
    return {
      topic,
      mastered,
      feedback: mastered
        ? `Strong grasp of ${topic} concepts (${stats.correct}/${stats.total} correct).`
        : `Review recommended for ${topic} fundamentals (${stats.correct}/${stats.total} correct).`
    };
  });

  // Next Steps Guidance
  const recommendedNextSteps: string[] = [];
  if (needsImprovement.length > 0) {
    recommendedNextSteps.push(
      `Focus on foundational modules for ${needsImprovement.join(' and ')} to bridge identified knowledge gaps.`
    );
  }
  recommendedNextSteps.push(
    `Leverage your strongest domain (${strongestCompetency} at ${competencyScores[strongestCompetency]}%) in advanced projects.`
  );
  recommendedNextSteps.push('Review the recommended career tracks and follow the step-by-step roadmap milestones.');

  return {
    totalMarksEarned,
    totalMarksAvailable,
    overallPercentage,
    grade,
    performance,
    correctCount,
    incorrectCount,
    unansweredCount,
    competencyScores,
    competencyDetails,
    strongestCompetency,
    needsImprovement,
    questionResults,
    topicFeedback,
    recommendedNextSteps
  };
}
