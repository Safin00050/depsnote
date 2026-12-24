import { COMMUNITY } from "./BrandIcons";

export function CommunityLinks({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "footer-links" : "community-links"}>
      {COMMUNITY.map(({ href, label, Icon }) => (
        <a
          key={href}
          className="icon-link"
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
