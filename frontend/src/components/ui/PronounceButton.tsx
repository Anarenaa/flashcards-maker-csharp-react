import { useEffect, useState, type MouseEvent } from "react";
import { Volume2 } from "lucide-react";
import { loadVoices } from "../../utils/loadVoices";
import { practiceApi } from "../../api/practiceApi";
import styles from "./PronounceButton.module.scss";

const audioCache = new Map<string, string>(); // word_lang -> object URL
const pendingRequests = new Map<string, Promise<string>>(); // word_lang -> in-flight promise, dedupes rapid double clicks

export interface PronounceButtonProps {
  word: string;
  lang?: string | null;
  size?: number;
}

export default function PronounceButton({
  word,
  lang,
  size = 18,
}: PronounceButtonProps) {
  const [browserVoiceSupported, setBrowserVoiceSupported] = useState<
    boolean | null
  >(null);
  const isSupported = lang ? browserVoiceSupported : false;
  const cacheKey = `${word}_${lang || "default"}`;

  useEffect(() => {
    if (!lang) return;
    let cancelled = false;

    loadVoices().then((voices) => {
      if (cancelled) return;
      const supported = voices.some((voice) =>
        voice.lang.toLowerCase().includes(lang.toLowerCase()),
      );
      setBrowserVoiceSupported(supported);
    });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  const speakViaBrowser = () => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = lang ?? "";
    window.speechSynthesis.cancel(); // stop any ongoing speech to handle rapid clicks
    window.speechSynthesis.speak(utterance);
  };

  const speakViaBackend = async () => {
    const cachedUrl = audioCache.get(cacheKey);

    if (cachedUrl) {
      new Audio(cachedUrl).play();
      return;
    }

    // Dedupe: if a request for this word/lang is already in flight
    // (e.g. rapid double click), reuse it instead of firing a second one.
    let requestPromise = pendingRequests.get(cacheKey);
    if (!requestPromise) {
      requestPromise = practiceApi
        .synthesizeSpeech(word, lang ?? "")
        .then((blob) => {
          const audioUrl = URL.createObjectURL(blob);
          audioCache.set(cacheKey, audioUrl);
          return audioUrl;
        })
        .finally(() => pendingRequests.delete(cacheKey));

      pendingRequests.set(cacheKey, requestPromise);
    }

    const audioUrl = await requestPromise;
    new Audio(audioUrl).play();
  };

  const handleSpeak = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    try {
      if (isSupported) {
        speakViaBrowser();
      } else {
        await speakViaBackend();
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? (error as Error & { globalMessage?: string }).globalMessage ||
            error.message
          : String(error);
      console.error("TTS Error:", message);
    }
  };

  return (
    <button
      type="button"
      className={styles.speakBtn}
      onClick={handleSpeak}
      aria-label="Прослухати вимову"
      title={
        isSupported === false
          ? "Цей браузер не має вбудованої озвучки для цієї мови, тому ми використовуємо хмарний сервіс. Для необмеженого й безкоштовного озвучення рекомендуємо відкрити додаток у Microsoft Edge"
          : undefined
      }
    >
      <Volume2 size={size} aria-hidden="true" />
    </button>
  );
}
