'use client';

import React, { createContext, useContext, useState } from 'react';

interface BooleanProviderProps extends React.PropsWithChildren {
  initialBoolean: boolean;
}

interface BooleanContextType {
  booleanValue: boolean;
  setBooleanValue: React.Dispatch<React.SetStateAction<boolean>>;
}

const BooleanContext = createContext<BooleanContextType | undefined>(undefined);

export function BooleanProvider({ children, initialBoolean }: BooleanProviderProps) {
  const [booleanValue, setBooleanValue] = useState(initialBoolean);

  return <BooleanContext.Provider value={{ booleanValue, setBooleanValue }}>{children}</BooleanContext.Provider>;
}

export function useBooleanToggle() {
  const context = useContext(BooleanContext);
  if (!context) {
    throw new Error('useBoolean must be used within a BooleanProvider');
  }
  return context;
}
