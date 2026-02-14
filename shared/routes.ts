import { z } from 'zod';
import { questions, tips, userAnswers, insertQuestionSchema, insertTipSchema, insertUserAnswerSchema } from './schema';

export const api = {
  questions: {
    list: {
      method: 'GET' as const,
      path: '/api/questions' as const,
      responses: {
        200: z.array(z.custom<typeof questions.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/questions/:id' as const,
      responses: {
        200: z.custom<typeof questions.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    toggleFavorite: {
      method: 'PATCH' as const,
      path: '/api/questions/:id/favorite' as const,
      input: z.object({ isFavorite: z.boolean() }),
      responses: {
        200: z.custom<typeof questions.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
  },
  tips: {
    list: {
      method: 'GET' as const,
      path: '/api/tips' as const,
      responses: {
        200: z.array(z.custom<typeof tips.$inferSelect>()),
      },
    },
  },
  practice: {
    submit: {
      method: 'POST' as const,
      path: '/api/practice' as const,
      input: insertUserAnswerSchema,
      responses: {
        201: z.custom<typeof userAnswers.$inferSelect>(),
      },
    },
  },
  ai: {
    generate: {
      method: 'POST' as const,
      path: '/api/ai/generate' as const,
      input: z.object({ prompt: z.string() }),
      responses: {
        200: z.object({ content: z.string() }),
        500: z.object({ message: z.string() }),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
