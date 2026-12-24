import Link from "next/link";
import { Headline } from "@/components/Headline";

export default function ReceiptNotFound() {
  return (
    <section className="hero">
      <Headline>No note here.</Headline>
      <p className="error">Receipt not found.</p>
      <p>
        <Link href="/">Back home</Link>
      </p>
    </section>
  );
}
