"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import WaitlistModal from "./WaitListModal";
import { track } from "@/lib/track";

/** Where a sign-up started: the page, and which button on it. */
export interface SignupSource {
  page: string;
  button: string;
}

interface WaitlistContextValue {
  /** `button` names the button that opened it, for the analytics. */
  openWaitlist: (button?: string) => void;
}

const WaitlistContext = createContext<WaitlistContextValue | undefined>(
  undefined
);

// Lives in the root layout rather than the homepage, so every "Sign up" /
// "Get started" trigger — including the announcement bar, which renders on
// every page (privacy, terms, support, not just "/") — opens the exact same
// modal instead of each page needing its own local copy of this state.
export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState<SignupSource>({ page: "/", button: "other" });

  const openWaitlist = (button = "other") => {
    const next = { page: window.location.pathname, button };
    setSource(next);
    setIsOpen(true);
    track("beta-open", { ...next });
  };

  return (
    <WaitlistContext.Provider value={{ openWaitlist }}>
      {children}
      <WaitlistModal isOpen={isOpen} source={source} onClose={() => setIsOpen(false)} />
    </WaitlistContext.Provider>
  );
}

export function useWaitlist() {
  const ctx = useContext(WaitlistContext);
  if (!ctx) {
    throw new Error("useWaitlist must be used within a WaitlistProvider");
  }
  return ctx;
}
