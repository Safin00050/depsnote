export const SYSTEMS = ["npm", "pypi", "go", "cargo", "maven"] as const;

export type SystemId = (typeof SYSTEMS)[number];

export type PackageStatus = "clean" | "advisories" | "deprecated";

export type Advisory = {
  id: string;
  title: string;
  url: string;
  aliases: string[];
  cvss3Score: number | null;
  severity: string;
};

export type VersionRecord = {
  system: SystemId;
  name: string;
  version: string;
  requestUrl: string;
  publishedAt: string | null;
  licenses: string[];
  isDeprecated: boolean;
  deprecatedReason: string;
  advisoryKeys: string[];
  advisories: Advisory[];
  status: PackageStatus;
  resolvedFrom?: string;
};

export type PrimusRequest = {
  url: string;
  header: string;
  method: string;
  body: string;
};

export type PrimusResolve = {
  keyName: string;
  parseType: string;
  parsePath: string;
};

export type PrimusAttestor = {
  attestorAddr: string;
  url: string;
};

export type PrimusAttestation = {
  recipient: string;
  request: PrimusRequest;
  reponseResolve: PrimusResolve[];
  data: string;
  attConditions: string;
  timestamp: number;
  additionParams: string;
  attestors: PrimusAttestor[];
  signatures: string[];
};

export type DisclosedFields = {
  name: string;
  version: string;
  system: string;
  licenses: string;
  isDeprecated: string;
  advisoryKeys: string;
  advisoryCount: number;
};

export type ReceiptMode = "demo" | "live";

export type Receipt = {
  id: string;
  mode: ReceiptMode;
  createdAt: string;
  system: SystemId;
  name: string;
  version: string;
  requestUrl: string;
  disclosed: DisclosedFields;
  advisories: Advisory[];
  licenses: string[];
  isDeprecated: boolean;
  deprecatedReason: string;
  advisoryKeys: string[];
  status: PackageStatus;
  attestation: PrimusAttestation;
  previousId?: string;
  attestedBy?: string;
};

export type VerifyCheck = {
  id: string;
  label: string;
  ok: boolean;
  detail: string;
};

export type VerifyResult = {
  ok: boolean;
  mode: ReceiptMode | "unknown";
  checks: VerifyCheck[];
  disclosed: DisclosedFields | null;
  requestUrl: string | null;
  timestamp: number | null;
  recoveredSigner: string | null;
};

export type RecheckDiff = {
  previousId: string;
  currentId: string;
  previousAt: string;
  currentAt: string;
  added: string[];
  removed: string[];
  unchanged: string[];
  deprecatedChanged: boolean;
  licensesChanged: boolean;
  summary: string;
};
