import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === QUESTIONS ===
export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(), // "Soft Skills", "Data Migration", "Architecture", "General"
  question: text("question").notNull(),
  strategy: text("strategy"), // The "Strategy" tip
  sampleAnswer: text("sample_answer").notNull(),
  isFavorite: boolean("is_favorite").default(false),
});

export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true });
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

// === TIPS ===
export const tips = pgTable("tips", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // "Video Recording", "General"
});

export const insertTipSchema = createInsertSchema(tips).omit({ id: true });
export type Tip = typeof tips.$inferSelect;
export type InsertTip = z.infer<typeof insertTipSchema>;

// === USER ANSWERS (For Practice) ===
export const userAnswers = pgTable("user_answers", {
  id: serial("id").primaryKey(),
  questionId: serial("question_id").references(() => questions.id),
  answer: text("answer"), // The user's practiced answer (text or transcript)
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserAnswerSchema = createInsertSchema(userAnswers).omit({ id: true, createdAt: true });
export type UserAnswer = typeof userAnswers.$inferSelect;
export type InsertUserAnswer = z.infer<typeof insertUserAnswerSchema>;
