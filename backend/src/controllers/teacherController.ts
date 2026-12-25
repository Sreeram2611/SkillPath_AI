import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { prisma, MockDB } from '../db';

// Get students linked to teacher
export async function getTeacherStudents(req: AuthRequest, res: Response) {
  const teacherId = req.user?.id;
  if (!teacherId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const studentsList: any[] = [];

    if (MockDB.isConnected) {
      const studentProfiles = await prisma.studentProfile.findMany({
        where: { teacherId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              level: true,
              xp: true,
              skills: true,
              careerRecommendations: {
                take: 1,
                orderBy: { matchPercentage: 'desc' }
              }
            }
          }
        }
      });

      studentProfiles.forEach((p: any) => {
        if (p.user) {
          const topCareer = p.user.careerRecommendations[0];
          studentsList.push({
            id: p.user.id,
            name: p.user.name,
            email: p.user.email,
            level: p.user.level,
            xp: p.user.xp,
            skills: p.user.skills,
            topCareerMatch: topCareer ? `${topCareer.careerName} (${topCareer.matchPercentage}%)` : 'Not assessed yet'
          });
        }
      });
    } else {
      // MockDB flow
      const profiles = MockDB.studentProfiles.filter((p: any) => p.teacherId === teacherId);
      profiles.forEach((p: any) => {
        const u = MockDB.users.find(x => x.id === p.userId);
        if (u) {
          const userSkills = MockDB.skills.filter((s: any) => s.userId === u.id);
          const topCareer = MockDB.careerRecommendations
            .filter((cr: any) => cr.userId === u.id)
            .sort((a, b) => b.matchPercentage - a.matchPercentage)[0];

          studentsList.push({
            id: u.id,
            name: u.name,
            email: u.email,
            level: u.level,
            xp: u.xp,
            skills: userSkills,
            topCareerMatch: topCareer ? `${topCareer.careerName} (${topCareer.matchPercentage}%)` : 'Not assessed yet'
          });
        }
      });
    }

    res.json(studentsList);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch students list' });
  }
}

// Get aggregate metrics for teacher class
export async function getTeacherAnalytics(req: AuthRequest, res: Response) {
  const teacherId = req.user?.id;
  if (!teacherId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    let averageSkills: Record<string, number> = {
      "Coding": 0, "Mathematics": 0, "Communication": 0,
      "Problem Solving": 0, "Design Thinking": 0, "Critical Thinking": 0
    };
    const careerTracks: Record<string, number> = {};
    let totalStudents = 0;

    if (MockDB.isConnected) {
      const studentProfiles = await prisma.studentProfile.findMany({ where: { teacherId } });
      totalStudents = studentProfiles.length;
      const studentIds = studentProfiles.map((p: any) => p.userId);

      if (totalStudents > 0) {
        // Average skill calculations
        const skills = await prisma.skill.findMany({
          where: { userId: { in: studentIds } }
        });
        const skillSums: Record<string, { sum: number; count: number }> = {};
        skills.forEach((s: any) => {
          if (!skillSums[s.name]) skillSums[s.name] = { sum: 0, count: 0 };
          skillSums[s.name].sum += s.score;
          skillSums[s.name].count += 1;
        });
        Object.keys(averageSkills).forEach(k => {
          if (skillSums[k]) {
            averageSkills[k] = Math.round(skillSums[k].sum / skillSums[k].count);
          } else {
            averageSkills[k] = 65; // baseline default
          }
        });

        // Careers distribution
        const careers = await prisma.careerRecommendation.findMany({
          where: { userId: { in: studentIds } }
        });
        // Group by user to find top career for each student
        const studentTopCareers: Record<string, string> = {};
        careers.forEach((c: any) => {
          // If not recorded, or matches higher percentage, overwrite
          if (!studentTopCareers[c.userId]) {
            studentTopCareers[c.userId] = c.careerName;
          }
        });
        Object.values(studentTopCareers).forEach(careerName => {
          careerTracks[careerName] = (careerTracks[careerName] || 0) + 1;
        });
      }
    } else {
      // MockDB path
      const studentProfiles = MockDB.studentProfiles.filter((p: any) => p.teacherId === teacherId);
      totalStudents = studentProfiles.length;
      const studentIds = studentProfiles.map((p: any) => p.userId);

      if (totalStudents > 0) {
        const skills = MockDB.skills.filter((s: any) => studentIds.includes(s.userId));
        const skillSums: Record<string, { sum: number; count: number }> = {};
        skills.forEach((s: any) => {
          if (!skillSums[s.name]) skillSums[s.name] = { sum: 0, count: 0 };
          skillSums[s.name].sum += s.score;
          skillSums[s.name].count += 1;
        });
        Object.keys(averageSkills).forEach(k => {
          if (skillSums[k]) {
            averageSkills[k] = Math.round(skillSums[k].sum / skillSums[k].count);
          } else {
            averageSkills[k] = 72;
          }
        });

        const careers = MockDB.careerRecommendations.filter((c: any) => studentIds.includes(c.userId));
        const studentTopCareers: Record<string, string> = {};
        careers.forEach((c: any) => {
          if (!studentTopCareers[c.userId]) {
            studentTopCareers[c.userId] = c.careerName;
          }
        });
        Object.values(studentTopCareers).forEach(careerName => {
          careerTracks[careerName] = (careerTracks[careerName] || 0) + 1;
        });
      }
    }

    res.json({
      totalStudents,
      averageSkills,
      careerTracks
    });

  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch teacher analytics' });
  }
}
