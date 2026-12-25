import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api';
import { checkDBConnection, prisma, MockDB } from './db';

// Load Environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON body parsing
app.use(cors());
app.use(express.json());

// API Routes mounting
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: "Welcome to SkillPath AI API Server",
    dbConnected: MockDB.isConnected,
    timestamp: new Date()
  });
});

// Seed Database helper
async function seedDatabase() {
  if (MockDB.isConnected) {
    try {
      // 1. Seed Achievements
      const achievementCount = await prisma.achievement.count();
      if (achievementCount === 0) {
        await prisma.achievement.createMany({
          data: [
            { title: "Explorer", description: "Completed your first assessment.", badgeIcon: "compass" },
            { title: "Skill Master", description: "Score above 85% in any technical skill.", badgeIcon: "award" },
            { title: "Fast Learner", description: "Completed all beginner milestones.", badgeIcon: "zap" },
            { title: "Career Ready", description: "Unlock a 90%+ career recommendation match.", badgeIcon: "briefcase" }
          ]
        });
        console.log("Achievements database seed created successfully.");
      }

      // 2. Seed Test Users
      const userCount = await prisma.user.count();
      if (userCount === 0) {
        const passwordHash = "$2a$10$tZg/tO429Qo.V0Kz3/x5luf70p6t4iG23u.sC3qW.R6rU61K31wR6"; // hash for "password"

        // Create Admin
        await prisma.user.create({
          data: { name: "Admin Overseer", email: "admin@skillpath.ai", passwordHash, role: "ADMIN" }
        });

        // Create Teacher
        const teacher = await prisma.user.create({
          data: {
            name: "Dr. Sarah Taylor",
            email: "teacher@skillpath.ai",
            passwordHash,
            role: "TEACHER",
            teacherProfile: { create: {} }
          }
        });

        // Create Parent
        const parent = await prisma.user.create({
          data: {
            name: "Robert Johnson",
            email: "parent@skillpath.ai",
            passwordHash,
            role: "PARENT",
            parentProfile: { create: {} }
          }
        });

        // Create Student
        const student = await prisma.user.create({
          data: {
            name: "Alex Johnson",
            email: "student@skillpath.ai",
            passwordHash,
            role: "STUDENT",
            xp: 1250,
            level: 3,
            studentProfile: {
              create: {
                parentId: parent.id,
                teacherId: teacher.id,
                classId: "Class 10-A"
              }
            }
          }
        });

        // Seed Skills for student (6 Canonical Competencies + legacy aliases)
        await prisma.skill.createMany({
          data: [
            { userId: student.id, name: "Analytical", score: 90 },
            { userId: student.id, name: "Technical", score: 85 },
            { userId: student.id, name: "Creative", score: 75 },
            { userId: student.id, name: "Communication", score: 70 },
            { userId: student.id, name: "Leadership", score: 80 },
            { userId: student.id, name: "Research", score: 85 },
            { userId: student.id, name: "Coding", score: 85 },
            { userId: student.id, name: "Mathematics", score: 90 },
            { userId: student.id, name: "Problem Solving", score: 90 },
            { userId: student.id, name: "Design Thinking", score: 75 },
            { userId: student.id, name: "Critical Thinking", score: 85 }
          ]
        });

        // Seed default Career Recommendations for student
        await prisma.careerRecommendation.createMany({
          data: [
            {
              userId: student.id,
              careerName: "AI Engineer",
              matchPercentage: 95,
              reason: "Your high scores in Coding, Mathematics, and Problem Solving show you have a natural aptitude for logical analysis. Combined with your strong analytical thinking personality, you are exceptionally suited for designing AI models and pipelines.",
              requiredSkills: JSON.stringify(["Python", "Machine Learning", "Neural Networks", "Mathematics", "Problem Solving"]),
              futureDemand: "High (35% Growth)",
              salaryRange: "$110,000 - $175,000",
              educationPath: "Bachelor's or Master's degree in Computer Science, Data Science, or Mathematics. Focus on algorithms and statistics."
            },
            {
              userId: student.id,
              careerName: "Data Scientist",
              matchPercentage: 88,
              reason: "You possess solid mathematical and programming skills, which are crucial for extracting insights from massive datasets. Your strong analytical thinking helps in interpreting complex patterns.",
              requiredSkills: JSON.stringify(["SQL", "Python", "Data Visualization", "Statistics", "Critical Thinking"]),
              futureDemand: "High (28% Growth)",
              salaryRange: "$95,000 - $145,000",
              educationPath: "Degree in statistics, computer science, or business analytics."
            }
          ]
        });

        // Seed default Roadmap milestones for student
        await prisma.roadmap.create({
          data: {
            userId: student.id,
            title: "AI Engineer Growth Roadmap",
            milestones: [
              {
                phase: "Beginner",
                items: [
                  { id: "b1", title: "Master Python Basics", completed: true },
                  { id: "b2", title: "Learn Linear Algebra & Calculus", completed: true }
                ]
              },
              {
                phase: "Intermediate",
                items: [
                  { id: "i1", title: "Study Machine Learning Foundations", completed: false },
                  { id: "i2", title: "Build an Image Classifier Project", completed: false }
                ]
              },
              {
                phase: "Advanced",
                items: [
                  { id: "a1", title: "Deep Learning & Neural Networks (TensorFlow/PyTorch)", completed: false },
                  { id: "a2", title: "Deploy AI Models to Cloud Providers (AWS/GCP)", completed: false }
                ]
              },
              {
                phase: "Career Ready",
                items: [
                  { id: "c1", title: "Contribute to Open Source or Internship", completed: false },
                  { id: "c2", title: "Prepare Portfolio and Resume", completed: false }
                ]
              }
            ]
          }
        });

        // Seed default Streak for student
        await prisma.streak.create({
          data: { userId: student.id, count: 5 }
        });

        // Seed default Achievements earned for student
        const explorerAch = await prisma.achievement.findFirst({ where: { title: "Explorer" } });
        const masterAch = await prisma.achievement.findFirst({ where: { title: "Skill Master" } });
        if (explorerAch) {
          await prisma.userAchievement.create({ data: { userId: student.id, achievementId: explorerAch.id } });
        }
        if (masterAch) {
          await prisma.userAchievement.create({ data: { userId: student.id, achievementId: masterAch.id } });
        }

        console.log("Database default test users and profiles seeded successfully.");
      }
    } catch (err) {
      console.error("Failed to seed database:", err);
    }
  }
}

// Start Server
async function startServer() {
  // Check Database connection
  await checkDBConnection();
  
  // Seed Database if connected
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(` SkillPath AI Server is running on port ${PORT}`);
    console.log(` Mode: ${MockDB.isConnected ? 'MySQL Database' : 'In-Memory Mock Fallback'}`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(`===============================================`);
  });
}

startServer();
