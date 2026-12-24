export type IdentityPlatform = "discord" | "gmail" | "x";

export type Identity = {
  platform: IdentityPlatform;
  value: string;
};

export const IDENTITY_KEY = "depsnote-identity";

export const PLATFORMS: {
  id: IdentityPlatform;
  label: string;
  icon: string;
  field: string;
  placeholder: string;
}[] = [
  {
    id: "discord",
    label: "Discord",
    icon: "/brand/discord.svg",
    field: "Discord username or user ID",
    placeholder: "primus.notes",
  },
  {
    id: "gmail",
    label: "Gmail (Google)",
    icon: "/brand/google.svg",
    field: "Gmail address",
    placeholder: "you@gmail.com",
  },
  {
    id: "x",
    label: "X (Twitter)",
    icon: "/brand/x.svg",
    field: "X handle",
    placeholder: "@primuslabs",
  },
];

const DISCORD_NAME = /^[a-z0-9_.]{2,32}$/;
const DISCORD_ID = /^\d{17,19}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const X_HANDLE = /^@?[A-Za-z0-9_]{1,15}$/;

export function validateIdentity(platform: IdentityPlatform, raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const value = raw.trim();
  if (platform === "discord") {
    if (DISCORD_NAME.test(value) || DISCORD_ID.test(value)) return { ok: true, value };
    return { ok: false, error: "Use a Discord username of 2 to 32 lowercase letters, numbers, _ or ., or a 17 to 19 digit user ID." };
  }
  if (platform === "gmail") {
    if (EMAIL.test(value) && value.length <= 80) return { ok: true, value };
    return { ok: false, error: "Enter a valid Gmail address." };
  }
  if (!X_HANDLE.test(value)) {
    return { ok: false, error: "Use an X handle of 1 to 15 letters, numbers, or _, with or without @." };
  }
  const handle = value.startsWith("@") ? value : `@${value}`;
  return { ok: true, value: handle };
}

export function identityLabel(identity: Identity): string {
  if (identity.platform === "discord") return `Discord · ${identity.value}`;
  if (identity.platform === "gmail") return `Gmail · ${identity.value}`;
  return `X · ${identity.value}`;
}

export function platformIcon(platform: IdentityPlatform): string {
  return PLATFORMS.find((item) => item.id === platform)?.icon ?? "/brand/discord.svg";
}

function parseIdentity(raw: string | null): Identity | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { platform?: string; value?: string };
    if (parsed.platform !== "discord" && parsed.platform !== "gmail" && parsed.platform !== "x") return null;
    if (typeof parsed.value !== "string") return null;
    const checked = validateIdentity(parsed.platform, parsed.value);
    if (!checked.ok) return null;
    return { platform: parsed.platform, value: checked.value };
  } catch {
    return null;
  }
}

function readCookie(): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";").map((part) => part.trim());
  const hit = parts.find((part) => part.startsWith(`${IDENTITY_KEY}=`));
  if (!hit) return null;
  return decodeURIComponent(hit.slice(IDENTITY_KEY.length + 1));
}

export function readIdentity(): Identity | null {
  if (typeof window === "undefined") return null;
  const fromStore = parseIdentity(localStorage.getItem(IDENTITY_KEY));
  if (fromStore) return fromStore;
  return parseIdentity(readCookie());
}

export function saveIdentity(identity: Identity) {
  const raw = JSON.stringify(identity);
  localStorage.setItem(IDENTITY_KEY, raw);
  document.cookie = `${IDENTITY_KEY}=${encodeURIComponent(raw)}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function clearIdentity() {
  localStorage.removeItem(IDENTITY_KEY);
  document.cookie = `${IDENTITY_KEY}=; Path=/; Max-Age=0; SameSite=Lax`;
}
