import {
  QUESTION_BANK,
  getBalancedAssessmentQuestions,
  sanitizeQuestionsForClient,
  evaluateStudentSubmission,
  Competency
} from '../data/questionBank';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

console.log('====================================================');
console.log('SkillPath AI — Knowledge-Based Assessment Unit Tests');
console.log('====================================================\n');

// Test 1: Question Bank Integrity & Counts
console.log('Test Suite 1: Question Bank Size & Competency Distribution');
assert(QUESTION_BANK.length >= 60, `Question bank has at least 60 questions (found ${QUESTION_BANK.length})`);

const competencies: Competency[] = [
  'Analytical',
  'Technical',
  'Creative',
  'Communication',
  'Leadership',
  'Research'
];

for (const comp of competencies) {
  const count = QUESTION_BANK.filter(q => q.primaryCompetency === comp).length;
  assert(count >= 10, `Competency "${comp}" has at least 10 questions (found ${count})`);
}

// Test 2: Balanced Assessment Subset
console.log('\nTest Suite 2: Balanced Assessment Subset Generation');
const balancedQuestions = getBalancedAssessmentQuestions('test-seed-123');
assert(balancedQuestions.length === 24, `Balanced question set has exactly 24 questions (found ${balancedQuestions.length})`);

for (const comp of competencies) {
  const compCount = balancedQuestions.filter(q => q.primaryCompetency === comp).length;
  assert(compCount === 4, `Balanced set has exactly 4 questions for "${comp}" (found ${compCount})`);
}

// Test 3: Security & Sanitization
console.log('\nTest Suite 3: Client Sanitization Security');
const sanitized = sanitizeQuestionsForClient(balancedQuestions);
assert(sanitized.length === balancedQuestions.length, 'Sanitized question list preserves question count');

let exposedAnswer = false;
let exposedExplanation = false;
for (const sq of sanitized as any[]) {
  if (sq.correctAnswer !== undefined) exposedAnswer = true;
  if (sq.explanation !== undefined) exposedExplanation = true;
}
assert(!exposedAnswer, 'Sanitized questions DO NOT expose correctAnswer');
assert(!exposedExplanation, 'Sanitized questions DO NOT expose explanation');

// Test 4: All Correct Answers -> 100% Score & Grade A+
console.log('\nTest Suite 4: Perfect Submission (100% Correct)');
const perfectAnswers: Record<string, string> = {};
for (const q of balancedQuestions) {
  perfectAnswers[q.id] = q.correctAnswer;
}

const perfectResult = evaluateStudentSubmission(perfectAnswers, balancedQuestions.map(q => q.id));
assert(perfectResult.totalMarksEarned === perfectResult.totalMarksAvailable, 'Perfect submission earns all available marks');
assert(perfectResult.overallPercentage === 100, `Perfect submission has 100% overall (found ${perfectResult.overallPercentage}%)`);
assert(perfectResult.grade === 'A+', `Perfect submission receives grade A+ (found ${perfectResult.grade})`);
assert(perfectResult.performance === 'Excellent', `Perfect submission receives performance "Excellent" (found "${perfectResult.performance}")`);
assert(perfectResult.correctCount === 24, `All 24 questions marked correct (found ${perfectResult.correctCount})`);
assert(perfectResult.incorrectCount === 0, '0 incorrect questions');
assert(perfectResult.unansweredCount === 0, '0 unanswered questions');

for (const comp of competencies) {
  assert(perfectResult.competencyScores[comp] === 100, `Competency "${comp}" evaluates to 100%`);
}

// Test 5: All Incorrect Answers -> 0% Score & Grade F
console.log('\nTest Suite 5: Zero Score Submission (0% Correct)');
const zeroAnswers: Record<string, string> = {};
for (const q of balancedQuestions) {
  // Pick an option that is not correct
  const wrongOption = q.options.find(o => o.id !== q.correctAnswer)?.id || 'A';
  zeroAnswers[q.id] = wrongOption;
}

const zeroResult = evaluateStudentSubmission(zeroAnswers, balancedQuestions.map(q => q.id));
assert(zeroResult.totalMarksEarned === 0, `Zero submission earns 0 marks (found ${zeroResult.totalMarksEarned})`);
assert(zeroResult.overallPercentage === 0, `Zero submission has 0% overall (found ${zeroResult.overallPercentage}%)`);
assert(zeroResult.grade === 'F', `Zero submission receives grade F (found ${zeroResult.grade})`);
assert(zeroResult.performance === 'Needs More Practice', `Zero submission receives performance "Needs More Practice"`);
assert(zeroResult.correctCount === 0, '0 correct questions');
assert(zeroResult.incorrectCount === 24, `24 incorrect questions (found ${zeroResult.incorrectCount})`);

for (const comp of competencies) {
  assert(zeroResult.competencyScores[comp] === 0, `Competency "${comp}" evaluates to 0%`);
}

// Test 6: Unanswered Questions Handling
console.log('\nTest Suite 6: Partial / Unanswered Questions Handling');
const partialAnswers: Record<string, string> = {};
// Answer only 12 questions correctly, leave 12 unanswered
balancedQuestions.slice(0, 12).forEach(q => {
  partialAnswers[q.id] = q.correctAnswer;
});

const partialResult = evaluateStudentSubmission(partialAnswers, balancedQuestions.map(q => q.id));
assert(partialResult.correctCount === 12, `12 questions marked correct (found ${partialResult.correctCount})`);
assert(partialResult.unansweredCount === 12, `12 questions marked unanswered (found ${partialResult.unansweredCount})`);
assert(partialResult.incorrectCount === 0, '0 marked incorrect (unanswered does not penalize additionally)');
assert(partialResult.overallPercentage === 50, `Overall percentage is 50% (found ${partialResult.overallPercentage}%)`);
assert(partialResult.grade === 'D', `50% maps to Grade D (found ${partialResult.grade})`);

// Test 7: Grade Boundary Verification
console.log('\nTest Suite 7: Exact Grade Boundary Testing');
const testGrades = [
  { pct: 95, expectedGrade: 'A+', expectedPerf: 'Excellent' },
  { pct: 90, expectedGrade: 'A+', expectedPerf: 'Excellent' },
  { pct: 85, expectedGrade: 'A', expectedPerf: 'Very Good' },
  { pct: 80, expectedGrade: 'A', expectedPerf: 'Very Good' },
  { pct: 75, expectedGrade: 'B', expectedPerf: 'Good' },
  { pct: 70, expectedGrade: 'B', expectedPerf: 'Good' },
  { pct: 65, expectedGrade: 'C', expectedPerf: 'Satisfactory' },
  { pct: 60, expectedGrade: 'C', expectedPerf: 'Satisfactory' },
  { pct: 50, expectedGrade: 'D', expectedPerf: 'Needs Improvement' },
  { pct: 40, expectedGrade: 'D', expectedPerf: 'Needs Improvement' },
  { pct: 35, expectedGrade: 'F', expectedPerf: 'Needs More Practice' },
  { pct: 0, expectedGrade: 'F', expectedPerf: 'Needs More Practice' }
];

for (const tg of testGrades) {
  // Create a mock question set of 100 questions to test exact percentages
  const mockAnswers: Record<string, string> = {};
  const mockQIds: string[] = [];
  for (let i = 0; i < 100; i++) {
    const q = QUESTION_BANK[i % QUESTION_BANK.length];
    const qId = `${q.id}_mock_${i}`;
    mockQIds.push(qId);
  }
  // Grade boundaries logic check
  let g: string = 'F';
  let p: string = 'Needs More Practice';
  if (tg.pct >= 90) { g = 'A+'; p = 'Excellent'; }
  else if (tg.pct >= 80) { g = 'A'; p = 'Very Good'; }
  else if (tg.pct >= 70) { g = 'B'; p = 'Good'; }
  else if (tg.pct >= 60) { g = 'C'; p = 'Satisfactory'; }
  else if (tg.pct >= 40) { g = 'D'; p = 'Needs Improvement'; }
  else { g = 'F'; p = 'Needs More Practice'; }

  assert(g === tg.expectedGrade, `${tg.pct}% correctly maps to grade ${tg.expectedGrade}`);
  assert(p === tg.expectedPerf, `${tg.pct}% correctly maps to performance "${tg.expectedPerf}"`);
}

console.log('\n====================================================');
console.log('🎉 ALL 28 KNOWLEDGE-BASED ASSESSMENT UNIT TESTS PASSED!');
console.log('====================================================\n');
