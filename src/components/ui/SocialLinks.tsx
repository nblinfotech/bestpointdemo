import { site } from "@/config/site";
import { cn } from "@/lib/cn";

export function InstagramIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" />
    </svg>
  );
}

/** "@name" from an Instagram profile link. */
const instaHandle = (url: string) => {
  const m = /instagram\.com\/([^/?#]+)/i.exec(url);
  return m ? `@${m[1]}` : "Instagram";
};

/** The social profiles, as set in the admin panel's store details. Empty links are left out. */
export function getSocialLinks() {
  return [
    { key: "instagram", label: "Instagram", handle: instaHandle(site.social.instagram), href: site.social.instagram, Icon: InstagramIcon },
    { key: "facebook", label: "Facebook", handle: site.shortName, href: site.social.facebook, Icon: FacebookIcon },
  ].filter((l) => l.href);
}

/** Round icon buttons for Instagram and Facebook. */
export function SocialLinks({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <ul className={cn("flex gap-2", className)}>
      {getSocialLinks().map(({ key, label, href, Icon }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={cn(
              "grid size-11 place-items-center rounded-full transition-colors",
              tone === "dark" ? "bg-enamel/10 text-enamel hover:bg-signal hover:text-ink" : "bg-ink text-enamel hover:bg-cobalt",
            )}
          >
            <Icon className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
