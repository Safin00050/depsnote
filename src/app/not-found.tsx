import Link from "next/link";
import { Headline } from "@/components/Headline";

export default function NotFound() {
  return (
    <section className="hero">
      <Headline>That page is not here.</Headline>
      <p>
        <Link href="/">Go back to the look-up form</Link>
      </p>
    </section>
  );
}
