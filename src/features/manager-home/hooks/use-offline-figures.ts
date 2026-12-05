import { useEffect, useState } from "react";

import {
  lastFigures,
  type StoredFigures,
} from "@/services/storage/last-figures";

export function useOfflineFigures() {
  const [figures, setFigures] = useState<StoredFigures | null>();

  useEffect(() => {
    let active = true;
    void lastFigures.read().then((value) => {
      if (active) setFigures(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return figures;
}
