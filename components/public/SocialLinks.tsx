import type { SiteSettings } from "../../lib/settings";

type Props = {
  settings: SiteSettings;
};

// SOCIAL MEDIA ICONS

const socialIcons = {
  Facebook: (
    <path d="M14 21v-8h3l.5-4H14V7c0-1 .3-2 2-2h2V2.3C17.7 2.2 16.5 2 15 2c-3 0-5 1.8-5 5v2H7v4h3v8z" />
  ),

  Instagram: (
    <>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />

      <circle
        cx="12"
        cy="12"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />

      <circle cx="17.5" cy="6.5" r="1.2" />
    </>
  ),

  X: (
    <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-7.4L5.4 22H2.2l8.2-9.4L2 2h6.4l4.4 6.7L18.9 2zM17.8 20h1.7L7.4 4H5.5z" />
  ),

  LinkedIn: (
    <>
      <rect x="3" y="9" width="4" height="12" />

      <circle cx="5" cy="5" r="2" />

      <path d="M10 9h4v2c1-1.5 2.5-2.3 4-2.3 3 0 4 2 4 5V21h-4v-6.5c0-1.5-.5-2.5-2-2.5s-2 1-2 2.5V21h-4z" />
    </>
  ),

  YouTube: (
    <path
      fillRule="evenodd"
      d="M22 7c-.3-1.5-1.2-2.4-2.7-2.7C17.5 4 14 4 12 4s-5.5 0-7.3.3C3.2 4.6 2.3 5.5 2 7c-.3 1.5-.3 3.5-.3 5s0 3.5.3 5c.3 1.5 1.2 2.4 2.7 2.7 1.8.3 5.3.3 7.3.3s5.5 0 7.3-.3c1.5-.3 2.4-1.2 2.7-2.7.3-1.5.3-3.5.3-5s0-3.5-.3-5zM10 8l6 4-6 4V8z"
    />
  ),

  TikTok: (
    <path d="M14 2h3c.3 2.5 1.8 4.2 4 4.5V10c-1.6 0-3-.5-4-1.3V16a6 6 0 1 1-6-6h1v3.5h-1a2.5 2.5 0 1 0 2.5 2.5V2z" />
  ),
};

// VALIDATE SOCIAL MEDIA URLS

function isValidUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

// SOCIAL MEDIA COMPONENT

export default function SocialLinks({
  settings,
}: Props) {
  const links = [
    {
      name: "Facebook",
      url: settings.facebook_url,
    },
    {
      name: "Instagram",
      url: settings.instagram_url,
    },
    {
      name: "X",
      url: settings.twitter_url,
    },
    {
      name: "LinkedIn",
      url: settings.linkedin_url,
    },
    {
      name: "YouTube",
      url: settings.youtube_url,
    },
    {
      name: "TikTok",
      url: settings.tiktok_url,
    },
  ] as const;

  const activeLinks = links.filter((item) =>
    isValidUrl(item.url)
  );

  if (activeLinks.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-[12px] mt-[20px]">

      {activeLinks.map((item) => (

        <a
          key={item.name}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
          className="w-[36px] h-[36px] rounded-full border border-current flex items-center justify-center hover:text-[#c39a61] hover:border-[#c39a61] transition-colors duration-300"
        >

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >

            {socialIcons[item.name]}

          </svg>

        </a>

      ))}

    </div>
  );
}