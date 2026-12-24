export function primusConfigured(): boolean {
  const appId = process.env.PRIMUS_APP_ID?.trim() ?? "";
  const appSecret = process.env.PRIMUS_APP_SECRET?.trim() ?? "";
  return appId.length > 0 && appSecret.length > 0;
}

export function registryAddress(): string {
  return process.env.NEXT_PUBLIC_DEPSNOTE_REGISTRY?.trim() ?? "";
}

export const PRIMUS_VERIFIER = "0xCE7cefB3B5A7eB44B59F60327A53c9Ce53B0afdE";
export const BASE_SEPOLIA_CHAIN_ID = 84532;
export const PADO_ADDRESS = "0x5Ed3176045F68617B0958a61ac1868875C98C14d";
