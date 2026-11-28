type SocialName = "Facebook" | "Instagram" | "LinkedIn";

const COMPANY_NAME = "Restore Health Services";

const SOCIAL_LINKS: { name: SocialName; url: string }[] = [
  {
    name: "Facebook",
    url: "https://www.facebook.com/people/Restore-Health-Services/61593356123847/",
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/restorehealthservices/",
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/company/restore-health-services/?viewAsMember=true",
  },
];

const SOCIAL_BACKGROUNDS: Record<SocialName, string> = {
  Facebook: "#1877F2",
  Instagram:
    "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
  LinkedIn: "#0A66C2",
};

function SocialIcon({ name, size }: { name: SocialName; size: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[22%]"
      style={{
        width: size,
        height: size,
        background: SOCIAL_BACKGROUNDS[name],
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.72}
        height={size * 0.72}
        aria-hidden="true"
      >
        {name === "Facebook" && (
          <path
            fill="#ffffff"
            d="M13.6 22v-8.1h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.5 1.6-1.5h1.7V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.8v3.2h2.7V22h3.1z"
          />
        )}
        {name === "Instagram" && (
          <g fill="none" stroke="#ffffff" strokeWidth="2">
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.3" cy="6.7" r="0.6" fill="#ffffff" />
          </g>
        )}
        {name === "LinkedIn" && (
          <g fill="#ffffff">
            <rect x="4" y="9" width="3.4" height="11" />
            <circle cx="5.7" cy="5.6" r="2" />
            <path d="M10 9h3.3v1.5c.5-.9 1.6-1.8 3.4-1.8 3.4 0 4 2.2 4 5.1V20h-3.4v-5.4c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H10z" />
          </g>
        )}
      </svg>
    </span>
  );
}

export function SocialLinks({
  size = 18,
  showLabels = false,
  labelClassName = "text-[8px]",
  className = "",
}: {
  size?: number;
  showLabels?: boolean;
  labelClassName?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {SOCIAL_LINKS.map((social) => (
        <a
          key={social.name}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${COMPANY_NAME} on ${social.name}`}
          title={social.name}
          data-pdf-link={social.url}
          className="inline-flex items-center gap-1 transition hover:opacity-80"
        >
          <SocialIcon name={social.name} size={size} />
          {showLabels && (
            <span className={`${labelClassName} font-extrabold text-[#173f31]`}>
              {social.name}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}
