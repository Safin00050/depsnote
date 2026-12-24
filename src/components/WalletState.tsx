"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AnnouncedWallet, EthereumProvider, WalletId } from "@/lib/wallets";
import { providerFor, requestAccounts } from "@/lib/wallets";

type WalletContextValue = {
  address: string | null;
  walletId: WalletId | null;
  announced: AnnouncedWallet[];
  connect: (id: WalletId) => Promise<string>;
  disconnect: () => void;
};

const WalletContext = createContext<WalletContextValue | null>(null);
const STORE = "depsnote-wallet";

export function WalletState({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<WalletId | null>(null);
  const [announced, setAnnounced] = useState<AnnouncedWallet[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORE);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as { address?: string; walletId?: WalletId };
        if (parsed.address && parsed.walletId) {
          const address = parsed.address;
          const walletId = parsed.walletId;
          queueMicrotask(() => {
            setAddress(address);
            setWalletId(walletId);
          });
        }
      } catch {
        localStorage.removeItem(STORE);
      }
    }

    function onAnnounce(event: Event) {
      const detail = (event as CustomEvent<AnnouncedWallet>).detail;
      if (!detail?.info?.rdns) return;
      setAnnounced((current) => (current.some((item) => item.info.uuid === detail.info.uuid) ? current : [...current, detail]));
    }

    window.addEventListener("eip6963:announceProvider", onAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return () => window.removeEventListener("eip6963:announceProvider", onAnnounce);
  }, []);

  const value = useMemo<WalletContextValue>(
    () => ({
      address,
      walletId,
      announced,
      async connect(id) {
        const provider: EthereumProvider | null = providerFor(id, announced);
        if (!provider) throw new Error("missing");
        const next = await requestAccounts(provider);
        setAddress(next);
        setWalletId(id);
        localStorage.setItem(STORE, JSON.stringify({ address: next, walletId: id }));
        provider.on?.("accountsChanged", (accounts) => {
          const list = accounts as string[];
          if (!list?.[0]) {
            setAddress(null);
            setWalletId(null);
            localStorage.removeItem(STORE);
          } else {
            setAddress(list[0]);
            localStorage.setItem(STORE, JSON.stringify({ address: list[0], walletId: id }));
          }
        });
        return next;
      },
      disconnect() {
        setAddress(null);
        setWalletId(null);
        localStorage.removeItem(STORE);
      },
    }),
    [address, announced, walletId],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const value = useContext(WalletContext);
  if (!value) throw new Error("Wallet state is missing.");
  return value;
}
