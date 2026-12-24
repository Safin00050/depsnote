import { identityLabel, readIdentity } from "./identity";

const WALLET_KEY = "depsnote-wallet";

export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function walletAddress(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const parsed = JSON.parse(localStorage.getItem(WALLET_KEY) || "null") as { address?: string } | null;
    const address = parsed?.address?.trim();
    return address || undefined;
  } catch {
    return undefined;
  }
}

export function currentWho(): string | undefined {
  const identity = readIdentity();
  if (identity) return identityLabel(identity).slice(0, 80);
  const address = walletAddress();
  return address ? shortAddress(address) : undefined;
}
