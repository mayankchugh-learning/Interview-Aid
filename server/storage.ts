import { db } from "./db";
import { questions, tips, userAnswers, type Question, type InsertQuestion, type Tip, type InsertTip, type UserAnswer, type InsertUserAnswer } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Questions
  getQuestions(): Promise<Question[]>;
  getQuestion(id: number): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  toggleFavoriteQuestion(id: number, isFavorite: boolean): Promise<Question>;

  // Tips
  getTips(): Promise<Tip[]>;
  createTip(tip: InsertTip): Promise<Tip>;

  // Practice
  submitUserAnswer(answer: InsertUserAnswer): Promise<UserAnswer>;
}

export class DatabaseStorage implements IStorage {
  // Questions
  async getQuestions(): Promise<Question[]> {
    return await db.select().from(questions);
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async toggleFavoriteQuestion(id: number, isFavorite: boolean): Promise<Question> {
    const [updated] = await db.update(questions)
      .set({ isFavorite })
      .where(eq(questions.id, id))
      .returning();
    return updated;
  }

  // Tips
  async getTips(): Promise<Tip[]> {
    return await db.select().from(tips);
  }

  async createTip(tip: InsertTip): Promise<Tip> {
    const [newTip] = await db.insert(tips).values(tip).returning();
    return newTip;
  }

  // Practice
  async submitUserAnswer(answer: InsertUserAnswer): Promise<UserAnswer> {
    const [newAnswer] = await db.insert(userAnswers).values(answer).returning();
    return newAnswer;
  }
}

export const storage = new DatabaseStorage();
