import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Define structural interface for recommendations
export interface AICareerRecommendation {
  careerName: string;
  matchPercentage: number;
  reason: string;
  requiredSkills: string[];
  futureDemand: string;
  salaryRange: string;
  educationPath: string;
}

// Instantiate Gemini client if key is present
let genAI: any = null;
if (GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    console.log("Gemini AI API service configured successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini SDK:", err);
  }
}

/**
 * Main career recommender. Integrates Gemini API and falls back to rules-engine
 */
export async function generateCareerRecommendations(answers: any, skillScores: Record<string, number>): Promise<AICareerRecommendation[]> {
  if (GEMINI_API_KEY && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        Act as an expert EdTech Career Counselor.
        Analyze this student's assessment:
        
        Skill Scores (0-100 scale):
        ${JSON.stringify(skillScores, null, 2)}
        
        Interests & Personality Profile:
        ${JSON.stringify(answers, null, 2)}
        
        Return exactly 3 career recommendations that suit this profile.
        Format your response as a strict JSON array of objects, containing ONLY the JSON. Do not include markdown code block tags (\`\`\`json etc.).
        Each object in the array must strictly match this TypeScript interface:
        interface AICareerRecommendation {
          careerName: string;
          matchPercentage: number;
          reason: string; // Detail exactly why this suits their skills & personality
          requiredSkills: string[]; // List 5 key skills
          futureDemand: string; // e.g. "High (25% Growth)"
          salaryRange: string; // e.g. "$90,000 - $140,000"
          educationPath: string; // Step-by-step pathway
        }
      `;
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      
      // Strip markdown wrapper if the model returned it
      const cleanJsonStr = text.replace(/^```json/, '').replace(/```$/, '').trim();
      const careers = JSON.parse(cleanJsonStr);
      if (Array.isArray(careers) && careers.length > 0) {
        return careers;
      }
    } catch (error) {
      console.error("Gemini API call failed, falling back to local recommendation rules-engine:", error);
    }
  }

  // Local EdTech rule-based recommendation fallback
  return getLocalRecommendations(answers, skillScores);
}

/**
 * AI chatbot mentor simulation or API query
 */
export async function getAIMentorResponse(userMessage: string, studentProfile: any): Promise<string> {
  if (GEMINI_API_KEY && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
        You are an AI Mentor on the SkillPath AI platform.
        You are advising a student named ${studentProfile.name}.
        Their current skill profile is:
        ${JSON.stringify(studentProfile.skills, null, 2)}
        Their career recommendations are:
        ${JSON.stringify(studentProfile.careers, null, 2)}
        
        Student message: "${userMessage}"
        
        Provide a friendly, highly encouraging, and brief (2-4 sentences) response. Be specific about resources they can explore.
      `;
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.error("Gemini Chatbot API call failed:", error);
    }
  }

  // Fallback response selector
  return getLocalChatbotResponse(userMessage, studentProfile);
}

/**
 * Generate growth roadmaps based on recommendation
 */
export function generateRoadmapForCareer(careerName: string): any[] {
  const defaults: Record<string, any[]> = {
    "AI Engineer": [
      { phase: "Beginner", items: [{ id: "b1", title: "Master Python Basics", completed: false }, { id: "b2", title: "Learn Linear Algebra & Calculus", completed: false }] },
      { phase: "Intermediate", items: [{ id: "i1", title: "Study Machine Learning Foundations", completed: false }, { id: "i2", title: "Build an Image Classifier Project", completed: false }] },
      { phase: "Advanced", items: [{ id: "a1", title: "Deep Learning & Neural Networks (TensorFlow/PyTorch)", completed: false }, { id: "a2", title: "Deploy AI Models to Cloud Providers (AWS/GCP)", completed: false }] },
      { phase: "Career Ready", items: [{ id: "c1", title: "Contribute to Open Source or Internship", completed: false }, { id: "c2", title: "Prepare Portfolio and Resume", completed: false }] }
    ],
    "Software Engineer": [
      { phase: "Beginner", items: [{ id: "b1", title: "Learn Git & Command Line", completed: false }, { id: "b2", title: "Master Javascript & Data Structures", completed: false }] },
      { phase: "Intermediate", items: [{ id: "i1", title: "Study React, Next.js, & CSS Frameworks", completed: false }, { id: "i2", title: "Learn Backend APIs & Databases (Node/Express)", completed: false }] },
      { phase: "Advanced", items: [{ id: "a1", title: "Understand Web Security, CORS, & JWT", completed: false }, { id: "a2", title: "Learn Docker & CI/CD Pipelines", completed: false }] },
      { phase: "Career Ready", items: [{ id: "c1", title: "Build a Full-Stack Capstone Project", completed: false }, { id: "c2", title: "Prepare for DSA/System Design Interviews", completed: false }] }
    ],
    "Data Scientist": [
      { phase: "Beginner", items: [{ id: "b1", title: "Learn SQL & Relational Databases", completed: false }, { id: "b2", title: "Master Python (Pandas, NumPy, Matplotlib)", completed: false }] },
      { phase: "Intermediate", items: [{ id: "i1", title: "Learn Exploratory Data Analysis (EDA)", completed: false }, { id: "i2", title: "Master Probability & Statistics", completed: false }] },
      { phase: "Advanced", items: [{ id: "a1", title: "Learn Big Data Tools (Spark/Hadoop)", completed: false }, { id: "a2", title: "Build Predictive Models (Scikit-Learn)", completed: false }] },
      { phase: "Career Ready", items: [{ id: "c1", title: "Create an Interactive Tableau/PowerBI Dashboard", completed: false }, { id: "c2", title: "Apply for Junior Data Analyst/Scientist Roles", completed: false }] }
    ]
  };

  return defaults[careerName] || defaults["Software Engineer"];
}

// Local Fallback Helpers
function getLocalRecommendations(answers: any, skillScores: Record<string, number>): AICareerRecommendation[] {
  // Sort skills to find primary strengths
  const sortedSkills = Object.entries(skillScores).sort((a, b) => b[1] - a[1]);
  const primaryStrength = sortedSkills[0]?.[0] || 'Problem Solving';
  const secondaryStrength = sortedSkills[1]?.[0] || 'Critical Thinking';

  const recommendations: AICareerRecommendation[] = [];

  if (primaryStrength === 'Coding' || primaryStrength === 'Mathematics' || primaryStrength === 'Problem Solving') {
    recommendations.push({
      careerName: "AI Engineer",
      matchPercentage: 95,
      reason: `You scored exceptionally well in ${primaryStrength} (${skillScores[primaryStrength]}%) and ${secondaryStrength}. These skills form the foundational pillars of algorithm design and data analysis, which are key for AI model development.`,
      requiredSkills: ["Python Programming", "Machine Learning (Scikit-Learn)", "Deep Learning (PyTorch)", "Probability & Statistics", "API Integration"],
      futureDemand: "Very High (35% growth, driven by generative AI boom)",
      salaryRange: "$110,000 - $180,000",
      educationPath: "Complete a Bachelor's in Computer Science, specialize in Artificial Intelligence. Secure certifications in TensorFlow/PyTorch."
    });
    recommendations.push({
      careerName: "Software Engineer",
      matchPercentage: 88,
      reason: `Your high proficiency in ${primaryStrength} translates perfectly into coding and logical construction. Coupled with design and critical thinking, you will be highly successful in full-stack web development.`,
      requiredSkills: ["JavaScript/TypeScript", "React/Next.js", "Node.js & Databases", "Data Structures & Algorithms", "Git Version Control"],
      futureDemand: "High (22% projected growth)",
      salaryRange: "$90,000 - $150,000",
      educationPath: "Pursue a degree in Software Engineering or Computer Science, or complete a full-stack development curriculum with open-source project contributions."
    });
    recommendations.push({
      careerName: "Data Scientist",
      matchPercentage: 84,
      reason: `With strong analytical skills and a score of ${skillScores['Mathematics']}% in Mathematics, you possess the quantitative rigor required to extract patterns, run statistical tests, and manage databases.`,
      requiredSkills: ["SQL Database Design", "Python Data Science (Pandas)", "Data Visualization", "Statistical Analysis", "Storytelling with Data"],
      futureDemand: "High (28% projected growth)",
      salaryRange: "$95,000 - $145,000",
      educationPath: "Pursue a degree in Statistics, Data Science, or Mathematics. Create a portfolio of analysis reports on Kaggle datasets."
    });
  } else if (primaryStrength === 'Design Thinking' || primaryStrength === 'Communication') {
    recommendations.push({
      careerName: "Graphic Designer",
      matchPercentage: 92,
      reason: `Your top score in Design Thinking (${skillScores['Design Thinking']}%) showcases deep creativity and visual intelligence. This makes you a perfect fit for creating visual identities and marketing designs.`,
      requiredSkills: ["Adobe Creative Suite", "Figma", "Typography & Layout", "Color Theory", "Client Communication"],
      futureDemand: "Medium (5% growth, stable demand)",
      salaryRange: "$55,000 - $85,000",
      educationPath: "Obtain a Bachelor's in Fine Arts or Graphic Design. Build a strong visual portfolio showing branding projects."
    });
    recommendations.push({
      careerName: "Product Manager",
      matchPercentage: 86,
      reason: `A strong mixture of Design Thinking and Communication enables you to understand user problems, collaborate with engineering teams, and define product roadmaps.`,
      requiredSkills: ["Product Strategy", "User Research", "Agile Methodologies", "Figma wireframing", "Cross-functional Collaboration"],
      futureDemand: "High (15% growth)",
      salaryRange: "$100,000 - $160,000",
      educationPath: "Obtain a degree in Business, Computer Science, or Design. Build side projects and lead teams to gain experience."
    });
  } else {
    // Generic high-quality recommendations
    recommendations.push({
      careerName: "Entrepreneur",
      matchPercentage: 90,
      reason: `Your well-balanced skill profile and high scores in Problem Solving and Communication indicate high leadership potential. You have the critical thinking required to identify market gaps and raise resources.`,
      requiredSkills: ["Business Strategy", "Financial Planning", "Public Speaking", "Risk Management", "Product Pitching"],
      futureDemand: "High (Entrepreneurship is dynamic and growing)",
      salaryRange: "Variable (Highly lucrative based on startup success)",
      educationPath: "Major in Business Administration, Finance, or Marketing. Start small ventures or lead student organizations during studies."
    });
    recommendations.push({
      careerName: "Research Scientist",
      matchPercentage: 85,
      reason: `Your top scores in Critical Thinking (${skillScores['Critical Thinking']}%) and Mathematics display an outstanding fit for logical research, data gathering, and academic studies.`,
      requiredSkills: ["Scientific Method", "Statistical Modeling", "Academic Writing", "Laboratory/Computer Modeling", "Peer Review"],
      futureDemand: "Medium (8% growth)",
      salaryRange: "$75,000 - $120,000",
      educationPath: "Obtain a Bachelor's, followed by a Ph.D. in your scientific domain of interest (Physics, Biotech, AI research)."
    });
  }

  return recommendations;
}

function getLocalChatbotResponse(message: string, profile: any): string {
  const msg = message.toLowerCase();
  const career = profile.careers?.[0]?.careerName || "AI Engineer";
  const match = profile.careers?.[0]?.matchPercentage || 95;

  if (msg.includes("hello") || msg.includes("hi")) {
    return `Hello ${profile.name}! I am your SkillPath AI Mentor. Looking at your profile, your top career match is **${career}** (${match}% match). How can I assist you with your roadmap or skills today?`;
  }
  if (msg.includes("career") || msg.includes("best") || msg.includes("job")) {
    return `Based on your high scores in technology, problem solving, and analytical interests, a career as a **${career}** is a fantastic match. You can check out your growth roadmap for step-by-step milestones to prepare!`;
  }
  if (msg.includes("skill") || msg.includes("learn") || msg.includes("improve")) {
    return `To accelerate your progress towards becoming a **${career}**, I recommend focusing on building projects. For instance, try starting with a basic python script or a simple frontend web application to hone your problem-solving skills!`;
  }
  if (msg.includes("course") || msg.includes("study") || msg.includes("certification")) {
    return `I recommend taking a look at courses like "Introduction to Python" or "Computational Mathematics" on Coursera. Obtaining certificates from Google or IBM will significantly bolster your resume!`;
  }
  return `That is a great question, ${profile.name}! Exploring your roadmap milestones is the best way to tackle this. Remember that consistency beats intensity. Focus on completing 1 small milestone each week!`;
}
