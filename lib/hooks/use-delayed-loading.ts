"use client";

import { useEffect, useState } from "react";

export function useDelayedLoading(loading: boolean, delay = 300) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!loading) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, [loading, delay]);

  return loading && visible;
}
