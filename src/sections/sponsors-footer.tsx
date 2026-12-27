"use client";

import { useCollectFood } from "@/components/food-collection";
import { EggSparkle } from "@/components/food-egg";
import { FooterTeam } from "@/components/footer-team";
import { ResponsiveScene } from "@/components/responsive-scene";
import { sceneBox, SectionArt } from "@/components/section-art";
import {
  DESKTOP_RIDER_PARTS,
  MOBILE_RIDER_PARTS,
} from "@/constants/footer-rider";
import {
  DESKTOP_ROAD_LAYERS,
  MOBILE_ROAD_LAYERS,
} from "@/constants/footer-road";
import { MOBILE_DINING, TEAM_HEADINGS } from "@/constants/market-interactions";
import { SPONSORS_DESKTOP, SPONSORS_MOBILE } from "@/constants/section-art";
import type { PublicSponsor, SponsorTier } from "@/lib/platform-api";
import { cn } from "@/lib/utils";

import { useId, useState } from "react";

import "./market-sections.css";

const INTRO =
  "nwHacks is more than just a hackathon; it's a place that supports and fosters a community for the next generation of tech leaders.";
const SOCIALS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/nwplusubc/",
    icon: "instagram",
    width: 32.188911,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/nwplus/",
    icon: "linkedin",
    width: 31.282816,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/c/nwPlusUBC",
    icon: "youtube",
    width: 41.446209,
  },
  {
    name: "Medium",
    href: "https://medium.com/nwplusubc",
    icon: "medium",
    width: 44.46191,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/nwplusubc/",
    icon: "facebook",
    width: 32.140633,
  },
] as const;

function FooterContact() {
  const emailId = useId();
  return (
    <div className="footer-contact">
      <nav className="footer-socials" aria-label="Social media">
        {SOCIALS.map((social) => (
          <a
            key={social.name}
            href={social.href}
            aria-label={social.name}
            target="_blank"
            rel="noopener noreferrer"
            style={{ flex: `0 0 ${(social.width / 272) * 100}%` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/assets/sponsors/social/${social.icon}.svg`}
              alt=""
              width={44}
              height={33}
            />
          </a>
        ))}
      </nav>
      <nav className="footer-links" aria-label="Contact and policies">
        <a href="mailto:info@nwplus.io">Email Us</a>
        <a href="mailto:sponsorship@nwplus.io">Become a Sponsor</a>
        <a
          href="https://github.com/MLH/mlh-policies/blob/main/code-of-conduct.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          Code of Conduct
        </a>
      </nav>
      {/* TODO: Connect the newsletter provider before enabling submission. */}
      <form
        className="newsletter"
        onSubmit={(event) => event.preventDefault()}
        aria-label="Newsletter signup"
      >
        <label className="sr-only" htmlFor={emailId}>
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          placeholder="Enter your email to sign up for our newsletter!"
        />
        <button
          type="submit"
          disabled
          title="Newsletter signup is not available yet"
        >
          Submit
        </button>
      </form>
      <p className="land-acknowledgement">
        nwHacks 2027 will be taking place on xʷməθkʷəy̓əm (Musqueam) and
        səlilwətaɬ (Tsleil-Waututh) territory. As we build tomorrow&apos;s tech
        community, we recognize our responsibility to understand and respect
        Indigenous histories. To learn more, visit{" "}
        <a
          href="https://guides.library.ubc.ca/xwi7xwaresearchguide"
          target="_blank"
          rel="noopener noreferrer"
        >
          xwi7xwa&apos;s Research Guide
        </a>
        .
      </p>
    </div>
  );
}

/** Top to bottom on the wall. The top tiers hang in lanterns; the rest sit
 * straight on the sky, smaller with each tier. */
const TIERS: readonly { tier: SponsorTier; label: string; lantern: boolean }[] =
  [
    { tier: "title", label: "Title sponsors", lantern: true },
    { tier: "platinum", label: "Platinum sponsors", lantern: true },
    { tier: "gold", label: "Gold sponsors", lantern: true },
    { tier: "silver", label: "Silver sponsors", lantern: false },
    { tier: "bronze", label: "Bronze sponsors", lantern: false },
    { tier: "startup", label: "Startup sponsors", lantern: false },
    { tier: "inkind", label: "In-kind sponsors", lantern: false },
  ];

/** Who leads the featured carousel, by name; anyone not listed follows in
 * the platform's order. The wall below keeps the platform's order. */
const FEATURED_FIRST: readonly string[] = ["Databricks"];

const featuredRank = (sponsor: PublicSponsor) => {
  const index = FEATURED_FIRST.indexOf(sponsor.name.trim());
  return index === -1 ? FEATURED_FIRST.length : index;
};

/** The platform's sponsors by tier, each tier in organizer order. */
function SponsorWall({ sponsors }: { sponsors: readonly PublicSponsor[] }) {
  // League partner placement stays in the smallest row, including before CMS setup.
  const wallSponsors: readonly PublicSponsor[] = [
    ...sponsors.filter(
      (sponsor) =>
        sponsor.name.replace(/\s+/g, "").toLowerCase() !== "purebuttons"
    ),
    {
      id: "league-pure-buttons",
      name: "Pure Buttons",
      tier: "inkind",
      logoUrl: "/assets/sponsors/pure-buttons.png",
      linkUrl: "https://www.purebuttons.com/",
      blurb: null,
    },
  ];
  const tiers = TIERS.map((entry) => ({
    ...entry,
    sponsors: wallSponsors.filter(
      (sponsor) => sponsor.tier === entry.tier && sponsor.logoUrl
    ),
  })).filter((entry) => entry.sponsors.length > 0);
  return (
    <div className="sponsor-wall">
      {tiers.map(({ tier, label, lantern, sponsors }) => (
        <ul
          key={tier}
          className="sponsor-tier"
          data-tier={tier}
          aria-label={label}
        >
          {sponsors.map((sponsor) => {
            const logo = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={sponsor.logoUrl!}
                alt={sponsor.name.trim()}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            );
            return (
              <li
                key={sponsor.id}
                className={lantern ? "sponsor-lantern" : "sponsor-tag"}
              >
                {sponsor.linkUrl ? (
                  <a
                    href={sponsor.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {logo}
                  </a>
                ) : (
                  <span>{logo}</span>
                )}
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}

function SponsorsScene({
  mobile,
  sponsors,
}: {
  mobile: boolean;
  sponsors: PublicSponsor[];
}) {
  const collectFood = useCollectFood();
  const [slide, setSlide] = useState(0);
  /** Sponsors with a blurb are the featured slides. */
  const featured = sponsors
    .filter((sponsor) => sponsor.blurb?.trim() && sponsor.logoUrl)
    .sort((a, b) => featuredRank(a) - featuredRank(b));
  /** One closing slide follows the featured ones: the laksa easter egg. */
  const slideCount = featured.length + 1;
  const bowlSlide = slideCount - 1;
  const current = featured[slide];
  /** The last slide is a tray easter egg: the laksa flies from `origin`,
   * the arrow or dot that got there. */
  const selectSlide = (index: number, origin: HTMLElement) => {
    setSlide(index);
    if (index === bowlSlide) collectFood("laksa", origin);
  };
  /** The sign's arrows step one slide and stop at the ends, so neither one
   * points one way and jumps the other. `back` is the left one, mirrored. */
  const arrow = (back: boolean) => (
    <>
      <button
        className={cn("sponsor-next", back && "back")}
        type="button"
        aria-label={
          back ? "Previous featured sponsor" : "Next featured sponsor"
        }
        onClick={(event) => {
          const to = slide + (back ? -1 : 1);
          // This arrow hides at its end, so focus moves to the other one.
          if (to === 0 || to === bowlSlide) {
            event.currentTarget.parentElement
              ?.querySelector<HTMLElement>(
                back ? ".sponsor-next:not(.back)" : ".sponsor-next.back"
              )
              ?.focus({ preventScroll: true });
          }
          selectSlide(to, event.currentTarget);
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={cn("sponsor-arrow", back && "-scale-x-100")}
        src={
          mobile
            ? "/assets/sponsors/interactive/carousel-arrow-mobile.svg"
            : "/assets/sponsors/interactive/carousel-arrow.svg"
        }
        alt=""
        aria-hidden="true"
        style={
          mobile
            ? sceneBox(
                back ? 51.035858154296875 : 322.859375,
                118.884765625,
                12.94140625,
                15.435546875,
                386.83660888671875,
                254.16015625
              )
            : sceneBox(
                back ? 113.2249755859375 : 716.263671875,
                263.75,
                28.7109375,
                34.2421875,
                858.1995239257812,
                563.8564453125
              )
        }
      />
    </>
  );
  const width = mobile ? 402 : 1512;
  const height = mobile ? 2450 : 4139;
  const box = (x: number, y: number, w: number, h: number) =>
    sceneBox(x, y, w, h, width, height);
  const riderParts = mobile ? MOBILE_RIDER_PARTS : DESKTOP_RIDER_PARTS;
  const artwork = mobile
    ? SPONSORS_MOBILE.flatMap((layer) =>
        layer.name === "Mascots / Dining Scene" ? MOBILE_DINING : [layer]
      )
    : SPONSORS_DESKTOP.filter(
        (layer) => layer.name !== "Mascot / Nugget on Bike"
      );
  const road = mobile ? MOBILE_ROAD_LAYERS : DESKTOP_ROAD_LAYERS;
  const shadow = road.find(
    (layer) => layer.name === "moped and nugget shadow"
  )!;
  const centerline = road.find((layer) => layer.name === "Vector 4643")!;
  return (
    <div
      className={`market-scene sponsors-scene ${mobile ? "market-mobile" : "market-desktop"}`}
      style={{ aspectRatio: `${width}/${height}` }}
    >
      <SectionArt
        layers={artwork
          .filter(
            (layer) =>
              layer.name !== "Team / Portrait Row" &&
              layer.name !== "Fireworks / Illustration"
          )
          .flatMap((layer) =>
            layer.name === "Footer / Road"
              ? road.filter((part) => part !== shadow && part !== centerline)
              : [layer]
          )}
        width={width}
        height={height}
      />
      <div className="footer-fireworks" aria-hidden="true">
        <SectionArt
          layers={artwork.filter(
            (layer) => layer.name === "Fireworks / Illustration"
          )}
          width={width}
          height={height}
        />
      </div>
      <div className="footer-team-heading-art" aria-hidden="true">
        <SectionArt
          layers={[TEAM_HEADINGS[mobile ? 1 : 0]]}
          width={width}
          height={height}
        />
      </div>
      <div className="rider-loop" aria-hidden="true">
        <SectionArt layers={[shadow]} width={width} height={height} />
      </div>
      <SectionArt layers={[centerline]} width={width} height={height} />
      <FooterTeam
        style={
          mobile
            ? box(0, 2379.435546875, 402, 38.48500061035156)
            : box(0, 4006, 1512, 86)
        }
      />
      <div className="rider-loop rider-body" aria-hidden="true">
        {riderParts.map((part) => (
          <div
            key={part.src}
            className={part.name === "wheel" ? "rider-wheel" : "contents"}
          >
            <SectionArt layers={[part]} width={width} height={height} />
          </div>
        ))}
      </div>
      <h2
        className="market-heading"
        style={mobile ? box(70, 117, 263, 51) : box(343, 322, 826, 78)}
      >
        Sponsors
      </h2>
      <div
        className="sponsor-introduction"
        style={mobile ? box(70, 180, 263, 169) : box(343, 425, 826, 169)}
      >
        <p>
          {mobile ? (
            <>
              nwHacks is more than just a<br />
              hackathon; it&apos;s a place that supports
              <br />
              and fosters a community for the next
              <br />
              generation of tech leaders.
            </>
          ) : (
            INTRO
          )}
        </p>
        <p>
          {mobile ? (
            <>
              If you&apos;re interested in collaborating
              <br />
              with us or speaking at one of our
              <br />
              events, please reach out at
              <br />
            </>
          ) : (
            <>
              If you&apos;re interested in collaborating with us or speaking at
              one of our events, please reach
              <br />
              out at{" "}
            </>
          )}
          <a href="mailto:sponsorship@nwplus.io">sponsorship@nwplus.io</a>.
        </p>
      </div>
      <div
        className="sponsor-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured sponsors"
        style={
          mobile ? box(8, 417, 386.837, 254.16) : box(327, 590, 858.2, 563.856)
        }
      >
        {current ? (
          <div className="sponsor-feature">
            {current.linkUrl ? (
              <a
                className="sponsor-feature-logo"
                href={current.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${current.name.trim()}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={current.logoUrl!} alt={current.name.trim()} />
              </a>
            ) : (
              <div className="sponsor-feature-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={current.logoUrl!} alt={current.name.trim()} />
              </div>
            )}
            <p className="sponsor-feature-blurb">{current.blurb!.trim()}</p>
          </div>
        ) : (
          <div className="sponsor-feature">
            <p className="sponsor-feature-thanks">
              Thank you to all of our sponsors for making nwHacks possible!
            </p>
          </div>
        )}
        {slide > 0 && arrow(true)}
        {slide < bowlSlide && arrow(false)}
        <div className="sponsor-dots">
          {Array.from({ length: slideCount }, (_, index) => {
            const bowl = index === bowlSlide;
            return (
              <button
                key={index}
                className={cn(
                  slide === index && "active",
                  bowl && "sponsor-dot-bowl"
                )}
                type="button"
                aria-label={
                  bowl
                    ? "Show the last slide"
                    : `Show ${featured[index].name.trim()}`
                }
                aria-pressed={slide === index}
                onClick={(event) => selectSlide(index, event.currentTarget)}
              >
                {/* The last dot is a little bowl: what's on that slide. */}
                {bowl && (
                  <>
                    <svg viewBox="0 0 12 10" aria-hidden="true">
                      <path d="M7.2 3.6 11.4.4M5.6 3.6 9.6.9" />
                      <path d="M.6 4.4h10.8a5.4 5.4 0 0 1-10.8 0Z" />
                    </svg>
                    <EggSparkle
                      food="laksa"
                      x={70}
                      y={-60}
                      size={mobile ? 2 : 0.8}
                    />
                  </>
                )}
              </button>
            );
          })}
        </div>
        <span className="sr-only" aria-live="polite">
          {current
            ? `Featured sponsor ${slide + 1} of ${featured.length}: ${current.name.trim()}`
            : "Thank you to all of our sponsors"}
        </span>
      </div>
      <SponsorWall sponsors={sponsors} />
      <footer
        className="scene-footer"
        style={mobile ? box(0, 1508, 402, 942) : box(0, 2750, 1512, 1389)}
      >
        <FooterContact />
        <h2 className="sr-only">Meet the minds behind nwHacks</h2>
        <div className="footer-copyright">
          <p>Copyright © nwHacks 2027</p>
          <a
            className="footer-status-link"
            href="https://status.nwplus.io"
            target="_blank"
            rel="noopener noreferrer"
          >
            System Status
          </a>
        </div>
      </footer>
    </div>
  );
}

/** Lantern sponsors and illustrated footer, matching both supplied layouts. */
export default function SponsorsFooter({
  sponsors,
}: {
  sponsors: PublicSponsor[];
}) {
  return (
    <section
      id="sponsors"
      className="sponsors-wrapper"
      aria-label="Sponsors and footer"
      data-motion-scope
    >
      <span id="contact" className="contact-anchor" aria-hidden="true" />
      <ResponsiveScene
        desktop={<SponsorsScene mobile={false} sponsors={sponsors} />}
        mobile={<SponsorsScene mobile sponsors={sponsors} />}
      />
    </section>
  );
}
