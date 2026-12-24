import { VERSION_RESOLVES } from "./resolves";
import type { PrimusAttestation, VersionRecord } from "./types";

export function demoAttestationFor(record: VersionRecord, timestamp = Date.now()): PrimusAttestation {
  const data = {
    name: record.name,
    version: record.version,
    system: record.system.toUpperCase(),
    licenses: record.licenses,
    isDeprecated: record.isDeprecated,
    advisoryKeys: record.advisoryKeys.map((id) => ({ id })),
  };
  return {
    recipient: "0x0000000000000000000000000000000000000000",
    request: {
      url: record.requestUrl,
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
