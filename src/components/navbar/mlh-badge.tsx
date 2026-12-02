import Image from "next/image";

/** The mobile badge stays on the hero so it cannot cover later headings.
 * Desktop keeps the fixed badge; both use the original hero placement. */

export const MlhBadge = () => (
  <a
    id="mlh-trust-badge"
    href="https://mlh.io/na?utm_source=na-hackathon&utm_medium=TrustBadge&utm_campaign=2027-season&utm_content=white"
    target="_blank"
    rel="noreferrer"
    className="absolute top-0 right-[calc(13.557vw+12px)] z-[1000] block w-[clamp(60px,6.614vw,120px)] md:fixed md:right-[5.291vw]"
  >
    <Image
      src="/assets/images/mlhTrustBadgeWhite.svg"
      alt="Major League Hacking 2027 Hackathon Season"
      width={100}
      height={176}
      className="w-full h-auto"
    />
  </a>
);
