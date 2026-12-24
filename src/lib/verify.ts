import { keccak256, recoverAddress, solidityPacked, solidityPackedKeccak256 } from "ethers";
import { advisoryIdsFrom, licensesFrom } from "./json";
import { PADO_ADDRESS } from "./mode";
import { disclosedFromData } from "./resolves";
import { hostOf } from "./systems";
import type { PrimusAttestation, ReceiptMode, VerifyCheck, VerifyResult } from "./types";

function encodeRequest(request: PrimusAttestation["request"]): string {
  return solidityPackedKeccak256(
    ["string", "string", "string", "string"],
    [request.url ?? "", request.header ?? "", request.method ?? "", request.body ?? ""],
  );
}

function encodeResponse(resolves: PrimusAttestation["reponseResolve"]): string {
  // Primus packs every resolve field first, then hashes once. Hashing after
  // each field recovers a different signer and rejects a real proof.
  let packed = "0x";
  for (const item of resolves ?? []) {
    packed = solidityPacked(
      ["bytes", "string", "string", "string"],
      [packed, item.keyName ?? "", item.parseType ?? "", item.parsePath ?? ""],
    );
  }
  return keccak256(packed);
}

export function attestationDigest(attestation: PrimusAttestation): string {
  const packed = [
    attestation.recipient,
    encodeRequest(attestation.request),
    encodeResponse(attestation.reponseResolve),
    attestation.data ?? "",
    attestation.attConditions ?? "",
    BigInt(attestation.timestamp ?? 0),
    attestation.additionParams ?? "",
  ];
  return solidityPackedKeccak256(
    ["address", "bytes32", "bytes32", "string", "string", "uint64", "string"],
    packed,
  );
}

export function recoverSigner(attestation: PrimusAttestation): string | null {
  const signature = attestation.signatures?.[0];
  if (!signature) return null;
  try {
    return recoverAddress(attestationDigest(attestation), signature);
  } catch {
    return null;
  }
}

export function isDemoAttestation(attestation: PrimusAttestation): boolean {
  const params = attestation.additionParams ?? "";
  return params.includes('"demo":true') || (attestation.attestors?.[0]?.url ?? "").includes("depsnote.local/demo");
}

function fieldText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

export function asAttestation(value: unknown): PrimusAttestation | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const source = (raw.attestation && typeof raw.attestation === "object"
    ? raw.attestation
    : raw) as Record<string, unknown>;
  if (!source.request || typeof source.request !== "object") return null;
  if (!Array.isArray(source.signatures) || !Array.isArray(source.reponseResolve)) return null;
  const request = source.request as Record<string, unknown>;
  return {
    recipient: String(source.recipient ?? ""),
    request: {
      url: fieldText(request.url),
      header: fieldText(request.header),
      method: fieldText(request.method),
      body: fieldText(request.body),
    },
    reponseResolve: (source.reponseResolve as PrimusAttestation["reponseResolve"]).map((item) => ({
      keyName: String(item.keyName ?? ""),
      parseType: String(item.parseType ?? ""),
      parsePath: String(item.parsePath ?? ""),
    })),
    data: fieldText(source.data),
    attConditions: fieldText(source.attConditions),
    timestamp: Number(source.timestamp ?? 0),
    additionParams: fieldText(source.additionParams),
    attestors: Array.isArray(source.attestors)
      ? (source.attestors as PrimusAttestation["attestors"]).map((item) => ({
          attestorAddr: String(item.attestorAddr ?? ""),
          url: String(item.url ?? ""),
        }))
      : [],
    signatures: (source.signatures as unknown[]).map((item) => String(item)),
  };
}

export function verifyProof(input: unknown, expected?: {
  name?: string;
  version?: string;
  advisoryCount?: number;
}): VerifyResult {
  const attestation = asAttestation(input);
  const checks: VerifyCheck[] = [];
  if (!attestation) {
    return {
      ok: false,
      mode: "unknown",
      checks: [{ id: "shape", label: "Proof shape", ok: false, detail: "That JSON is not a Primus attestation." }],
      disclosed: null,
      requestUrl: null,
      timestamp: null,
      recoveredSigner: null,
    };
  }

  const demo = isDemoAttestation(attestation);
  const mode: ReceiptMode = demo ? "demo" : "live";
  const host = hostOf(attestation.request.url);
  const disclosed = disclosedForExpected(attestation.data, expected);
  const recovered = demo ? null : recoverSigner(attestation);
  const signatureOk = Boolean(recovered && recovered.toLowerCase() === PADO_ADDRESS.toLowerCase());

  checks.push({
    id: "host",
    label: "Request host",
    ok: host === "api.deps.dev",
    detail: host ? `Host is ${host}.` : "The request URL is missing or invalid.",
  });

  checks.push({
    id: "fields",
    label: "Disclosed fields",
    ok: Boolean(disclosed.name && disclosed.version),
    detail: disclosed.name && disclosed.version
      ? `${disclosed.name}@${disclosed.version}`
      : "Name or version is missing from the proof data.",
  });

  if (expected?.name) {
    checks.push({
      id: "name",
      label: "Package name",
      ok: disclosed.name === expected.name,
      detail: disclosed.name === expected.name ? "Name matches the receipt." : "Name does not match the receipt.",
    });
  }
  if (expected?.version) {
    checks.push({
      id: "version",
      label: "Package version",
      ok: disclosed.version === expected.version,
      detail: disclosed.version === expected.version ? "Version matches the receipt." : "Version does not match the receipt.",
    });
  }
  if (typeof expected?.advisoryCount === "number") {
    checks.push({
      id: "count",
      label: "Advisory count",
      ok: disclosed.advisoryCount === expected.advisoryCount,
      detail: `Proof lists ${disclosed.advisoryCount}, receipt lists ${expected.advisoryCount}.`,
    });
  }

  const licenses = licensesFrom(disclosed.licenses);
  const keys = advisoryIdsFrom(disclosed.advisoryKeys);
  checks.push({
    id: "parse",
    label: "Field parse",
    ok: disclosed.advisoryCount === keys.length,
    detail: `${keys.length} advisory key${keys.length === 1 ? "" : "s"}, licenses ${licenses.join(", ") || "none listed"}.`,
  });

  if (demo) {
    checks.push({
      id: "signature",
      label: "Attestor signature",
      ok: false,
      detail: "This is a demo receipt. It was not signed by Primus.",
    });
  } else {
    checks.push({
      id: "signature",
      label: "Attestor signature",
      ok: signatureOk,
      detail: signatureOk
        ? `Recovered signer ${recovered}.`
        : recovered
          ? `Signer ${recovered} is not the Primus attestor.`
          : "Could not recover a signer from the proof.",
    });
  }

  const required = checks.filter((check) => check.id !== "signature" || !demo);
  const businessOk = required.filter((check) => check.id !== "signature").every((check) => check.ok);
  const ok = demo ? businessOk : checks.every((check) => check.ok);

  return {
    ok,
    mode,
    checks,
    disclosed,
    requestUrl: attestation.request.url,
    timestamp: attestation.timestamp,
    recoveredSigner: recovered,
  };
}

function disclosedForExpected(
  data: string,
  expected?: { name?: string; version?: string },
) {
  const plain = disclosedFromData(data);
  if (!expected?.name && !expected?.version) return plain;
  if (
    (!expected.name || plain.name === expected.name) &&
    (!expected.version || plain.version === expected.version)
  ) {
    return plain;
  }
  for (let index = 0; index < 8; index += 1) {
    const next = disclosedFromData(data, `p${index}.`);
    if (!next.name && !next.version) continue;
    if (
      (!expected.name || next.name === expected.name) &&
      (!expected.version || next.version === expected.version)
    ) {
      return next;
    }
  }
  return plain;
}

export function parseProofJson(text: string): unknown {
  return JSON.parse(text) as unknown;
}
