import React, { createContext, useContext, useEffect, useState } from 'react';

interface ReducedMotionContextValue {
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
}

const ReducedMotionContext = createContext<ReducedMotionContextValue>({
  reducedMotion: false,
  toggleReducedMotion: () => {},
});

export const ReducedMotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [systemReduced, setSystemReduced] = useState(false);
  const [manualOverride, setManualOverride] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setSystemReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const reducedMotion = manualOverride !== null ? manualOverride : systemReduced;

  const toggleReducedMotion = () => {
    setManualOverride((prev) => (prev === null ? !systemReduced : !prev));
  };

  return (
    <ReducedMotionContext.Provider value={{ reducedMotion, toggleReducedMotion }}>
      {children}
    </ReducedMotionContext.Provider>
  );
};

export const useReducedMotionPref = () => useContext(ReducedMotionContext);
