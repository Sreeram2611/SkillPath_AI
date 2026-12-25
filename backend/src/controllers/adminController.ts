import { Request, Response } from 'express';
import { prisma, MockDB } from '../db';

// Get all users
export async function getAllUsers(req: Request, res: Response) {
  try {
    let users: any[] = [];
    if (MockDB.isConnected) {
      users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, xp: true, level: true, createdAt: true }
      });
    } else {
      users = MockDB.users.map(u => ({
        id: u.id, name: u.name, email: u.email, role: u.role, xp: u.xp, level: u.level, createdAt: u.createdAt
      }));
    }
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch users' });
  }
}

// Update user role
export async function updateUserRole(req: Request, res: Response) {
  const { id } = req.params;
  const { role } = req.body;

  if (!role) {
    res.status(400).json({ error: 'Role is required' });
    return;
  }

  try {
    const uppercaseRole = role.toUpperCase();
    if (MockDB.isConnected) {
      const updated = await prisma.user.update({
        where: { id },
        data: { role: uppercaseRole },
        select: { id: true, name: true, email: true, role: true }
      });
      res.json(updated);
    } else {
      const user = MockDB.users.find(u => u.id === id);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      user.role = uppercaseRole;
      res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update user role' });
  }
}

// Get admin platform-wide stats
export async function getAdminAnalytics(req: Request, res: Response) {
  try {
    let studentCount = 0;
    let teacherCount = 0;
    let parentCount = 0;
    let totalAssessments = 0;

    if (MockDB.isConnected) {
      studentCount = await prisma.user.count({ where: { role: 'STUDENT' } });
      teacherCount = await prisma.user.count({ where: { role: 'TEACHER' } });
      parentCount = await prisma.user.count({ where: { role: 'PARENT' } });
      totalAssessments = await prisma.assessment.count({ where: { status: 'COMPLETED' } });
    } else {
      studentCount = MockDB.users.filter(u => u.role === 'STUDENT').length;
      teacherCount = MockDB.users.filter(u => u.role === 'TEACHER').length;
      parentCount = MockDB.users.filter(u => u.role === 'PARENT').length;
      totalAssessments = MockDB.assessments.filter(a => a.status === 'COMPLETED').length;
    }

    res.json({
      usersCount: {
        student: studentCount,
        teacher: teacherCount,
        parent: parentCount,
        total: studentCount + teacherCount + parentCount
      },
      totalAssessments
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch platform analytics' });
  }
}
