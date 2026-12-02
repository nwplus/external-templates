export const SITE_URL = "https://nwhacks.io";
export const SITE_TITLE = "nwHacks 2027";
export const SITE_DESCRIPTION =
  "nwHacks is Western Canada's largest hackathon. Join us in person on January 16-17, 2027 at the UBC Life Sciences Institute for a weekend of creativity, community, and innovation.";
export const SOCIAL_IMAGE = {
  url: "/assets/nwhacks-2027-social.png",
  width: 1512,
  height: 982,
  alt: "nwHacks 2027 night market illustration and event introduction",
};

export const EVENT_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: SITE_TITLE,
  description: SITE_DESCRIPTION,
  url: `${SITE_URL}/`,
  startDate: "2027-01-16",
  endDate: "2027-01-17",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  image: [`${SITE_URL}${SOCIAL_IMAGE.url}`],
  location: {
    "@type": "Place",
    name: "UBC Life Sciences Institute",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Vancouver",
      addressRegion: "BC",
      addressCountry: "CA",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "nwPlus",
    url: "https://nwplus.io",
  },
};

// Escape HTML delimiters so JSON strings cannot close the script element.
export const serializeJsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");
