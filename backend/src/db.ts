import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: ['error'],
});

// Seed data for the Mock DB so the app is immediately populated with interactive data
export class MockDB {
  static isConnected = false;

  static users: any[] = [
    {
      id: "demo-student-id",
      name: "Alex Johnson",
      email: "student@skillpath.ai",
      passwordHash: "$2a$10$tZg/tO429Qo.V0Kz3/x5luf70p6t4iG23u.sC3qW.R6rU61K31wR6", // password
      role: "STUDENT",
      xp: 1250,
      level: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "demo-teacher-id",
      name: "Dr. Sarah Taylor",
      email: "teacher@skillpath.ai",
      passwordHash: "$2a$10$tZg/tO429Qo.V0Kz3/x5luf70p6t4iG23u.sC3qW.R6rU61K31wR6", // password
      role: "TEACHER",
      xp: 0,
      level: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "demo-parent-id",
      name: "Robert Johnson",
      email: "parent@skillpath.ai",
      passwordHash: "$2a$10$tZg/tO429Qo.V0Kz3/x5luf70p6t4iG23u.sC3qW.R6rU61K31wR6", // password
      role: "PARENT",
      xp: 0,
      level: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "demo-admin-id",
      name: "Admin Overseer",
      email: "admin@skillpath.ai",
      passwordHash: "$2a$10$tZg/tO429Qo.V0Kz3/x5luf70p6t4iG23u.sC3qW.R6rU61K31wR6", // password
      role: "ADMIN",
      xp: 0,
      level: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  static studentProfiles: any[] = [
    {
      id: "profile-1",
      userId: "demo-student-id",
      parentId: "demo-parent-id",
      teacherId: "demo-teacher-id",
      classId: "Class 10-A"
    }
  ];

  static teacherProfiles: any[] = [
    {
      id: "tprofile-1",
      userId: "demo-teacher-id"
    }
  ];

  static parentProfiles: any[] = [
    {
      id: "pprofile-1",
      userId: "demo-parent-id"
    }
  ];

  static assessments: any[] = [];

  static skills: any[] = [
    { id: "s1", userId: "demo-student-id", name: "Analytical", score: 90, updatedAt: new Date() },
    { id: "s2", userId: "demo-student-id", name: "Technical", score: 85, updatedAt: new Date() },
    { id: "s3", userId: "demo-student-id", name: "Creative", score: 75, updatedAt: new Date() },
    { id: "s4", userId: "demo-student-id", name: "Communication", score: 70, updatedAt: new Date() },
    { id: "s5", userId: "demo-student-id", name: "Leadership", score: 80, updatedAt: new Date() },
    { id: "s6", userId: "demo-student-id", name: "Research", score: 85, updatedAt: new Date() },
    // Legacy aliases
    { id: "s7", userId: "demo-student-id", name: "Coding", score: 85, updatedAt: new Date() },
    { id: "s8", userId: "demo-student-id", name: "Mathematics", score: 90, updatedAt: new Date() },
    { id: "s9", userId: "demo-student-id", name: "Problem Solving", score: 90, updatedAt: new Date() },
    { id: "s10", userId: "demo-student-id", name: "Design Thinking", score: 75, updatedAt: new Date() },
    { id: "s11", userId: "demo-student-id", name: "Critical Thinking", score: 85, updatedAt: new Date() }
  ];

  static careerRecommendations: any[] = [
    {
      id: "cr1",
      userId: "demo-student-id",
      careerName: "AI Engineer",
      matchPercentage: 95,
      reason: "Your high scores in Coding, Mathematics, and Problem Solving show you have a natural aptitude for logical analysis. Combined with your strong analytical thinking personality, you are exceptionally suited for designing AI models and pipelines.",
      requiredSkills: ["Python", "Machine Learning", "Neural Networks", "Mathematics", "Problem Solving"],
      futureDemand: "High (35% Growth)",
      salaryRange: "$110,000 - $175,000",
      educationPath: "Bachelor's or Master's degree in Computer Science, Data Science, or Mathematics. Focus on algorithms and statistics.",
      createdAt: new Date()
    },
    {
      id: "cr2",
      userId: "demo-student-id",
      careerName: "Data Scientist",
      matchPercentage: 88,
      reason: "You possess solid mathematical and programming skills, which are crucial for extracting insights from massive datasets. Your strong analytical thinking helps in interpreting complex patterns.",
      requiredSkills: ["SQL", "Python", "Data Visualization", "Statistics", "Critical Thinking"],
      futureDemand: "High (28% Growth)",
      salaryRange: "$95,000 - $145,000",
      educationPath: "Degree in statistics, computer science, or business analytics.",
      createdAt: new Date()
    }
  ];

  static roadmaps: any[] = [
    {
      id: "rm1",
      userId: "demo-student-id",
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
      ],
      createdAt: new Date()
    }
  ];

  static achievements: any[] = [
    { id: "ach-1", title: "Explorer", description: "Completed your first assessment.", badgeIcon: "compass" },
    { id: "ach-2", title: "Skill Master", description: "Score above 85% in any technical skill.", badgeIcon: "award" },
    { id: "ach-3", title: "Fast Learner", description: "Completed all beginner milestones.", badgeIcon: "zap" },
    { id: "ach-4", title: "Career Ready", description: "Unlock a 90%+ career recommendation match.", badgeIcon: "briefcase" }
  ];

  static userAchievements: any[] = [
    { id: "ua1", userId: "demo-student-id", achievementId: "ach-1", earnedAt: new Date() },
    { id: "ua2", userId: "demo-student-id", achievementId: "ach-2", earnedAt: new Date() }
  ];

  static streaks: any[] = [
    { id: "st1", userId: "demo-student-id", count: 5, lastActive: new Date() }
  ];
}

// Check if database is reachable, toggle mock flag
export async function checkDBConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    MockDB.isConnected = true;
    console.log("Successfully connected to MySQL Database via Prisma!");
  } catch (error) {
    MockDB.isConnected = false;
    console.warn("Could not connect to MySQL Database. Falling back to In-Memory Mock Database.");
  }
}
