import { Headline } from "@/components/Headline";

export default function HowPage() {
  return (
    <>
      <section className="hero">
        <p className="kicker">How a proof works</p>
        <Headline>The note is only as good as the fetch.</Headline>
        <p className="lede">
          Depsnote does not invent a score. It asks Google&apos;s deps.dev API for one package version and keeps what came back.
        </p>
      </section>
      <section className="notebook">
        <h2>What gets written down</h2>
        <p>
          The request URL is built from the ecosystem, package, and version. Scoped npm names are encoded, so
          <span className="mono"> @babel/core </span>
          becomes a path deps.dev accepts. The proof discloses the name, version, licenses, deprecated flag, and advisory keys.
        </p>
        <h2>Demo mode and live mode</h2>
        <p>
          Lookup always talks to api.deps.dev. Attestation uses Primus only when PRIMUS_APP_ID and PRIMUS_APP_SECRET are set on the server.
          Without those keys, Depsnote still writes a receipt in the same shape, marked as a demo, so the pages stay usable.
        </p>
        <h2>What verify checks</h2>
        <p>
          The verify page recovers the attestor signature on a live proof, confirms the request host is api.deps.dev, and checks that the disclosed fields are present.
          A demo proof can pass the field checks and still fail the signature check, which is the honest result.
        </p>
        <h2>Free proof budget</h2>
        <p>
          A Primus app ID starts with a small free allowance. Depsnote attests when you ask, not on every lookup, and batches a few selected project rows when multi-URL attestation works.
        </p>
      </section>
    </>
  );
}
