import api from "./client";
import type {
  EntityId,
  Flashcard,
  PracticeLimits,
  PracticeProgressResponse,
  PracticeResultItem,
  PracticeSessionResponse,
} from "../types/models";

interface StartSessionParams {
  mode: number;
  isReversed: boolean;
}

export const practiceApi = {
  startSession: (
    setId: EntityId,
    flashcards: Flashcard[],
    { mode, isReversed }: StartSessionParams,
  ): Promise<PracticeSessionResponse> =>
    api
      .post<PracticeSessionResponse>(`/sets/${setId}/sessions`, flashcards, {
        params: { mode, isReversed },
      })
      .then((res) => res.data),

  saveResults: (results: PracticeResultItem[]) =>
    api.post("/practice/results", results),

  getBatchProgress: (
    flashcardIds: number[],
  ): Promise<PracticeProgressResponse> =>
    api
      .post<PracticeProgressResponse>("/practice/progress-batch", flashcardIds)
      .then((res) => res.data),

  resetBatchProgress: (flashcardIds: number[]) =>
    api.post("/practice/reset-batch-progress", flashcardIds),

  getLimits: (): Promise<PracticeLimits> =>
    api.get<PracticeLimits>("/practice/get-limits").then((res) => res.data),

  synthesizeSpeech: (text: string, language: string): Promise<Blob> =>
    api
      .post<Blob>("/tts", { text, language }, { responseType: "blob" })
      .then((res) => res.data),
};
