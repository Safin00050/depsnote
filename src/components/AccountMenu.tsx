"use client";

import Link from "next/link";
import { platformIcon } from "@/lib/identity";
import { shortAddress } from "@/lib/who";
import { useIdentity } from "./IdentityState";
import { useWallet } from "./WalletState";

export function AccountMenu() {
  const { identity, signOut } = useIdentity();
  const wallet = useWallet();

  if (identity || wallet.address) {
    return (
      <div className="account">
        {identity ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={platformIcon(identity.platform)} alt="" width={18} height={18} />
            <span>{identity.value}</span>
            <button className="text-btn" type="button" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : null}
        {wallet.address ? (
          <>
            <span className="mono">{shortAddress(wallet.address)}</span>
            <button className="text-btn" type="button" onClick={wallet.disconnect}>
              Disconnect
            </button>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <Link className="nav-signin" href="/login">
      Sign in
    </Link>
  );
}
