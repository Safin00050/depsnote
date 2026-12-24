export type WalletId = "metamask" | "rabby" | "coinbase" | "bitget" | "trust";

export type WalletOption = {
  id: WalletId;
  name: string;
  icon: string;
  download: string;
  rdns: string[];
};

export const WALLETS: WalletOption[] = [
  {
    id: "metamask",
    name: "MetaMask",
    icon: "/brand/metamask.svg",
    download: "https://metamask.io/download",
    rdns: ["io.metamask", "io.metamask.flask"],
  },
  {
    id: "rabby",
    name: "Rabby",
    icon: "/brand/rabby.svg",
    download: "https://rabby.io",
    rdns: ["io.rabby"],
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    icon: "/brand/coinbase.png",
    download: "https://www.coinbase.com/wallet/downloads",
    rdns: ["com.coinbase.wallet"],
  },
  {
    id: "bitget",
    name: "Bitget Wallet",
    icon: "/brand/bitget.svg",
    download: "https://web3.bitget.com/wallet-download",
    rdns: ["com.bitget.web3", "com.bitkeep.wallet"],
  },
  {
    id: "trust",
    name: "Trust Wallet",
    icon: "/brand/trust.svg",
    download: "https://trustwallet.com/download",
    rdns: ["com.trustwallet.app"],
  },
];

export type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
  isMetaMask?: boolean;
  isRabby?: boolean;
  isCoinbaseWallet?: boolean;
  isBitKeep?: boolean;
  isBitget?: boolean;
  isTrust?: boolean;
  isTrustWallet?: boolean;
  providers?: EthereumProvider[];
};

export type AnnouncedWallet = {
  info: { uuid: string; name: string; icon: string; rdns: string };
  provider: EthereumProvider;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
    bitkeep?: { ethereum?: EthereumProvider };
    trustwallet?: EthereumProvider;
  }
}

export function isMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export function dappUrl(): string {
  return window.location.href;
}

export function mobileDeepLink(id: WalletId, pageUrl: string): string | null {
  const encoded = encodeURIComponent(pageUrl);
  const hostPath = pageUrl.replace(/^https?:\/\//, "");
  if (id === "metamask") return `https://link.metamask.io/dapp/${hostPath}`;
  if (id === "trust") return `https://link.trustwallet.com/open_url?coin_id=60&url=${encoded}`;
  if (id === "coinbase") return `https://go.cb-w.com/dapp?cb_url=${encoded}`;
  if (id === "bitget") return `https://bkcode.vip?action=dapp&url=${encoded}`;
  return null;
}

function flagMatch(id: WalletId, provider: EthereumProvider): boolean {
  if (id === "rabby") return Boolean(provider.isRabby);
  if (id === "coinbase") return Boolean(provider.isCoinbaseWallet);
  if (id === "bitget") return Boolean(provider.isBitKeep || provider.isBitget);
  if (id === "trust") return Boolean(provider.isTrust || provider.isTrustWallet);
  if (id === "metamask") {
    return Boolean(provider.isMetaMask && !provider.isRabby && !provider.isCoinbaseWallet && !provider.isBitKeep && !provider.isBitget && !provider.isTrust);
  }
  return false;
}

export function providerFor(id: WalletId, announced: AnnouncedWallet[]): EthereumProvider | null {
  const option = WALLETS.find((wallet) => wallet.id === id);
  const fromAnnounce = announced.find((item) => option?.rdns.includes(item.info.rdns) || item.info.name.toLowerCase().includes(option?.name.toLowerCase() ?? ""));
  if (fromAnnounce) return fromAnnounce.provider;

  const injected = window.ethereum;
  const list = injected?.providers?.length ? injected.providers : injected ? [injected] : [];
  const flagged = list.find((provider) => flagMatch(id, provider));
  if (flagged) return flagged;
  if (id === "bitget" && window.bitkeep?.ethereum) return window.bitkeep.ethereum;
  if (id === "trust" && window.trustwallet) return window.trustwallet;
  if (id === "metamask" && injected && flagMatch("metamask", injected)) return injected;
  return null;
}

export async function requestAccounts(provider: EthereumProvider): Promise<string> {
  const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
  const address = accounts?.[0];
  if (!address) throw new Error("The wallet did not return an account.");
  return address;
}
