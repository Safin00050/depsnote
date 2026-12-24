import { CommunityLinks } from "./CommunityLinks";
import { FooterLiveMark } from "./FooterLiveMark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <p>Depsnote keeps a dated note of what deps.dev said.</p>
        <CommunityLinks compact />
      </div>
      <a className="built-on" href="https://primuslabs.xyz" target="_blank" rel="noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/primus.png" alt="" width={28} height={28} />
        <span>Built on Primus Labs zkTLS</span>
        <FooterLiveMark />
      </a>
    </footer>
  );
}
