import { useCallback, useEffect, useRef, useState } from "react";

const ERROR_COPY = {
  "not-allowed": "Microphone access is blocked. Allow the microphone in your browser, or type instead.",
  "service-not-allowed": "Microphone access is blocked. Allow the microphone in your browser, or type instead.",
  "audio-capture": "No microphone was found on this device.",
  "no-speech": "I didn't catch that. Please say it again.",
  network: "The connection dropped while listening. Try again.",
};

export function useSpeaker({ rate = 0.9 } = {}) {
  const [speaking, setSpeaking] = useState(false);

  const speak = useCallback(
    (text, lang = "en-US") => {
      if (!text || typeof window === "undefined" || !window.speechSynthesis) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      const voices = synth.getVoices() || [];
      const match = voices.find((voice) => voice.lang?.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (match) utterance.voice = match;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      synth.speak(utterance);
    },
    [rate],
  );

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  return { speak, stop, speaking };
}

export function useListener({ lang = "en-US", onFinal, onInterim } = {}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const handlers = useRef({ onFinal, onInterim });

  useEffect(() => {
    handlers.current = { onFinal, onInterim };
  });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return undefined;

    setSupported(true);
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          const trimmed = text.trim();
          if (trimmed) handlers.current.onFinal?.(trimmed);
        } else {
          interim += text;
        }
      }
      if (interim.trim()) handlers.current.onInterim?.(interim.trim());
    };
    recognition.onerror = (event) => {
      setListening(false);
      setError(ERROR_COPY[event.error] || "Voice input stopped. You can type instead.");
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.abort();
      } catch {
        /* already stopped */
      }
      recognitionRef.current = null;
    };
  }, [lang]);

  const start = useCallback(() => {
    setError("");
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch {
      setListening(true);
    }
  }, []);

  const stop = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch {
      /* already stopped */
    }
    setListening(false);
  }, []);

  return { supported, listening, error, start, stop };
}