/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface GlobalSearchContextType {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const GlobalSearchContext = createContext<GlobalSearchContextType | undefined>(
  undefined,
);

export const GlobalSearchProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  return (
    <GlobalSearchContext.Provider value={{ isOpen, open, close }}>
      {children}
    </GlobalSearchContext.Provider>
  );
};

export const useGlobalSearchContext = () => {
  const context = useContext(GlobalSearchContext);
  if (!context) {
    throw new Error(
      "useGlobalSearchContext must be used inside GlobalSearchProvider",
    );
  }
  return context;
};
