import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuestionSchema, insertTipSchema } from "@shared/schema";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Questions
  app.get(api.questions.list.path, async (_req, res) => {
    const questions = await storage.getQuestions();
    res.json(questions);
  });

  app.get(api.questions.get.path, async (req, res) => {
    const question = await storage.getQuestion(Number(req.params.id));
    if (!question) return res.status(404).json({ message: "Question not found" });
    res.json(question);
  });

  app.patch(api.questions.toggleFavorite.path, async (req, res) => {
    const { isFavorite } = req.body;
    const question = await storage.toggleFavoriteQuestion(Number(req.params.id), isFavorite);
    if (!question) return res.status(404).json({ message: "Question not found" });
    res.json(question);
  });

  // Tips
  app.get(api.tips.list.path, async (_req, res) => {
    const tips = await storage.getTips();
    res.json(tips);
  });

  // Practice
  app.post(api.practice.submit.path, async (req, res) => {
    try {
      const answer = await storage.submitUserAnswer(req.body);
      res.status(201).json(answer);
    } catch (err) {
      res.status(500).json({ message: "Failed to submit answer" });
    }
  });

  // AI Generation
  app.post(api.ai.generate.path, async (req, res) => {
    try {
      const { prompt } = req.body;
      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are an expert interview coach for a Data Architect role at ESF (English Schools Foundation). Provide concise, strategic advice." },
          { role: "user", content: prompt }
        ],
        max_completion_tokens: 500,
      });

      const content = response.choices[0].message.content || "No response generated.";
      res.json({ content });
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ message: error.message || "AI generation failed" });
    }
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingQuestions = await storage.getQuestions();
  if (existingQuestions.length === 0) {
    const questions = [
      {
        category: "Soft Skills & Culture",
        question: "Tell us about yourself and why you are the right fit for ESF.",
        strategy: "Don't just list technologies. Connect your 20 years of experience to their specific '22 schools' challenge.",
        sampleAnswer: "I am a Solution/Data Architect with over two decades of experience in complex cloud migrations and data strategy. Throughout my career at global firms like Capgemini (HSBC), Deloitte and Coforge (SATS & Cathay), I have specialized in breaking down data silos. I am the right fit for ESF because I don't just build databases; I act as a Transformation Partner. I have a proven track record of translating complex SQL and ETL processes into 'technical clarity' for stakeholders, ensuring that the transition for the 22 schools is not just technically sound, but also supportive for the ESF Management, users such as staff and students who rely on that data daily."
      },
      {
        category: "Soft Skills & Culture",
        question: "How do you explain a complex technical issue to a non-technical school principal or parent?",
        strategy: "Focus on empathy and 'Service-Oriented' mindset. Use the 'Bridge Technique'.",
        sampleAnswer: "I use the 'Bridge Technique.' I start with the business impact—the 'why'—before the 'how.' For example, if we are experiencing a delay in data mapping, I wouldn't discuss ETL latency. Instead, I would explain to the school staff that we are performing an extra layer of 'quality cleaning' to ensure that student records are 100% accurate before they go live. My goal is to be a hands-on partner who provides reassurance through transparency."
      },
      {
        category: "Data Migration & Strategy",
        question: "Describe your experience leading a large-scale data migration. How would you approach consolidating 22 different school systems?",
        strategy: "Mention your work at Coforge or Capgemini (e.g., the D365 to Azure migration). Focus on Profiling, Mapping, ETL, and Reconciliation.",
        sampleAnswer: "In my recent role at Coforge, I led cloud migration projects that improved operational efficiency by 30%. For ESF, my strategy would involve four pillars: Profiling, Mapping, ETL, and Reconciliation. With 22 schools, the challenge is data variance. I would first collaborate with cleaning vendors to 'standardize' the data. Then, I would design a robust ETL process to ensure integrity during the 'cutover' phase, ensuring zero downtime for school operations."
      },
      {
        category: "Data Migration & Strategy",
        question: "How do you ensure data quality and integrity when working with external vendors?",
        strategy: "Focus on 'Governance' and 'Audits'. Mention setting SLAs and RPOs.",
        sampleAnswer: "Data is only as good as its integrity. I implement strict Data Governance frameworks. At Deloitte, I acted as an Azure Cloud SME where I defined SLAs and RPOs. For ESF, I would set clear 'Data Quality Gates' for vendors. Before any data enters the unified database, it must pass automated validation scripts and manual audits to ensure compliance with ESF’s privacy standards."
      },
      {
        category: "Architecture & Innovation",
        question: "How would you design a data architecture that is both scalable and interoperable for a large educational organization?",
        strategy: "Mention your 'Modernization' experience and 'Downstream Flow'. Hub-and-Spoke architecture.",
        sampleAnswer: "I design with the 'Downstream Flow' in mind. At Coforge, I modernized build systems to increase performance by 30%. For ESF, I would design a Hub-and-Spoke architecture. The unified database acts as the 'Single Source of Truth,' while APIs ensure interoperability with school-specific applications. This ensures that as ESF grows or adds new educational tools, the core data blueprint remains robust and scalable."
      },
      {
        category: "Architecture & Innovation",
        question: "How do you see AI improving educational outcomes within this data architecture?",
        strategy: "Leverage your GenAI/RAG skills. Moving from 'Data Storage' to 'Data Intelligence'.",
        sampleAnswer: "A unified database is the foundation for AI innovation. Once we consolidate the 22 schools, we can implement Retrieval-Augmented Generation (RAG) models. For example, we could build an AI assistant for teachers that securely queries the unified database to provide 'Actionable Insights' on student performance trends. My goal is to move ESF from 'Data Storage' to 'Data Intelligence'."
      }
    ];

    for (const q of questions) {
      await storage.createQuestion(q);
    }

    const additionalQuestions = [
      {
        category: "Data Migration & Strategy",
        question: "Can you walk us through the specific phases of a data migration exercise?",
        strategy: "Use the 'Profiling, Mapping, ETL, and Reconciliation' framework mentioned in the JD.",
        sampleAnswer: "I follow a four-phase approach: 1. Profiling (analyzing source data for quality and variance across the 22 schools), 2. Mapping (defining how source fields align with the unified database), 3. ETL (Extract, Transform, and Load using automated scripts), and 4. Reconciliation (auditing the destination data against the source to ensure 100% integrity)."
      },
      {
        category: "Architecture & Technical Operations",
        question: "Why do you recommend a Hub-and-Spoke architecture for ESF?",
        strategy: "Focus on the 'Single Source of Truth' and 'Interoperability'.",
        sampleAnswer: "A Hub-and-Spoke model is ideal for ESF because the 'Hub' (unified database) acts as the Single Source of Truth for foundational student/staff data, while the 'Spokes' (APIs) allow for seamless interoperability with school-specific applications. This ensures that downstream systems stay synchronized without being tightly coupled to the core database."
      },
      {
        category: "Soft Skills & Culture",
        question: "Give an example of a time you handled a difficult stakeholder using the STAR method.",
        strategy: "Situation, Task, Action, Result. Highlight the 'Transformation Partner' mindset.",
        sampleAnswer: "Situation: During a migration at Coforge, a school principal was concerned about data downtime. Task: I needed to reassure them while maintaining the project timeline. Action: I used the 'Bridge Technique'—explaining the 'Why' (data quality) before the 'How' (ETL cycles). Result: By providing technical clarity, I gained their trust, and the migration was completed with zero complaints from their staff."
      },
      {
        category: "Architecture & Technical Operations",
        question: "How do you ensure data flows reliably to downstream systems?",
        strategy: "Mention 'Downstream Flow' and 'SQL Optimization'.",
        sampleAnswer: "I oversee the architecture with a focus on 'Downstream Flow'. By implementing robust integration layers and optimized SQL views, I ensure that data consumed by school functionalities (like reporting or parent portals) is always accurate and performant. Regular data audits act as the final gate to maintain strict privacy standards."
      }
    ];

    for (const q of additionalQuestions) {
      await storage.createQuestion(q);
    }
  }

  const existingTips = await storage.getTips();
  if (existingTips.length === 0) {
    const tipsData = [
      { category: "Video Recording", title: "The One-Shot Rule", content: "Since you cannot restart, have a glass of water nearby and do the 'Practice' session at least 3 times to get used to the timer." },
      { category: "Video Recording", title: "Eye Contact", content: "Look directly at the camera lens, not the screen. This makes the 'Transformation Partner' connection feel real to the HR team." },
      { category: "Video Recording", title: "The 2-Minute Drill", content: "Most video interviews give you 2–3 minutes per answer. If you see the timer hitting 30 seconds, start your 'Result' (the 'R' in STAR) immediately." },
      { category: "General", title: "The Senior Persona", content: "Speak with the confidence of a consultant who has 'seen it all,' but maintain the 'service-oriented mindset'." },
      { category: "General", title: "The One ESF Concept", content: "Mention that you want to help create a 'One ESF' data culture where information is no longer siloed." },
      { category: "General", title: "Technical Clarity", content: "When you explain a technical concept, briefly explain why it matters to the school (e.g., 'so teachers have accurate class lists')." }
    ];

    for (const t of tipsData) {
      await storage.createTip(t);
    }
  }
}
