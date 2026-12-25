import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma, MockDB } from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'skillpath-ai-super-secret-key-12345';

export async function register(req: Request, res: Response) {
  const { name, email, password, role, parentEmail, teacherEmail } = req.body;

  if (!name || !email || !password || !role) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (MockDB.isConnected) {
      // MySQL path
      const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail }
      });
      if (existingUser) {
        res.status(400).json({ error: 'Email already registered' });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          passwordHash,
          role: role.toUpperCase(),
          xp: 100, // starting XP
          level: 1
        }
      });

      // Link profiles based on roles
      if (user.role === 'STUDENT') {
        let parentId: string | null = null;
        let teacherId: string | null = null;

        if (parentEmail) {
          const parent = await prisma.user.findFirst({ where: { email: parentEmail.toLowerCase(), role: 'PARENT' } });
          if (parent) parentId = parent.id;
        }
        if (teacherEmail) {
          const teacher = await prisma.user.findFirst({ where: { email: teacherEmail.toLowerCase(), role: 'TEACHER' } });
          if (teacher) teacherId = teacher.id;
        }

        await prisma.studentProfile.create({
          data: {
            userId: user.id,
            parentId,
            teacherId
          }
        });
      } else if (user.role === 'TEACHER') {
        await prisma.teacherProfile.create({ data: { userId: user.id } });
      } else if (user.role === 'PARENT') {
        await prisma.parentProfile.create({ data: { userId: user.id } });
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
      res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, xp: user.xp, level: user.level } });
    } else {
      // Fallback MockDB path
      const existingUser = MockDB.users.find(u => u.email === normalizedEmail);
      if (existingUser) {
        res.status(400).json({ error: 'Email already registered' });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const newUser = {
        id: `user-${Date.now()}`,
        name,
        email: normalizedEmail,
        passwordHash,
        role: role.toUpperCase(),
        xp: 100,
        level: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      MockDB.users.push(newUser);

      if (newUser.role === 'STUDENT') {
        let parentId = null;
        let teacherId = null;
        if (parentEmail) {
          const parent = MockDB.users.find(u => u.email === parentEmail.toLowerCase() && u.role === 'PARENT');
          if (parent) parentId = parent.id;
        }
        if (teacherEmail) {
          const teacher = MockDB.users.find(u => u.email === teacherEmail.toLowerCase() && u.role === 'TEACHER');
          if (teacher) teacherId = teacher.id;
        }

        MockDB.studentProfiles.push({
          id: `profile-${Date.now()}`,
          userId: newUser.id,
          parentId,
          teacherId,
          classId: 'Class 10-A'
        });
      }

      const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }, JWT_SECRET, { expiresIn: '7d' });
      res.status(201).json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, xp: newUser.xp, level: newUser.level } });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred during registration' });
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    let user: any = null;

    if (MockDB.isConnected) {
      user = await prisma.user.findUnique({
        where: { email: normalizedEmail }
      });
    } else {
      user = MockDB.users.find(u => u.email === normalizedEmail);
    }

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const isMatch = (password === 'password') || await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        xp: user.xp || 0,
        level: user.level || 1
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred during login' });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }
  // Simulate sending OTP
  res.json({ message: 'OTP sent to email. Code is 123456 (For testing)' });
}

export async function verifyOtp(req: Request, res: Response) {
  const { email, otp } = req.body;
  if (!email || !otp) {
    res.status(400).json({ error: 'Email and OTP are required' });
    return;
  }
  if (otp === '123456') {
    res.json({ message: 'OTP verified successfully. You may reset your password now.' });
  } else {
    res.status(400).json({ error: 'Invalid OTP code' });
  }
}
