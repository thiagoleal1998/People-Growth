"use client";

import { useEffect, useState } from "react";

// Atrasa a propagação de um valor que muda a cada tecla digitada — usado
// pra não re-renderizar o <PdfPreview> (re-gera o PDF inteiro via
// @react-pdf/renderer) a cada caractere, só depois de uma pausa na
// digitação.
export function useDebouncedValue<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
