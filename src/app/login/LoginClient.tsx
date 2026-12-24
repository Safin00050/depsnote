"use client";

import { FormEvent, useState } from "react";
import { Headline } from "@/components/Headline";
import { useIdentity } from "@/components/IdentityState";
import { useWallet } from "@/components/WalletState";
import { PLATFORMS, platformIcon, validateIdentity, type IdentityPlatform } from "@/lib/identity";
import { shortAddress } from "@/lib/who";
import { WALLETS, dappUrl, isMobileBrowser, mobileDeepLink, type WalletId } from "@/lib/wallets";

export function LoginClient() {
  const account = useIdentity();
  const wallet = useWallet();
  const [open, setOpen] = useState<IdentityPlatform | null>(null);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [picker, setPicker] = useState(false);
  const [walletNote, setWalletNote] = useState("");

  function choosePlatform(platform: IdentityPlatform) {
    setOpen(platform);
    setDraft("");
    setNote("");
  }

  function connectIdentity(event: FormEvent) {
    event.preventDefault();
    if (!open) return;
    const checked = validateIdentity(open, draft);
    if (!checked.ok) {
      setNote(checked.error);
      return;
    }
    account.connect({ platform: open, value: checked.value });
    setNote("");
    setOpen(null);
    setDraft("");
  }

  async function choose(id: WalletId) {
    setWalletNote("");
    const option = WALLETS.find((item) => item.id === id);
    if (!option) return;
    try {
      await wallet.connect(id);
      setPicker(false);
    } catch (error) {
      if (error instanceof Error && error.message !== "missing") {
        setWalletNote(error.message);
        return;
      }
      if (isMobileBrowser()) {
        const link = mobileDeepLink(id, dappUrl());
        if (link) {
          window.location.assign(link);
          return;
        }
      }
      window.open(option.download, "_blank", "noopener,noreferrer");
      setWalletNote(`${option.name} is not installed in this browser. The download page opened in a new tab.`);
    }
  }

  const openPlatform = PLATFORMS.find((item) => item.id === open);

  return (
    <>
      <section className="hero">
        <p className="kicker">Account</p>
        <Headline>Sign in if you want the note to carry a name.</Headline>
        <p className="lede">Lookups and receipts work without an account. A name here is only written on the receipt.</p>
      </section>

      <section className="login-card">
        {account.identity ? (
          <p className="signed-as">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={platformIcon(account.identity.platform)} alt="" width={18} height={18} />
            Signed in as <strong>{account.identity.value}</strong>
            <button className="text-btn" type="button" onClick={account.signOut}>
              Sign out
            </button>
          </p>
        ) : null}
        {wallet.address ? (
          <p>
            Wallet connected: <span className="mono">{shortAddress(wallet.address)}</span>
          </p>
        ) : null}

        {PLATFORMS.map((item) => (
          <div key={item.id} className="login-choice">
            <button className="login-btn" type="button" onClick={() => choosePlatform(item.id)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.icon} alt="" width={22} height={22} />
              {item.label}
            </button>
            {open === item.id && openPlatform ? (
              <form className="identity-form" onSubmit={connectIdentity}>
                <label>
                  {openPlatform.field}
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={openPlatform.placeholder}
                    autoComplete="off"
                    autoFocus
                  />
                </label>
                <button className="btn" type="submit">
                  Connect
                </button>
              </form>
            ) : null}
          </div>
        ))}

        <button className="login-btn" type="button" onClick={() => setPicker(true)}>
          Connect Wallet
        </button>
        {note ? <p className="inline-note">{note}</p> : null}
        {walletNote ? <p className="inline-note">{walletNote}</p> : null}
      </section>

      {picker ? (
        <div className="modal-back" role="presentation" onClick={() => setPicker(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wallet-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="wallet-title">Choose a wallet</h2>
            <ul className="wallet-list">
              {WALLETS.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => choose(item.id)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.icon} alt="" width={28} height={28} />
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
            <button className="btn ghost" type="button" onClick={() => setPicker(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
