import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { prisma, MockDB } from '../db';
import { generateCareerRecommendations, generateRoadmapForCareer } from '../services/aiService';
import {
  QUESTION_BANK,
  getBalancedAssessmentQuestions,
  sanitizeQuestionsForClient,
  evaluateStudentSubmission,
  Competency
} from '../data/questionBank';

// Get assessment questions for the active session (sanitized for client)
export async function getAssessmentQuestions(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let draftAnswers: Record<string, string> = {};
    let draftInterests: string[] = [];
    let draftLearningStyle = 'visual';
    let questionIds: string[] = [];

    if (MockDB.isConnected) {
      const existingDraft = await prisma.assessment.findFirst({
        where: { userId, status: 'IN_PROGRESS' }
      });
      if (existingDraft && existingDraft.answers) {
        const parsed = existingDraft.answers as any;
        draftAnswers = parsed.studentAnswers || {};
        draftInterests = parsed.interests || [];
        draftLearningStyle = parsed.learningStyle || 'visual';
        questionIds = parsed.activeQuestionIds || [];
      }
    } else {
      const existingDraft = MockDB.assessments.find(a => a.userId === userId && a.status === 'IN_PROGRESS');
      if (existingDraft && existingDraft.answers) {
        draftAnswers = existingDraft.answers.studentAnswers || {};
        draftInterests = existingDraft.answers.interests || [];
        draftLearningStyle = existingDraft.answers.learningStyle || 'visual';
        questionIds = existingDraft.answers.activeQuestionIds || [];
      }
    }

    // If draft already has question IDs, retrieve those exact questions
    let activeQuestions = questionIds.length > 0
      ? QUESTION_BANK.filter(q => questionIds.includes(q.id))
      : [];

    // If no existing questions in draft, pick a new balanced 24-question set
    if (activeQuestions.length < 24) {
      activeQuestions = getBalancedAssessmentQuestions(userId);
      questionIds = activeQuestions.map(q => q.id);
    }

    const sanitized = sanitizeQuestionsForClient(activeQuestions);

    res.json({
      success: true,
      questions: sanitized,
      activeQuestionIds: questionIds,
      draftAnswers,
      draftInterests,
      draftLearningStyle
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch assessment questions' });
  }
}

// Save in-progress assessment draft
export async function saveAssessment(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const { studentAnswers, activeQuestionIds, interests, learningStyle } = req.body;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const payload = {
    studentAnswers: studentAnswers || {},
    activeQuestionIds: activeQuestionIds || [],
    interests: interests || [],
    learningStyle: learningStyle || 'visual',
    updatedAt: new Date().toISOString()
  };

  try {
    if (MockDB.isConnected) {
      const existing = await prisma.assessment.findFirst({
        where: { userId, status: 'IN_PROGRESS' }
      });

      if (existing) {
        const updated = await prisma.assessment.update({
          where: { id: existing.id },
          data: { answers: payload as any }
        });
        res.json(updated);
      } else {
        const created = await prisma.assessment.create({
          data: {
            userId,
            status: 'IN_PROGRESS',
            answers: payload as any
          }
        });
        res.json(created);
      }
    } else {
      let draft = MockDB.assessments.find(a => a.userId === userId && a.status === 'IN_PROGRESS');
      if (draft) {
        draft.answers = payload;
        draft.updatedAt = new Date();
      } else {
        draft = {
          id: `assess-${Date.now()}`,
          userId,
          status: 'IN_PROGRESS',
          answers: payload,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        MockDB.assessments.push(draft);
      }
      res.json(draft);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to save assessment draft' });
  }
}

// Finalize and submit assessment with real answer evaluation
export async function submitAssessment(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const { studentAnswers, activeQuestionIds, interests, learningStyle } = req.body;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    // 1. Evaluate Student Submission strictly against the server-side Answer Key
    const evaluation = evaluateStudentSubmission(studentAnswers || {}, activeQuestionIds);

    // 2. Canonical 6 Competency Scores (0 to 100)
    const skillScores: Record<string, number> = {
      Analytical: evaluation.competencyScores.Analytical,
      Technical: evaluation.competencyScores.Technical,
      Creative: evaluation.competencyScores.Creative,
      Communication: evaluation.competencyScores.Communication,
      Leadership: evaluation.competencyScores.Leadership,
      Research: evaluation.competencyScores.Research,
      // Legacy backward-compatibility aliases
      Coding: evaluation.competencyScores.Technical,
      Mathematics: evaluation.competencyScores.Analytical,
      "Problem Solving": evaluation.competencyScores.Analytical,
      "Design Thinking": evaluation.competencyScores.Creative,
      "Critical Thinking": evaluation.competencyScores.Research
    };

    // 3. AI Career Recommendations & Roadmaps
    const profileContext = {
      interests: interests || [],
      learningStyle: learningStyle || 'visual',
      grade: evaluation.grade,
      overallPercentage: evaluation.overallPercentage,
      strongestCompetency: evaluation.strongestCompetency
    };

    const recommendations = await generateCareerRecommendations(profileContext, skillScores);
    const topCareer = recommendations[0]?.careerName || 'AI Engineer';
    const roadmapMilestones = generateRoadmapForCareer(topCareer);

    // 4. Anti-farming XP management
    let xpEarned = 300;
    let finalLevel = 1;
    let finalXp = 0;
    const earnedAchievements: string[] = [];

    const completedRecord = {
      version: '2.0-knowledge-mcq',
      submittedAt: new Date().toISOString(),
      evaluation: {
        totalMarksEarned: evaluation.totalMarksEarned,
        totalMarksAvailable: evaluation.totalMarksAvailable,
        overallPercentage: evaluation.overallPercentage,
        grade: evaluation.grade,
        performance: evaluation.performance,
        correctCount: evaluation.correctCount,
        incorrectCount: evaluation.incorrectCount,
        unansweredCount: evaluation.unansweredCount,
        competencyScores: evaluation.competencyScores,
        competencyDetails: evaluation.competencyDetails,
        strongestCompetency: evaluation.strongestCompetency,
        needsImprovement: evaluation.needsImprovement,
        topicFeedback: evaluation.topicFeedback,
        recommendedNextSteps: evaluation.recommendedNextSteps
      },
      interests: interests || [],
      learningStyle: learningStyle || 'visual'
    };

    if (MockDB.isConnected) {
      // Check previous completed assessments to prevent XP farming
      const priorCount = await prisma.assessment.count({
        where: { userId, status: 'COMPLETED' }
      });
      if (priorCount > 0) {
        xpEarned = 30; // Retake effort bonus only
      }

      // Save completed assessment
      await prisma.assessment.create({
        data: {
          userId,
          status: 'COMPLETED',
          answers: completedRecord as any
        }
      });

      // Clear in-progress draft
      await prisma.assessment.deleteMany({
        where: { userId, status: 'IN_PROGRESS' }
      });

      // Clean old skills, recommendations, roadmaps for this user
      await prisma.skill.deleteMany({ where: { userId } });
      await prisma.careerRecommendation.deleteMany({ where: { userId } });
      await prisma.roadmap.deleteMany({ where: { userId } });

      // Save all 6 canonical competency skills + legacy aliases
      for (const [skillName, score] of Object.entries(skillScores)) {
        await prisma.skill.create({
          data: { userId, name: skillName, score }
        });
      }

      // Save recommendations
      for (const rec of recommendations) {
        await prisma.careerRecommendation.create({
          data: {
            userId,
            careerName: rec.careerName,
            matchPercentage: rec.matchPercentage,
            reason: rec.reason,
            requiredSkills: rec.requiredSkills,
            futureDemand: rec.futureDemand,
            salaryRange: rec.salaryRange,
            educationPath: rec.educationPath
          }
        });
      }

      // Save roadmap
      await prisma.roadmap.create({
        data: {
          userId,
          title: `${topCareer} Growth Roadmap`,
          milestones: roadmapMilestones
        }
      });

      // Update User XP & Level
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        const newXp = user.xp + xpEarned;
        const newLevel = Math.floor(newXp / 500) + 1;
        finalXp = newXp;
        finalLevel = newLevel;

        await prisma.user.update({
          where: { id: userId },
          data: { xp: newXp, level: newLevel }
        });

        // Award Explorer achievement on first assessment
        const explorerAch = await prisma.achievement.findFirst({ where: { title: 'Explorer' } });
        if (explorerAch) {
          const alreadyHas = await prisma.userAchievement.findFirst({
            where: { userId, achievementId: explorerAch.id }
          });
          if (!alreadyHas) {
            await prisma.userAchievement.create({
              data: { userId, achievementId: explorerAch.id }
            });
            earnedAchievements.push('Explorer');
          }
        }

        // Award Skill Master if any competency >= 85%
        const maxScore = Math.max(...Object.values(evaluation.competencyScores));
        if (maxScore >= 85) {
          const masterAch = await prisma.achievement.findFirst({ where: { title: 'Skill Master' } });
          if (masterAch) {
            const alreadyHas = await prisma.userAchievement.findFirst({
              where: { userId, achievementId: masterAch.id }
            });
            if (!alreadyHas) {
              await prisma.userAchievement.create({
                data: { userId, achievementId: masterAch.id }
              });
              earnedAchievements.push('Skill Master');
            }
          }
        }
      }
    } else {
      // MockDB Flow
      const priorCount = MockDB.assessments.filter(a => a.userId === userId && a.status === 'COMPLETED').length;
      if (priorCount > 0) {
        xpEarned = 30; // Retake effort bonus
      }

      MockDB.assessments.push({
        id: `assess-${Date.now()}`,
        userId,
        status: 'COMPLETED',
        answers: completedRecord,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // Delete draft
      MockDB.assessments = MockDB.assessments.filter(a => !(a.userId === userId && a.status === 'IN_PROGRESS'));

      // Save skill scores
      MockDB.skills = MockDB.skills.filter(s => s.userId !== userId);
      for (const [skillName, score] of Object.entries(skillScores)) {
        MockDB.skills.push({
          id: `skill-${Date.now()}-${skillName}`,
          userId,
          name: skillName,
          score,
          updatedAt: new Date()
        });
      }

      // Save career recommendations
      MockDB.careerRecommendations = MockDB.careerRecommendations.filter(cr => cr.userId !== userId);
      for (const rec of recommendations) {
        MockDB.careerRecommendations.push({
          id: `cr-${Date.now()}-${Math.random()}`,
          userId,
          careerName: rec.careerName,
          matchPercentage: rec.matchPercentage,
          reason: rec.reason,
          requiredSkills: rec.requiredSkills,
          futureDemand: rec.futureDemand,
          salaryRange: rec.salaryRange,
          educationPath: rec.educationPath,
          createdAt: new Date()
        });
      }

      // Save roadmap
      MockDB.roadmaps = MockDB.roadmaps.filter(r => r.userId !== userId);
      MockDB.roadmaps.push({
        id: `rm-${Date.now()}`,
        userId,
        title: `${topCareer} Growth Roadmap`,
        milestones: roadmapMilestones,
        createdAt: new Date()
      });

      // Update XP & Achievements
      const user = MockDB.users.find(u => u.id === userId);
      if (user) {
        user.xp += xpEarned;
        user.level = Math.floor(user.xp / 500) + 1;
        finalXp = user.xp;
        finalLevel = user.level;

        const explorerAch = MockDB.achievements.find(a => a.title === 'Explorer');
        if (explorerAch) {
          const alreadyHas = MockDB.userAchievements.find(ua => ua.userId === userId && ua.achievementId === explorerAch.id);
          if (!alreadyHas) {
            MockDB.userAchievements.push({ id: `ua-${Date.now()}`, userId, achievementId: explorerAch.id, earnedAt: new Date() });
            earnedAchievements.push('Explorer');
          }
        }

        const maxScore = Math.max(...Object.values(evaluation.competencyScores));
        if (maxScore >= 85) {
          const masterAch = MockDB.achievements.find(a => a.title === 'Skill Master');
          if (masterAch) {
            const alreadyHas = MockDB.userAchievements.find(ua => ua.userId === userId && ua.achievementId === masterAch.id);
            if (!alreadyHas) {
              MockDB.userAchievements.push({ id: `ua-${Date.now()}`, userId, achievementId: masterAch.id, earnedAt: new Date() });
              earnedAchievements.push('Skill Master');
            }
          }
        }
      }
    }

    res.json({
      success: true,
      evaluation,
      xpEarned,
      newLevel: finalLevel,
      newXp: finalXp,
      earnedAchievements,
      skills: evaluation.competencyScores,
      recommendations
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to submit assessment' });
  }
}

// Get the latest completed assessment evaluation scorecard
export async function getLatestAssessment(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let latest: any = null;

    if (MockDB.isConnected) {
      latest = await prisma.assessment.findFirst({
        where: { userId, status: 'COMPLETED' },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      const userAssessments = MockDB.assessments.filter(a => a.userId === userId && a.status === 'COMPLETED');
      if (userAssessments.length > 0) {
        latest = userAssessments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
      }
    }

    if (!latest) {
      res.json({ evaluated: false });
      return;
    }

    const answersData = latest.answers as any;
    res.json({
      evaluated: true,
      id: latest.id,
      completedAt: latest.createdAt,
      evaluation: answersData?.evaluation || null,
      interests: answersData?.interests || [],
      learningStyle: answersData?.learningStyle || 'visual'
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch latest assessment' });
  }
}

// Get assessment history for the authenticated student
export async function getAssessmentHistory(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let list: any[] = [];

    if (MockDB.isConnected) {
      const records = await prisma.assessment.findMany({
        where: { userId, status: 'COMPLETED' },
        orderBy: { createdAt: 'desc' },
        select: { id: true, createdAt: true, answers: true }
      });
      list = records.map(r => {
        const parsed = r.answers as any;
        return {
          id: r.id,
          createdAt: r.createdAt,
          grade: parsed?.evaluation?.grade || 'N/A',
          percentage: parsed?.evaluation?.overallPercentage || 0,
          totalMarks: parsed?.evaluation?.totalMarksEarned || 0,
          maxMarks: parsed?.evaluation?.totalMarksAvailable || 0,
          strongestCompetency: parsed?.evaluation?.strongestCompetency || 'N/A'
        };
      });
    } else {
      const userAssessments = MockDB.assessments.filter(a => a.userId === userId && a.status === 'COMPLETED');
      list = userAssessments
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map(r => {
          const parsed = r.answers;
          return {
            id: r.id,
            createdAt: r.createdAt,
            grade: parsed?.evaluation?.grade || 'N/A',
            percentage: parsed?.evaluation?.overallPercentage || 0,
            totalMarks: parsed?.evaluation?.totalMarksEarned || 0,
            maxMarks: parsed?.evaluation?.totalMarksAvailable || 0,
            strongestCompetency: parsed?.evaluation?.strongestCompetency || 'N/A'
          };
        });
    }

    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch assessment history' });
  }
}
