import { VERSION_RESOLVES, batchResolves } from "./resolves";
import { primusConfigured } from "./mode";
import { asAttestation } from "./verify";
import type { PrimusAttestation, VersionRecord } from "./types";

type PrimusClient = {
  init: (appId: string, appSecret?: string, mode?: unknown) => Promise<unknown>;
  generateRequestParams: (
    request: unknown,
    responseResolves: unknown,
  ) => { setAttMode: (mode: { algorithmType: string }) => void };
  startAttestation: (request: unknown, options?: { timeout?: number }) => Promise<unknown>;
  verifyAttestation: (attestation: PrimusAttestation) => boolean;
  close?: () => Promise<void>;
};

let clientPromise: Promise<PrimusClient> | null = null;

async function getClient(): Promise<PrimusClient> {
  if (!clientPromise) {
    clientPromise = (async () => {
      const sdk = await import("@primuslabs/zktls-core-sdk");
      const client = new sdk.PrimusCoreTLS() as unknown as PrimusClient;
      const appId = process.env.PRIMUS_APP_ID?.trim() ?? "";
      const appSecret = process.env.PRIMUS_APP_SECRET?.trim() ?? "";
      await client.init(appId, appSecret, { backend: "wasm", logLevel: "error" });
      return client;
    })().catch((error) => {
      clientPromise = null;
      throw error;
    });
  }
  return clientPromise;
}

function requestFor(record: VersionRecord) {
  return {
    url: record.requestUrl,
    method: "GET",
    header: { Accept: "application/json" },
    body: "",
  };
}

function liveAttestation(value: unknown): PrimusAttestation {
  const attestation = asAttestation(value);
  if (!attestation) {
    throw new Error("Primus returned a proof Depsnote could not read.");
  }
  return attestation;
}

export function primusErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = String((error as { code: unknown }).code ?? "");
    if (code === "-1002001") return "Primus rejected the app ID.";
    if (code === "-1002002") return "Primus rejected the app secret.";
    if (code === "-1002003" || code === "-1002005") return "The Primus proof allowance is used up.";
    if (code === "-1002004") return "The Primus subscription has expired.";
    if (code === "00002" || code === "50009") return "The Primus attestation timed out. Try again.";
    if (code === "30006") return "Primus could not find the package fields in the deps.dev response.";
  }
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Primus attestation failed.";
}

async function runAttestation(
  request: unknown,
  resolves: unknown,
  timeout: number,
): Promise<PrimusAttestation> {
  const client = await getClient();
  const attRequest = client.generateRequestParams(request, resolves);
  attRequest.setAttMode({ algorithmType: "proxytls" });
  try {
    const raw = await client.startAttestation(attRequest, { timeout });
    const attestation = liveAttestation(raw);
    const verified = client.verifyAttestation(attestation);
    if (!verified) {
      throw new Error("Primus returned a proof that failed the attestor signature check.");
    }
    return attestation;
  } catch (error) {
    throw new Error(primusErrorMessage(error));
  }
}

export async function attestRecord(record: VersionRecord): Promise<PrimusAttestation> {
  if (!primusConfigured()) {
    throw new Error("Primus keys are not set.");
  }
  return runAttestation(requestFor(record), VERSION_RESOLVES, 120000);
}

export async function attestRecords(records: VersionRecord[]): Promise<PrimusAttestation> {
  if (!primusConfigured()) {
    throw new Error("Primus keys are not set.");
  }
  if (records.length === 1) return attestRecord(records[0]);
  return runAttestation(
    records.map(requestFor),
    records.map((_, index) => batchResolves(index)),
    180000,
  );
}

export async function verifyWithSdk(attestation: PrimusAttestation): Promise<boolean | null> {
  try {
    const sdk = await import("@primuslabs/zktls-core-sdk");
    const client = new sdk.PrimusCoreTLS() as unknown as PrimusClient;
    return client.verifyAttestation(attestation);
  } catch {
    return null;
  }
}
