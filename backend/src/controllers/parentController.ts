import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { prisma, MockDB } from '../db';

export async function getChildProgress(req: AuthRequest, res: Response) {
  const parentId = req.user?.id;
  if (!parentId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let studentUser: any = null;
    let studentSkills: any[] = [];
    let studentCareers: any[] = [];
    let studentRoadmap: any = null;
    let studentAchievements: any[] = [];

    if (MockDB.isConnected) {
      const studentProfile = await prisma.studentProfile.findFirst({
        where: { parentId },
        include: { user: true }
      });

      if (studentProfile && studentProfile.user) {
        const studentId = studentProfile.userId;
        studentUser = {
          id: studentProfile.user.id,
          name: studentProfile.user.name,
          email: studentProfile.user.email,
          level: studentProfile.user.level,
          xp: studentProfile.user.xp
        };

        studentSkills = await prisma.skill.findMany({ where: { userId: studentId } });
        studentCareers = await prisma.careerRecommendation.findMany({ where: { userId: studentId } });
        studentRoadmap = await prisma.roadmap.findFirst({ where: { userId: studentId } });
        
        const userAchs = await prisma.userAchievement.findMany({
          where: { userId: studentId },
          include: { achievement: true }
        });
        studentAchievements = userAchs.map((ua: any) => ua.achievement);
      }
    } else {
      // MockDB flow
      const profile = MockDB.studentProfiles.find(p => p.parentId === parentId);
      if (profile) {
        const studentId = profile.userId;
        const u = MockDB.users.find(x => x.id === studentId);
        if (u) {
          studentUser = { id: u.id, name: u.name, email: u.email, level: u.level, xp: u.xp };
        }

        studentSkills = MockDB.skills.filter(s => s.userId === studentId);
        studentCareers = MockDB.careerRecommendations.filter(cr => cr.userId === studentId);
        studentRoadmap = MockDB.roadmaps.find(rm => rm.userId === studentId);

        const userAchs = MockDB.userAchievements.filter((ua: any) => ua.userId === studentId);
        studentAchievements = userAchs.map((ua: any) => MockDB.achievements.find((a: any) => a.id === ua.achievementId)).filter(Boolean);
      }
    }

    if (!studentUser) {
      res.status(404).json({ error: 'No linked student found for this parent.' });
      return;
    }

    res.json({
      child: studentUser,
      skills: studentSkills,
      careers: studentCareers,
      roadmap: studentRoadmap,
      achievements: studentAchievements
    });

  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch child progress' });
  }
}
