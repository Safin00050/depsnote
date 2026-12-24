import { VERSION_RESOLVES } from "./resolves";
import { versionUrl } from "./systems";
import type { Advisory, PrimusAttestation, Receipt } from "./types";

const lodashAdvisories: Advisory[] = [
  {
    id: "GHSA-29mw-wpgm-hmr9",
    title: "Regular Expression Denial of Service (ReDoS) in lodash",
    url: "https://osv.dev/vulnerability/GHSA-29mw-wpgm-hmr9",
    aliases: ["CVE-2020-28500"],
    cvss3Score: 5.3,
    severity: "medium",
  },
  {
    id: "GHSA-35jh-r3h4-6jhm",
    title: "Command Injection in lodash",
    url: "https://osv.dev/vulnerability/GHSA-35jh-r3h4-6jhm",
    aliases: ["CVE-2021-23337"],
    cvss3Score: 7.2,
    severity: "high",
  },
  {
    id: "GHSA-r5fr-rjxr-66jc",
    title: "lodash vulnerable to Code Injection via `_.template` imports key names",
    url: "https://osv.dev/vulnerability/GHSA-r5fr-rjxr-66jc",
    aliases: ["CVE-2026-4800"],
    cvss3Score: 8.1,
    severity: "high",
  },
  {
    id: "GHSA-xxjr-mmjv-4gpg",
    title: "Lodash has Prototype Pollution Vulnerability in `_.unset`, `_.omit`, and `_.pullAt` functions",
    url: "https://osv.dev/vulnerability/GHSA-xxjr-mmjv-4gpg",
    aliases: ["CVE-2025-13465"],
    cvss3Score: 6.5,
    severity: "medium",
  },
];

function demoAttestation(url: string, data: Record<string, unknown>, timestamp: number): PrimusAttestation {
  return {
    recipient: "0x0000000000000000000000000000000000000000",
    request: {
      url,
      header: "",
      method: "GET",
      body: "",
    },
    reponseResolve: VERSION_RESOLVES,
    data: JSON.stringify(data),
    attConditions: JSON.stringify(
      VERSION_RESOLVES.map((item) => ({ op: "REVEAL_STRING", field: item.parsePath })),
    ),
    timestamp,
    additionParams: JSON.stringify({ algorithmType: "proxytls", demo: true }),
    attestors: [
      {
        attestorAddr: "0x0000000000000000000000000000000000000000",
        url: "https://depsnote.local/demo",
      },
    ],
    signatures: [
      "0x64656d6f0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
    ],
  };
}

function receipt(partial: Omit<Receipt, "attestation" | "requestUrl" | "disclosed"> & { data: Record<string, unknown>; timestamp: number }): Receipt {
  const requestUrl = versionUrl(partial.system, partial.name, partial.version);
  const { data, timestamp, ...rest } = partial;
  return {
    ...rest,
    requestUrl,
    disclosed: {
      name: String(partial.data.name ?? ""),
      version: String(partial.data.version ?? ""),
      system: String(partial.data.system ?? ""),
      licenses: JSON.stringify(partial.data.licenses ?? []),
      isDeprecated: String(partial.data.isDeprecated ?? false),
      advisoryKeys: JSON.stringify(partial.data.advisoryKeys ?? []),
      advisoryCount: Array.isArray(partial.data.advisoryKeys) ? partial.data.advisoryKeys.length : 0,
    },
    attestation: demoAttestation(requestUrl, data, timestamp),
  };
}

export const SAMPLE_RECEIPTS: Receipt[] = [
  receipt({
    id: "lodash-41720",
    mode: "demo",
    createdAt: "2026-12-18T09:14:00.000Z",
    system: "npm",
    name: "lodash",
    version: "4.17.20",
    licenses: ["MIT"],
    isDeprecated: false,
    deprecatedReason: "",
    advisoryKeys: lodashAdvisories.map((item) => item.id),
    advisories: lodashAdvisories,
    status: "advisories",
    timestamp: Date.parse("2026-12-18T09:14:00.000Z"),
    data: {
      name: "lodash",
      version: "4.17.20",
      system: "NPM",
      licenses: ["MIT"],
      isDeprecated: false,
      advisoryKeys: lodashAdvisories.map((item) => ({ id: item.id })),
    },
  }),
  receipt({
    id: "lodash-41720-march",
    mode: "demo",
    createdAt: "2026-03-12T16:02:00.000Z",
    system: "npm",
    name: "lodash",
    version: "4.17.20",
    licenses: ["MIT"],
    isDeprecated: false,
    deprecatedReason: "",
    advisoryKeys: ["GHSA-29mw-wpgm-hmr9", "GHSA-35jh-r3h4-6jhm"],
    advisories: lodashAdvisories.slice(0, 2),
    status: "advisories",
    timestamp: Date.parse("2026-03-12T16:02:00.000Z"),
    data: {
      name: "lodash",
      version: "4.17.20",
      system: "NPM",
      licenses: ["MIT"],
      isDeprecated: false,
      advisoryKeys: [{ id: "GHSA-29mw-wpgm-hmr9" }, { id: "GHSA-35jh-r3h4-6jhm" }],
    },
  }),
  receipt({
    id: "request-2882",
    mode: "demo",
    createdAt: "2026-11-02T11:40:00.000Z",
    system: "npm",
    name: "request",
    version: "2.88.2",
    licenses: ["Apache-2.0"],
    isDeprecated: true,
    deprecatedReason: "request has been deprecated, see https://github.com/request/request/issues/3142",
    advisoryKeys: ["GHSA-p8p7-x288-28g6"],
    advisories: [
      {
        id: "GHSA-p8p7-x288-28g6",
        title: "Server-Side Request Forgery in Request",
        url: "https://osv.dev/vulnerability/GHSA-p8p7-x288-28g6",
        aliases: ["CVE-2023-28155"],
        cvss3Score: 6.1,
        severity: "medium",
      },
    ],
    status: "deprecated",
    timestamp: Date.parse("2026-11-02T11:40:00.000Z"),
    data: {
      name: "request",
      version: "2.88.2",
      system: "NPM",
      licenses: ["Apache-2.0"],
      isDeprecated: true,
      advisoryKeys: [{ id: "GHSA-p8p7-x288-28g6" }],
    },
  }),
  receipt({
    id: "ms-213",
    mode: "demo",
    createdAt: "2026-10-21T08:05:00.000Z",
    system: "npm",
    name: "ms",
    version: "2.1.3",
    licenses: ["MIT"],
    isDeprecated: false,
    deprecatedReason: "",
    advisoryKeys: [],
    advisories: [],
    status: "clean",
    timestamp: Date.parse("2026-10-21T08:05:00.000Z"),
    data: {
      name: "ms",
      version: "2.1.3",
      system: "NPM",
      licenses: ["MIT"],
      isDeprecated: false,
      advisoryKeys: [],
    },
  }),
];

export function sampleById(id: string): Receipt | null {
  return SAMPLE_RECEIPTS.find((item) => item.id === id) ?? null;
}
