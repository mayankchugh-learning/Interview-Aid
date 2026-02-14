import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertUserAnswer } from "@shared/schema";
import { z } from "zod";

// --- Hooks for Questions ---

export function useQuestions() {
  return useQuery({
    queryKey: [api.questions.list.path],
    queryFn: async () => {
      const res = await fetch(api.questions.list.path);
      if (!res.ok) throw new Error("Failed to fetch questions");
      const data = await res.json();
      return api.questions.list.responses[200].parse(data);
    },
  });
}

export function useQuestion(id: number) {
  return useQuery({
    queryKey: [api.questions.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.questions.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch question");
      const data = await res.json();
      return api.questions.get.responses[200].parse(data);
    },
    enabled: !!id,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isFavorite }: { id: number; isFavorite: boolean }) => {
      const url = buildUrl(api.questions.toggleFavorite.path, { id });
      const res = await fetch(url, {
        method: api.questions.toggleFavorite.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite }),
      });
      if (!res.ok) throw new Error("Failed to toggle favorite");
      const data = await res.json();
      return api.questions.toggleFavorite.responses[200].parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.questions.list.path] });
    },
  });
}

// --- Hooks for Tips ---

export function useTips() {
  return useQuery({
    queryKey: [api.tips.list.path],
    queryFn: async () => {
      const res = await fetch(api.tips.list.path);
      if (!res.ok) throw new Error("Failed to fetch tips");
      const data = await res.json();
      return api.tips.list.responses[200].parse(data);
    },
  });
}

// --- Hooks for Practice ---

export function useSubmitAnswer() {
  return useMutation({
    mutationFn: async (data: InsertUserAnswer) => {
      const res = await fetch(api.practice.submit.path, {
        method: api.practice.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit answer");
      const json = await res.json();
      return api.practice.submit.responses[201].parse(json);
    },
  });
}

// --- AI Hook ---

export function useAIHelper() {
  return useMutation({
    mutationFn: async (prompt: string) => {
      const res = await fetch(api.ai.generate.path, {
        method: api.ai.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) throw new Error("AI generation failed");
      const data = await res.json();
      return api.ai.generate.responses[200].parse(data);
    },
  });
}
