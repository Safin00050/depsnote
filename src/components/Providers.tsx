"use client";

import { IdentityState } from "./IdentityState";
import { WalletState } from "./WalletState";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <IdentityState>
      <WalletState>{children}</WalletState>
    </IdentityState>
  );
}
