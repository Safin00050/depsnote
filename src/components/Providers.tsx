"use client";

import { IdentityState } from "./IdentityState";
import { PrimusMode } from "./PrimusMode";
import { WalletState } from "./WalletState";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrimusMode>
      <IdentityState>
        <WalletState>{children}</WalletState>
      </IdentityState>
    </PrimusMode>
  );
}
