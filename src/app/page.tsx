import Link from "next/link";
import { CommunityLinks } from "@/components/CommunityLinks";
import { Headline } from "@/components/Headline";
import { LookupForm } from "@/components/LookupForm";
import { PrimusLiveBadge } from "@/components/PrimusLiveBadge";
import { StatusStamp } from "@/components/StatusStamp";
import { SAMPLE_RECEIPTS } from "@/lib/samples";

export default function HomePage() {
  const samples = SAMPLE_RECEIPTS.filter((item) => item.id !== "lodash-41720-march");

  return (
    <>
      <section className="hero">
        <p className="kicker">Primus zkTLS community program</p>
        <Headline>Write down what the package looked like.</Headline>
        <PrimusLiveBadge place="hero" />
        <p className="lede">
          A version that was quiet last month can pick up an advisory later. Depsnote asks
          api.deps.dev, keeps the answer, and gives you a receipt you can open again.
        </p>
      </section>

      <section className="notebook" aria-labelledby="lookup-title">
        <h2 id="lookup-title">Look up a version</h2>
        <p className="muted">npm first. PyPI, Go, Cargo, and Maven use the same deps.dev record.</p>
        <LookupForm />
      </section>

      <section>
        <h2>Sample notes</h2>
        <p className="muted">These receipts are already filled in, so you can open one without waiting on a proof.</p>
        <div className="samples">
          {samples.map((receipt) => (
            <Link key={receipt.id} href={`/r/${receipt.id}`} className="sample">
              <StatusStamp status={receipt.status} />
              <p className="mono">
                {receipt.name}@{receipt.version}
              </p>
              <p className="muted">
                {receipt.advisoryKeys.length} advisor{receipt.advisoryKeys.length === 1 ? "y" : "ies"}
              </p>
            </Link>
          ))}
        </div>
        <p>
          <Link href="/r/lodash-41720-march">Open the 12 Mar lodash note</Link> and re-check it to see what changed.
        </p>
      </section>

      <section className="how">
        <article>
          <h3>Ask deps.dev</h3>
          <p>Licenses, the deprecated flag, and advisory keys for that exact version.</p>
        </article>
        <article>
          <h3>Keep the proof</h3>
          <p>The server asks Primus to sign that deps.dev response. If the keys are missing, a demo receipt stands in.</p>
        </article>
        <article>
          <h3>Check it later</h3>
          <p>Share the receipt, paste the proof on the verify page, or re-check the same version months on.</p>
        </article>
      </section>

      <section className="community">
        <h2>Come build with us</h2>
        <p className="lede">
          Depsnote is a small note for the Primus zkTLS community. If you want to poke at proofs, packages, or the next tool, the door is open.
        </p>
        <CommunityLinks />
      </section>
    </>
  );
}
