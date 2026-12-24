"use client";

import { useEffect, useState } from "react";
import { BrowserProvider, Contract } from "ethers";
import type { Receipt } from "@/lib/types";

const ABI = [
  "function record((address recipient,(string url,string header,string method,string body) request,(string keyName,string parseType,string parsePath)[] reponseResolve,string data,string attConditions,uint64 timestamp,string additionParams,(address attestorAddr,string url)[] attestors,bytes[] signatures) attestation,string system,string name,string version,uint32 advisoryCount) returns (bytes32)",
];

export function RecordOnChain({ receipt }: { receipt: Receipt }) {
  const [registry, setRegistry] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: { registry?: string }) => setRegistry(data.registry ?? ""))
      .catch(() => undefined);
  }, []);

  async function record() {
    if (!registry) {
      setMessage("No registry address is set yet. Deploy the contract, then put the address in NEXT_PUBLIC_DEPSNOTE_REGISTRY.");
      return;
    }
    const ethereum = (window as unknown as { ethereum?: { request: (args: unknown) => Promise<unknown> } }).ethereum;
    if (!ethereum) {
      setMessage("No wallet found in this browser.");
      return;
    }
    if (receipt.mode !== "live") {
      setMessage("On-chain recording needs a live Primus proof. Demo receipts will not pass the verifier.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x14a34" }],
      });
      const provider = new BrowserProvider(ethereum as never);
      const signer = await provider.getSigner();
      const contract = new Contract(registry, ABI, signer);
      const attestation = {
        ...receipt.attestation,
        timestamp: receipt.attestation.timestamp,
      };
      const tx = await contract.record(
        attestation,
        receipt.system,
        receipt.name,
        receipt.version,
        receipt.advisoryKeys.length,
      );
      setMessage(`Submitted ${tx.hash}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The wallet request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="notebook">
      <h2>Record on Base Sepolia</h2>
      <p className="muted">
        The registry asks Primus at 0xCE7cefB3B5A7eB44B59F60327A53c9Ce53B0afdE to check the proof, then stores the package, version, advisory count, time, and attester.
      </p>
      {!registry ? (
        <p className="banner">The registry address is blank until someone deploys the contract. The button still works as a dry run and will say what is missing.</p>
      ) : (
        <p className="mono">{registry}</p>
      )}
      <button className="btn" type="button" onClick={record} disabled={busy}>
        {busy ? "Waiting on the wallet…" : "Record with wallet"}
      </button>
      {message ? <p className="banner">{message}</p> : null}
    </section>
  );
}
