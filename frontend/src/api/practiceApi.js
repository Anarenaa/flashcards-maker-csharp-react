import api from "./client";

export const practiceApi = {
  startSession: (setId, flashcards, { mode, isReversed }) =>
    api
      .post(`/sets/${setId}/sessions`, flashcards, {
        params: { mode, isReversed },
      })
      .then((res) => res.data),

  saveResults: (results) => api.post("/practice/results", results),

  getBatchProgress: (flashcardIds) =>
    api.post("/practice/progress-batch", flashcardIds).then((res) => res.data),

  resetBatchProgress: (flashcardIds) =>
    api.post("/practice/reset-batch-progress", flashcardIds),

  getLimits: () => api.get("/practice/get-limits").then((res) => res.data),

  synthesizeSpeech: (text, language) =>
    api
      .post("/tts", { text, language }, { responseType: "blob" })
      .then((res) => res.data),
};
