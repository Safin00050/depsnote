"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { clearIdentity, readIdentity, saveIdentity, type Identity } from "@/lib/identity";

type IdentityContextValue = {
  identity: Identity | null;
  connect: (identity: Identity) => void;
  signOut: () => void;
};

const IdentityContext = createContext<IdentityContextValue | null>(null);

export function IdentityState({ children }: { children: React.ReactNode }) {
  const [identity, setIdentity] = useState<Identity | null>(null);

  useEffect(() => {
    const saved = readIdentity();
    if (!saved) return;
    queueMicrotask(() => setIdentity(saved));
  }, []);

  const value = useMemo<IdentityContextValue>(
    () => ({
      identity,
      connect(next) {
        saveIdentity(next);
        setIdentity(next);
      },
      signOut() {
        clearIdentity();
        setIdentity(null);
      },
    }),
    [identity],
  );

  return <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>;
}

export function useIdentity() {
  const value = useContext(IdentityContext);
  if (!value) throw new Error("Identity state is missing.");
  return value;
}
