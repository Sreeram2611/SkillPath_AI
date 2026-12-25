import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { prisma, MockDB } from '../db';
import { getAIMentorResponse } from '../services/aiService';
import { generateStudentPDF } from '../services/pdfService';

// AI Mentor Chatbot
export async function chatWithMentor(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const { message } = req.body;

  if (!userId || !message) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  try {
    let studentName = 'Student';
    let skills: any[] = [];
    let careers: any[] = [];

    if (MockDB.isConnected) {
      const u = await prisma.user.findUnique({ where: { id: userId } });
      if (u) studentName = u.name;
      skills = await prisma.skill.findMany({ where: { userId } });
      careers = await prisma.careerRecommendation.findMany({ where: { userId } });
    } else {
      const u = MockDB.users.find(x => x.id === userId);
      if (u) studentName = u.name;
      skills = MockDB.skills.filter(s => s.userId === userId);
      careers = MockDB.careerRecommendations.filter(cr => cr.userId === userId);
    }

    const responseText = await getAIMentorResponse(message, {
      name: studentName,
      skills,
      careers
    });

    res.json({ response: responseText });

  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to chat with AI Mentor' });
  }
}

// Skill Gap Analysis
export async function analyzeSkillGap(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const { careerName } = req.body;

  if (!userId || !careerName) {
    res.status(400).json({ error: 'Career name is required' });
    return;
  }

  try {
    let skills: any[] = [];
    let careerRec: any = null;

    if (MockDB.isConnected) {
      skills = await prisma.skill.findMany({ where: { userId } });
      careerRec = await prisma.careerRecommendation.findFirst({
        where: { userId, careerName }
      });
    } else {
      skills = MockDB.skills.filter(s => s.userId === userId);
      careerRec = MockDB.careerRecommendations.find(cr => cr.userId === userId && cr.careerName === careerName);
    }

    if (!careerRec) {
      res.status(404).json({ error: 'Career recommendation not found for analysis' });
      return;
    }

    // Map user skill scores
    const userSkillMap: Record<string, number> = {};
    skills.forEach(s => {
      userSkillMap[s.name] = s.score;
    });

    // Define target benchmarks for this career's required skills
    // We compare with standard benchmarks: e.g., Coding requires 90, Problem Solving requires 85, etc.
    const requiredSkills: string[] = Array.isArray(careerRec.requiredSkills)
      ? careerRec.requiredSkills
      : JSON.parse(careerRec.requiredSkills || '[]');

    const analysis = requiredSkills.map(skill => {
      // Find matching base competency score
      const sLower = skill.toLowerCase();
      let userScore = 50;

      if (sLower.includes('coding') || sLower.includes('program') || sLower.includes('tech') || sLower.includes('software') || sLower.includes('network')) {
        userScore = userSkillMap['Technical'] ?? userSkillMap['Coding'] ?? 50;
      } else if (sLower.includes('math') || sLower.includes('stat') || sLower.includes('logic') || sLower.includes('analytic') || sLower.includes('solv') || sLower.includes('algorithm')) {
        userScore = userSkillMap['Analytical'] ?? userSkillMap['Mathematics'] ?? userSkillMap['Problem Solving'] ?? 50;
      } else if (sLower.includes('design') || sLower.includes('figma') || sLower.includes('visual') || sLower.includes('creative') || sLower.includes('ui')) {
        userScore = userSkillMap['Creative'] ?? userSkillMap['Design Thinking'] ?? 50;
      } else if (sLower.includes('communication') || sLower.includes('speaking') || sLower.includes('writing') || sLower.includes('presentation')) {
        userScore = userSkillMap['Communication'] ?? 50;
      } else if (sLower.includes('lead') || sLower.includes('manage') || sLower.includes('project') || sLower.includes('team') || sLower.includes('coordinat')) {
        userScore = userSkillMap['Leadership'] ?? 50;
      } else if (sLower.includes('research') || sLower.includes('eval') || sLower.includes('data') || sLower.includes('think') || sLower.includes('inquir')) {
        userScore = userSkillMap['Research'] ?? userSkillMap['Critical Thinking'] ?? 50;
      } else {
        userScore = userSkillMap['Technical'] ?? userSkillMap['Analytical'] ?? 60;
      }

      const benchmark = 85; // Target platform benchmark score for career readiness
      const gap = Math.max(0, benchmark - userScore);

      return {
        skillName: skill,
        currentScore: userScore,
        targetScore: benchmark,
        gap: gap > 0 ? gap : 0
      };
    });

    res.json(analysis);

  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to analyze skill gap' });
  }
}

// Download PDF Report
export async function downloadReport(req: AuthRequest, res: Response) {
  const currentUserId = req.user?.id;
  const userRole = req.user?.role;
  if (!currentUserId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  let targetUserId = (req.query.studentId as string) || currentUserId;

  // Auto-resolve child if parent doesn't provide explicit studentId
  if (userRole === 'PARENT' && !req.query.studentId) {
    if (MockDB.isConnected) {
      const studentProfile = await prisma.studentProfile.findFirst({
        where: { parentId: currentUserId }
      });
      if (studentProfile) targetUserId = studentProfile.userId;
    } else {
      const profile = MockDB.studentProfiles.find(p => p.parentId === currentUserId);
      if (profile) targetUserId = profile.userId;
    }
  }

  try {
    let studentName = 'Student';
    let skills: any[] = [];
    let careers: any[] = [];

    let evaluationData: any = null;
    if (MockDB.isConnected) {
      const u = await prisma.user.findUnique({ where: { id: targetUserId } });
      if (u) studentName = u.name;
      skills = await prisma.skill.findMany({ where: { userId: targetUserId } });
      careers = await prisma.careerRecommendation.findMany({ where: { userId: targetUserId } });
      const latestAssess = await prisma.assessment.findFirst({
        where: { userId: targetUserId, status: 'COMPLETED' },
        orderBy: { createdAt: 'desc' }
      });
      if (latestAssess && latestAssess.answers) {
        evaluationData = (latestAssess.answers as any).evaluation;
      }
    } else {
      const u = MockDB.users.find(x => x.id === targetUserId);
      if (u) studentName = u.name;
      skills = MockDB.skills.filter(s => s.userId === targetUserId);
      careers = MockDB.careerRecommendations.filter(cr => cr.userId === targetUserId);
      const userAssessments = MockDB.assessments.filter(a => a.userId === targetUserId && a.status === 'COMPLETED');
      if (userAssessments.length > 0) {
        const latest = userAssessments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
        evaluationData = latest?.answers?.evaluation;
      }
    }

    const normalizedSkills = (skills || []).map((s: any) => {
      const score = Number(s.score) || 0;
      return {
        ...s,
        score: score <= 10 && score > 0 ? Math.round(score * 10) : Math.round(score)
      };
    });

    const pdfBuffer = await generateStudentPDF(studentName, normalizedSkills, careers, evaluationData);

    const safeFilename = studentName.replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="SkillPath_AI_Report_${safeFilename}.pdf"`);
    res.send(pdfBuffer);

  } catch (error: any) {
    console.error('PDF report download error:', error);
    res.status(500).json({ error: error.message || 'Failed to download report' });
  }
}

// Download Report for a Teacher-linked student
export async function downloadStudentReportForTeacher(req: AuthRequest, res: Response) {
  const { studentId } = req.params;

  try {
    let studentName = 'Student';
    let skills: any[] = [];
    let careers: any[] = [];

    let evaluationData: any = null;
    if (MockDB.isConnected) {
      const u = await prisma.user.findUnique({ where: { id: studentId } });
      if (u) studentName = u.name;
      skills = await prisma.skill.findMany({ where: { userId: studentId } });
      careers = await prisma.careerRecommendation.findMany({ where: { userId: studentId } });
      const latestAssess = await prisma.assessment.findFirst({
        where: { userId: studentId, status: 'COMPLETED' },
        orderBy: { createdAt: 'desc' }
      });
      if (latestAssess && latestAssess.answers) {
        evaluationData = (latestAssess.answers as any).evaluation;
      }
    } else {
      const u = MockDB.users.find(x => x.id === studentId);
      if (u) studentName = u.name;
      skills = MockDB.skills.filter(s => s.userId === studentId);
      careers = MockDB.careerRecommendations.filter(cr => cr.userId === studentId);
      const userAssessments = MockDB.assessments.filter(a => a.userId === studentId && a.status === 'COMPLETED');
      if (userAssessments.length > 0) {
        const latest = userAssessments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
        evaluationData = latest?.answers?.evaluation;
      }
    }

    const normalizedSkills = (skills || []).map((s: any) => {
      const score = Number(s.score) || 0;
      return {
        ...s,
        score: score <= 10 && score > 0 ? Math.round(score * 10) : Math.round(score)
      };
    });

    const pdfBuffer = await generateStudentPDF(studentName, normalizedSkills, careers, evaluationData);

    const safeFilename = studentName.replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="SkillPath_AI_Report_${safeFilename}.pdf"`);
    res.send(pdfBuffer);

  } catch (error: any) {
    console.error('Teacher student report download error:', error);
    res.status(500).json({ error: error.message || 'Failed to download student report' });
  }
}
