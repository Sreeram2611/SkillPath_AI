import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { prisma, MockDB } from '../db';

// Get Profile Overview
export async function getStudentProfile(req: AuthRequest, res: Response) {
  const userId = req.user?.id;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let userDetails: any = null;
    let achievementsCount = 0;
    let streakCount = 0;
    let assessmentsCount = 0;

    if (MockDB.isConnected) {
      userDetails = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true, role: true, xp: true, level: true }
      });
      achievementsCount = await prisma.userAchievement.count({ where: { userId } });
      const streak = await prisma.streak.findUnique({ where: { userId } });
      streakCount = streak ? streak.count : 0;
      assessmentsCount = await prisma.assessment.count({ where: { userId, status: 'COMPLETED' } });
    } else {
      const u = MockDB.users.find(x => x.id === userId);
      if (u) {
        userDetails = { name: u.name, email: u.email, role: u.role, xp: u.xp, level: u.level };
      }
      achievementsCount = MockDB.userAchievements.filter(ua => ua.userId === userId).length;
      const streak = MockDB.streaks.find(s => s.userId === userId);
      streakCount = streak ? streak.count : 0;
      assessmentsCount = MockDB.assessments.filter(a => a.userId === userId && a.status === 'COMPLETED').length;
    }

    if (!userDetails) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }

    res.json({
      ...userDetails,
      achievementsCount,
      streakCount,
      assessmentsCount
    });

  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch student profile' });
  }
}

// Get Skills
export async function getStudentSkills(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let skills: any[] = [];
    if (MockDB.isConnected) {
      skills = await prisma.skill.findMany({ where: { userId } });
    } else {
      skills = MockDB.skills.filter((s: any) => s.userId === userId);
    }
    
    // Normalize scores: any 1-10 slider scores are scaled to 10-100
    const normalizedSkills = skills.map((s: any) => {
      const num = Number(s.score) || 0;
      return {
        ...s,
        score: num <= 10 && num > 0 ? Math.min(100, Math.round(num * 10)) : Math.min(100, Math.round(num))
      };
    });
    
    res.json(normalizedSkills);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch student skills' });
  }
}

// Get Career Recommendations
export async function getStudentCareers(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let careers: any[] = [];
    if (MockDB.isConnected) {
      careers = await prisma.careerRecommendation.findMany({ where: { userId } });
    } else {
      careers = MockDB.careerRecommendations.filter(cr => cr.userId === userId);
    }
    res.json(careers);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch careers' });
  }
}

// Get Roadmap
export async function getStudentRoadmap(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let roadmap: any = null;
    if (MockDB.isConnected) {
      roadmap = await prisma.roadmap.findFirst({ where: { userId } });
    } else {
      roadmap = MockDB.roadmaps.find(rm => rm.userId === userId);
    }
    res.json(roadmap);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch roadmap' });
  }
}

// Update Roadmap Milestone Item (Complete/Incomplete)
export async function updateStudentRoadmap(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const { itemId, completed } = req.body;

  if (!userId || !itemId) {
    res.status(400).json({ error: 'Missing parameters' });
    return;
  }

  try {
    if (MockDB.isConnected) {
      const roadmap = await prisma.roadmap.findFirst({ where: { userId } });
      if (!roadmap) {
        res.status(404).json({ error: 'Roadmap not found' });
        return;
      }

      // Update item in milestones Json
      const milestones = roadmap.milestones as any[];
      const updatedMilestones = milestones.map(m => ({
        ...m,
        items: m.items.map((it: any) => it.id === itemId ? { ...it, completed } : it)
      }));

      const updated = await prisma.roadmap.update({
        where: { id: roadmap.id },
        data: { milestones: updatedMilestones }
      });
      res.json(updated);
    } else {
      const roadmap = MockDB.roadmaps.find(rm => rm.userId === userId);
      if (!roadmap) {
        res.status(404).json({ error: 'Roadmap not found' });
        return;
      }

      roadmap.milestones = roadmap.milestones.map((m: any) => ({
        ...m,
        items: m.items.map((it: any) => it.id === itemId ? { ...it, completed } : it)
      }));
      res.json(roadmap);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update roadmap' });
  }
}

// Get Achievements
export async function getStudentAchievements(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let achievements: any[] = [];
    if (MockDB.isConnected) {
      const userAchs = await prisma.userAchievement.findMany({
        where: { userId },
        include: { achievement: true }
      });
      achievements = userAchs.map((ua: any) => ({
        ...ua.achievement,
        earnedAt: ua.earnedAt
      }));
    } else {
      const userAchs = MockDB.userAchievements.filter((ua: any) => ua.userId === userId);
      achievements = userAchs.map((ua: any) => {
        const ach = MockDB.achievements.find((a: any) => a.id === ua.achievementId);
        return {
          ...ach,
          earnedAt: ua.earnedAt
        };
      });
    }
    res.json(achievements);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch achievements' });
  }
}
