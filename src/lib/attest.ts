import { demoAttestationFor } from "./demo";
import { lookupVersion } from "./deps";
import { primusConfigured } from "./mode";
import { attestRecord, attestRecords, primusErrorMessage } from "./primus";
import { disclosedFromData } from "./resolves";
import { saveReceipt } from "./receipts";
import { statusOf } from "./status";
import type { Receipt, SystemId, VersionRecord } from "./types";

export async function createReceipt(
  system: SystemId,
  name: string,
  version: string,
  previousId?: string,
  attestedBy?: string,
): Promise<{ ok: true; receipt: Receipt } | { ok: false; status: number; error: string }> {
  const lookup = await lookupVersion(system, name, version);
  if (!lookup.ok) return lookup;
  return receiptFromRecord(lookup.record, previousId, attestedBy);
}

export async function receiptFromRecord(
  record: VersionRecord,
  previousId?: string,
  attestedBy?: string,
): Promise<{ ok: true; receipt: Receipt } | { ok: false; status: number; error: string }> {
  const live = primusConfigured();
  try {
    const attestation = live ? await attestRecord(record) : demoAttestationFor(record);
    const disclosed = disclosedFromData(attestation.data);
    const receipt = saveReceipt({
      mode: live ? "live" : "demo",
      createdAt: new Date(attestation.timestamp || Date.now()).toISOString(),
      system: record.system,
      name: record.name,
      version: record.version,
      requestUrl: record.requestUrl,
      disclosed: {
        ...disclosed,
        advisoryCount: disclosed.advisoryCount || record.advisoryKeys.length,
      },
      advisories: record.advisories,
      licenses: record.licenses,
      isDeprecated: record.isDeprecated,
      deprecatedReason: record.deprecatedReason,
      advisoryKeys: record.advisoryKeys,
      status: statusOf(record),
      attestation,
      previousId,
      attestedBy,
    });
    return { ok: true, receipt };
  } catch (error) {
    return { ok: false, status: 502, error: primusErrorMessage(error) };
  }
}

export async function receiptBatch(
  records: VersionRecord[],
  attestedBy?: string,
): Promise<{ ok: true; receipts: Receipt[]; batch: boolean } | { ok: false; status: number; error: string }> {
  if (records.length === 0) {
    return { ok: false, status: 400, error: "Pick at least one package." };
  }
  if (primusConfigured() && records.length > 1 && records.length <= 4) {
    try {
      const attestation = await attestRecords(records);
      const receipts = records.map((record, index) => {
        const disclosed = disclosedFromData(attestation.data, `p${index}.`);
        return saveReceipt({
          mode: "live",
          createdAt: new Date(attestation.timestamp || Date.now()).toISOString(),
          system: record.system,
          name: record.name,
          version: record.version,
          requestUrl: record.requestUrl,
          disclosed: {
            ...disclosed,
            name: disclosed.name || record.name,
            version: disclosed.version || record.version,
            advisoryCount: disclosed.advisoryCount || record.advisoryKeys.length,
          },
          advisories: record.advisories,
          licenses: record.licenses,
          isDeprecated: record.isDeprecated,
          deprecatedReason: record.deprecatedReason,
          advisoryKeys: record.advisoryKeys,
          status: statusOf(record),
          attestation,
          attestedBy,
        });
      });
      return { ok: true, receipts, batch: true };
    } catch {
      // Fall through to one proof per package if the batch call fails.
    }
  }

  const receipts: Receipt[] = [];
  for (const record of records) {
    const created = await receiptFromRecord(record, undefined, attestedBy);
    if (!created.ok) return created;
    receipts.push(created.receipt);
  }
  return { ok: true, receipts, batch: false };
}
