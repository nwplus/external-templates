import { cn } from "@/lib/utils";

import type { CSSProperties, ReactNode } from "react";

type SlabButtonProps = {
  /** Background of the button face (any CSS background). */
  face: string;
  /** Background of the darker slab peeking out underneath. */
  slab: string;
  /** Text colour. */
  ink?: string;
  /** Leave empty for a placeholder that isn't a link yet. */
  href?: string;
  /** Open in a new tab (for links off the site). */
  external?: boolean;
  /** Makes the slab an in-page button instead of a link. */
  onClick?: () => void;
  /** Accessible label when the button acts on the page. */
  "aria-label"?: string;
  className?: string;
  children: ReactNode;
};

/**
 * The design's raised button: a face sitting on a darker slab a few px lower.
 * Everything is em-based (20px type in Figma), so size it with a font-size on
 * `className`. On hover the face sinks a little towards the slab.
 *
 * With an `href` it is a link; with an `onClick` it is an in-page button;
 * with neither it is a non-interactive placeholder.
 */
export const SlabButton = ({
  face,
  slab,
  ink = "#ffffff",
  href,
  external = false,
  onClick,
  className,
  children,
  "aria-label": ariaLabel,
}: SlabButtonProps) => {
  const interactive = Boolean(href || onClick);
  const style = {
    "--face": face,
    "--slab": slab,
    "--ink": ink,
  } as CSSProperties;
  const shell = cn(
    "group relative inline-block shrink-0 pb-[0.188em] font-bold whitespace-nowrap text-(--ink)",
    interactive
      ? "cursor-pointer focus-visible:rounded-[0.5em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lamp"
      : "cursor-default",
    className
  );

  const inner = (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-[0.188em] bottom-0 rounded-[0.5em] [background:var(--slab)]"
      />
      <span className="relative flex h-[2.2075em] items-center justify-center rounded-[0.5em] [background:var(--face)] px-[0.8em] leading-[0.98] tracking-[-0.017em] transition-transform duration-150 group-hover:translate-y-[0.08em] group-active:translate-y-[0.188em]">
        {children}
      </span>
    </>
  );

  if (onClick && !href) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        style={style}
        className={shell}
      >
        {inner}
      </button>
    );
  }

  return (
    <a
      href={href || undefined}
      aria-disabled={href ? undefined : true}
      {...(href && external ? { target: "_blank", rel: "noreferrer" } : {})}
      style={style}
      className={shell}
    >
      {inner}
    </a>
  );
};
