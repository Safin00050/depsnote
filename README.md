<p align="center">
  <img src="public/logo.svg" alt="Depsnote" width="280" />
</p>

# Depsnote

Live app: [https://depsnote.vercel.app](https://depsnote.vercel.app)

A lockfile freezes a version number. It does not freeze what that version looked like. `lodash@4.17.20` can sit quietly in an old audit and pick up advisories later. Depsnote writes down what Google's deps.dev API said about one package version, on one day, and keeps a receipt you can open again.

Lookup talks to `api.deps.dev`. When `PRIMUS_APP_ID` and `PRIMUS_APP_SECRET` are set, the server asks Primus for a zkTLS attestation of that same response, in `proxytls` mode. Without those keys the same pages still run, and the receipt is marked as a demo.

![Depsnote home page](docs/home.png)

## What you can do

- Look up npm, PyPI, Go, Cargo, and Maven versions, including scoped npm names such as `@babel/core`.
- Read licenses, the deprecated flag, and the advisory list for that exact version.
- Attest the version and keep a dated receipt at `/r/<id>`. The id carries the note, so a share link still opens without a database.
- Paste or upload the proof on `/verify`. A live proof has to recover the Primus attestor, come from `api.deps.dev`, and carry the package fields.
- Re-check a receipt later and see which advisories arrived or left.
- Paste a `package.json` or `requirements.txt` on `/project`, resolve ranges when deps.dev can, and attest the rows you pick.
- Sign a receipt with a typed Discord name, Gmail address, or X handle, or with a connected wallet. Neither is required.
- Record a live proof on Base Sepolia once `DepsnoteRegistry` is deployed.

![Looking up lodash 4.17.20](docs/lookup.png)

![A lodash receipt](docs/receipt.png)

![Checking a package.json](docs/project.png)

![The verify page](docs/verify.png)

![Sign-in with Discord, Gmail, X, or a wallet](docs/login.png)

<p align="center">
  <img src="docs/home-mobile.png" alt="Depsnote on a phone" width="280" />
</p>

## How the Primus proof works

1. The server builds the deps.dev URL in [`src/lib/systems.ts`](src/lib/systems.ts). Package names are URL-encoded.
2. Lookup reads that JSON in [`src/lib/deps.ts`](src/lib/deps.ts) and fills advisory titles from `/v3/advisories/{id}`.
3. Attest calls `@primuslabs/zktls-core-sdk` from [`src/lib/primus.ts`](src/lib/primus.ts). The request is the same deps.dev URL. The disclosed fields are listed in [`src/lib/resolves.ts`](src/lib/resolves.ts): `name`, `version`, `system`, `licenses`, `isDeprecated`, and `advisoryKeys`.
4. The SDK is started with `algorithmType: "proxytls"`. The app secret stays on the server. [`src/lib/mode.ts`](src/lib/mode.ts) turns live proofs on only when both Primus values are present.
5. The receipt stores the disclosed fields, the request URL, the timestamp, and the raw attestation. [`src/lib/attest.ts`](src/lib/attest.ts) writes a demo attestation of the same shape when the keys are missing.
6. Verify recovers the attestor signature in [`src/lib/verify.ts`](src/lib/verify.ts), checks that the host is `api.deps.dev`, and checks that the fields are present. The encoding matches the Primus SDK: response resolves are packed first, then hashed once.

A Primus app starts with a small free proof allowance. Depsnote attests when you ask, not on every lookup. Two to four selected project rows can share one multi-URL proof. If that call fails, each row gets its own proof.

Demo receipts use the same pages and the same JSON shape. They are unsigned. They are useful for walking the UI. They are not Primus proofs.

## Base Sepolia registry

`contracts/` is a Foundry project.

- [`contracts/src/DepsnoteRegistry.sol`](contracts/src/DepsnoteRegistry.sol) calls the Primus verifier at `0xCE7cefB3B5A7eB44B59F60327A53c9Ce53B0afdE`, checks that the request URL starts with `https://api.deps.dev/`, and stores the package, version, ecosystem, and advisory count read from the signed `attestation.data`. The caller names which disclosed package to record, and the contract rejects a name or version that is not in that proof.
- [`contracts/src/IPrimusZKTLS.sol`](contracts/src/IPrimusZKTLS.sol) is the verifier interface from Primus.
- Tests use `MockPrimus`, so they do not need a live chain.

```bash
cd contracts
forge install foundry-rs/forge-std --no-commit
forge test
```

Deploy to Base Sepolia with [`contracts/script/Deploy.s.sol`](contracts/script/Deploy.s.sol), then set `NEXT_PUBLIC_DEPSNOTE_REGISTRY` to the new address. The receipt page asks a connected wallet to switch to chain 84532 and call `record` with the attestation plus the package name and version. Those two values must match the signed proof. Demo receipts will not pass the on-chain verifier.

## Tech stack

- Next.js 16 and React 19
- Primus zkTLS Core SDK (`proxytls`), with `tslib`, `ws`, and `uuid` installed beside it so the server can load the SDK
- Google deps.dev API
- ethers for signature recovery and the registry call
- Foundry for the Base Sepolia contract

## Local setup

Node 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npm run build
npm start
```

Leave the Primus values empty to stay in demo mode.

## Environment

| Name | Where | What it does |
| --- | --- | --- |
| `PRIMUS_APP_ID` | server | Primus app id from a Backend project on the [Developer Hub](https://dev.primuslabs.xyz/). Live attestation turns on only when this and the secret are both set. |
| `PRIMUS_APP_SECRET` | server | Primus app secret. Never sent to the browser, and never committed. |
| `NEXT_PUBLIC_DEPSNOTE_REGISTRY` | browser | Address of `DepsnoteRegistry` on Base Sepolia. Leave blank until the contract is deployed. |
| `NEXT_PUBLIC_SITE_URL` | server | Public origin used for absolute Open Graph image URLs. If it is empty, Depsnote uses `VERCEL_PROJECT_PRODUCTION_URL`, then `https://depsnote.vercel.app`. |

## Deploy

The app is a standard Next.js server. On Vercel, set:

- `PRIMUS_APP_ID`
- `PRIMUS_APP_SECRET`
- `NEXT_PUBLIC_DEPSNOTE_REGISTRY` (optional until the registry is deployed)

`PRIMUS_APP_SECRET` must stay a server-side environment variable. Do not prefix it with `NEXT_PUBLIC_`. The attest route needs enough time for a Primus proof; `src/app/api/attest/route.ts` sets `maxDuration` to 120 seconds.

## Primus community

Depsnote is a small note for the Primus zkTLS community.

- [Primus Labs on GitHub](https://github.com/primus-labs)
- [Primus Labs on Medium](https://medium.com/@primuslabs)
- [Primus Labs on Discord](https://discord.com/invite/pdrNxRrApX)
- [Primus Labs on X](https://x.com/primus_labs)
- [Primus docs](https://docs.primuslabs.xyz/)
- [Developer Hub](https://dev.primuslabs.xyz/)

## License

MIT. See [LICENSE](LICENSE).
