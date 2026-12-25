import {
  getAssessmentQuestions,
  saveAssessment,
  submitAssessment,
  getLatestAssessment,
  getAssessmentHistory
} from '../controllers/assessmentController';
import { QUESTION_BANK } from '../data/questionBank';
import { MockDB } from '../db';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

// Mock Response helper
function createMockResponse() {
  const res: any = {
    statusCode: 200,
    headers: {},
    data: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.data = payload;
      return this;
    },
    setHeader(name: string, val: string) {
      this.headers[name] = val;
      return this;
    },
    send(buf: any) {
      this.data = buf;
      return this;
    }
  };
  return res;
}

async function runIntegrationTests() {
  console.log('====================================================');
  console.log('SkillPath AI — Assessment Integration & Security Tests');
  console.log('====================================================\n');

  const testUserId = 'test-student-integration-id';

  // Ensure test user exists in MockDB
  MockDB.users = MockDB.users.filter(u => u.id !== testUserId);
  MockDB.users.push({
    id: testUserId,
    name: 'Integration Tester',
    email: 'tester@skillpath.ai',
    role: 'STUDENT',
    xp: 0,
    level: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  // Clean prior records for this user
  MockDB.assessments = MockDB.assessments.filter(a => a.userId !== testUserId);
  MockDB.skills = MockDB.skills.filter(s => s.userId !== testUserId);

  // Test 1: Unauthorized access rejection
  console.log('Test 1: Unauthorized access rejection');
  const unauthReq: any = { user: undefined, body: {} };
  const unauthRes = createMockResponse();
  await getAssessmentQuestions(unauthReq, unauthRes);
  assert(unauthRes.statusCode === 401, 'Unauthenticated request correctly returns 401 Unauthorized');

  // Test 2: Fetch sanitized questions for student
  console.log('\nTest 2: Fetch sanitized questions');
  const authReq: any = { user: { id: testUserId, role: 'STUDENT' }, body: {} };
  const fetchRes = createMockResponse();
  await getAssessmentQuestions(authReq, fetchRes);
  assert(fetchRes.statusCode === 200, 'Authenticated request returns 200 OK');
  assert(fetchRes.data?.success === true, 'Response indicates success');
  assert(Array.isArray(fetchRes.data?.questions), 'Returns questions array');
  assert(fetchRes.data.questions.length === 24, `Returns 24 balanced questions (got ${fetchRes.data.questions.length})`);

  let exposedAnswerKey = false;
  for (const q of fetchRes.data.questions) {
    if ((q as any).correctAnswer !== undefined || (q as any).explanation !== undefined) {
      exposedAnswerKey = true;
    }
  }
  assert(!exposedAnswerKey, 'Sanitized question response strictly hides correctAnswer and explanation');

  const activeQuestionIds = fetchRes.data.activeQuestionIds;
  assert(activeQuestionIds.length === 24, 'Returns 24 active question IDs');

  // Test 3: Save draft answers
  console.log('\nTest 3: Save draft answers');
  const draftAnswers: Record<string, string> = {};
  draftAnswers[activeQuestionIds[0]] = 'B';
  draftAnswers[activeQuestionIds[1]] = 'C';

  const saveReq: any = {
    user: { id: testUserId, role: 'STUDENT' },
    body: {
      studentAnswers: draftAnswers,
      activeQuestionIds,
      interests: ['tech', 'science'],
      learningStyle: 'visual'
    }
  };
  const saveRes = createMockResponse();
  await saveAssessment(saveReq, saveRes);
  assert(saveRes.statusCode === 200, 'Draft saved successfully with 200 OK');

  // Test 4: Re-fetching draft returns preserved answers and exact question IDs
  console.log('\nTest 4: Resume saved draft');
  const resumeRes = createMockResponse();
  await getAssessmentQuestions(authReq, resumeRes);
  assert(
    resumeRes.data.draftAnswers[activeQuestionIds[0]] === 'B',
    'Draft answers correctly retrieved across requests'
  );
  assert(
    resumeRes.data.activeQuestionIds[0] === activeQuestionIds[0],
    'Question set is consistently preserved across draft sessions'
  );

  // Test 5: Submit assessment with real evaluation (all 24 correct)
  console.log('\nTest 5: Submit assessment with evaluated marks');
  const perfectAnswers: Record<string, string> = {};
  for (const qId of activeQuestionIds) {
    const original = QUESTION_BANK.find(q => q.id === qId);
    if (original) {
      perfectAnswers[qId] = original.correctAnswer;
    }
  }

  const submitReq: any = {
    user: { id: testUserId, role: 'STUDENT' },
    body: {
      studentAnswers: perfectAnswers,
      activeQuestionIds,
      interests: ['tech', 'business'],
      learningStyle: 'kinesthetic',
      // Attacker payload attempting to inject fake scores
      scores: { Analytical: 999, Technical: 999 }
    }
  };
  const submitRes = createMockResponse();
  await submitAssessment(submitReq, submitRes);
  assert(submitRes.statusCode === 200, 'Submission successfully processed with 200 OK');

  const evaluation = submitRes.data?.evaluation;
  assert(evaluation !== undefined, 'Server returns evaluation scorecard');
  assert(evaluation.overallPercentage === 100, `Evaluation percentage is 100% (got ${evaluation.overallPercentage}%)`);
  assert(evaluation.grade === 'A+', `Grade is A+ (got ${evaluation.grade})`);
  assert(evaluation.totalMarksEarned === 24, `Marks earned is 24 (got ${evaluation.totalMarksEarned})`);
  assert(evaluation.competencyScores.Analytical === 100, 'Analytical competency evaluated to 100%');
  assert(evaluation.competencyScores.Technical === 100, 'Technical competency evaluated to 100%');
  assert(submitRes.data.xpEarned === 300, 'First assessment completion awards +300 XP');

  // Test 6: Verify skills stored in DB match evaluated scores
  console.log('\nTest 6: Verify skills in database');
  const userSkills = MockDB.skills.filter(s => s.userId === testUserId);
  const analyticalSkill = userSkills.find(s => s.name === 'Analytical');
  const technicalSkill = userSkills.find(s => s.name === 'Technical');
  assert(analyticalSkill !== undefined && analyticalSkill.score === 100, 'Analytical skill in DB saved as 100%');
  assert(technicalSkill !== undefined && technicalSkill.score === 100, 'Technical skill in DB saved as 100%');

  // Test 7: Duplicate submission XP anti-farming protection
  console.log('\nTest 7: XP Anti-Farming Protection on Retake');
  const retakeReq: any = {
    user: { id: testUserId, role: 'STUDENT' },
    body: {
      studentAnswers: perfectAnswers,
      activeQuestionIds,
      interests: ['tech'],
      learningStyle: 'visual'
    }
  };
  const retakeRes = createMockResponse();
  await submitAssessment(retakeReq, retakeRes);
  assert(retakeRes.statusCode === 200, 'Retake submission processed');
  assert(
    retakeRes.data.xpEarned === 30,
    `Retake awards modest +30 XP bonus instead of +300 XP (anti-farming verified, got ${retakeRes.data.xpEarned} XP)`
  );

  // Test 8: Latest assessment scorecard retrieval
  console.log('\nTest 8: Latest assessment endpoint');
  const latestReq: any = { user: { id: testUserId, role: 'STUDENT' } };
  const latestRes = createMockResponse();
  await getLatestAssessment(latestReq, latestRes);
  assert(latestRes.statusCode === 200, 'Latest assessment endpoint returns 200 OK');
  assert(latestRes.data.evaluated === true, 'Latest assessment is marked as evaluated');
  assert(latestRes.data.evaluation.grade === 'A+', 'Latest assessment grade matches saved grade');

  // Test 9: Assessment history endpoint
  console.log('\nTest 9: Assessment history endpoint');
  const historyReq: any = { user: { id: testUserId, role: 'STUDENT' } };
  const historyRes = createMockResponse();
  await getAssessmentHistory(historyReq, historyRes);
  assert(historyRes.statusCode === 200, 'Assessment history endpoint returns 200 OK');
  assert(Array.isArray(historyRes.data), 'History returns an array of attempts');
  assert(historyRes.data.length >= 2, `History reflects 2 completed attempts (got ${historyRes.data.length})`);

  console.log('\n====================================================');
  console.log('🎉 ALL 9 INTEGRATION & SECURITY TESTS PASSED!');
  console.log('====================================================\n');
}

runIntegrationTests().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
