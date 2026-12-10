import { useCallback, useEffect, useRef, useState } from "react";

import { copyText } from "../copy-text";

const NOTICE_MS = 4000;

/** Copies a text and keeps a short confirmation that fades by itself. */
export function useCopySummary() {
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setNotice(null);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async (text: string) => {
    const result = await copyText(text);
    if (timer.current) clearTimeout(timer.current);
    setNotice(
      result === "copied"
        ? "Resumo copiado."
        : result === "shared"
          ? "Resumo compartilhado."
          : "Não foi possível copiar o resumo.",
    );
    timer.current = setTimeout(() => {
      timer.current = null;
      setNotice(null);
    }, NOTICE_MS);
  }, []);

  return { notice, copy, clear };
}
