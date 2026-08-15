import { createContext, useContext, type ReactNode } from 'react';

interface NavigationContextValue {
  goHome: () => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ goHome, children }: { goHome: () => void; children: ReactNode }) {
  return (
    <NavigationContext.Provider value={{ goHome }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside NavigationProvider');
  return ctx;
}
