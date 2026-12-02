"use client";

import { useCollectFood, useHasFood } from "@/components/food-collection";
import { EggSparkle } from "@/components/food-egg";
import { SELECTED_LAYERS } from "@/components/market-art/selected-projects";
import { ResponsiveScene } from "@/components/responsive-scene";
import { sceneBox, SectionArt } from "@/components/section-art";
import { PAST_PROJECTS } from "@/constants/past-projects";
import { PROJECT_DESKTOP, PROJECT_MOBILE } from "@/constants/section-art";

import { Fragment, useRef, useState } from "react";

import "./market-sections.css";

/** A mango that pops up out of the centre fruit now and then (the mango
 * sticky rice easter egg): up in the pile, a quarter of the way
 * across it on desktop, and on the big mango's crown on phones. Its centre
 * and width in design px. */
const MANGO_POP = {
  desktop: { x: 434, y: 388, width: 57 },
  mobile: { x: 302, y: 652, width: 42.4 },
} as const;
/** The mango art's height over its width. */
const MANGO_ASPECT = 132 / 152;

function ProjectScene({ mobile }: { mobile: boolean }) {
  const collectFood = useCollectFood();
  // Once its food is on the tray, the mango has done its job as a hint.
  const hasMango = useHasFood("mango-sticky-rice");
  const [selected, setSelected] = useState<number | null>(null);
  const selectionRequest = useRef(0);
  const selectProject = async (index: number) => {
    const request = ++selectionRequest.current;
    const next = selected === index ? null : index;
    const state = ["red", "duck", "braille"][index];
    const sources = mobile
      ? [
          next === null
            ? "/assets/past-projects/mobile/13-fruits.svg"
            : `/assets/past-projects/mobile/fruit-selection-${index}.svg`,
        ]
      : [
          ...PROJECT_DESKTOP.map((layer) => layer.src),
          `/assets/past-projects/desktop/selected-${state}-tags.svg`,
          `/assets/past-projects/desktop/selected-${state}-fruits.svg`,
          ...SELECTED_LAYERS.map((layer) => layer.src),
        ];
    await Promise.all(
      sources.map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
      })
    ).catch(() => undefined);
    if (request === selectionRequest.current) setSelected(next);
  };
  const width = mobile ? 402 : 1512;
  const height = mobile ? 874 : 982;
  const project = selected === null ? null : PAST_PROJECTS[selected];
  const box = (x: number, y: number, w: number, h: number) =>
    sceneBox(x, y, w, h, width, height);
  const layout = project?.[mobile ? "mobile" : "desktop"];
  const selectedArt =
    selected === 0
      ? [SELECTED_LAYERS[0], SELECTED_LAYERS[1]]
      : selected === 1
        ? [SELECTED_LAYERS[3]]
        : [SELECTED_LAYERS[2]];
  const mango = MANGO_POP[mobile ? "mobile" : "desktop"];
  const mangoHeight = mango.width * MANGO_ASPECT;
  const targets = mobile
    ? [
        [36, 492, 121, 261],
        [234, 661, 119, 92],
        [153, 661, 81, 92],
      ]
    : [
        [149, 273, 249, 288],
        [381, 335, 213, 207],
        [590, 327, 236, 210],
      ];
  return (
    <div
      className={`market-scene project-scene ${mobile ? "market-mobile" : "market-desktop"}`}
      style={{ aspectRatio: `${width}/${height}` }}
    >
      <SectionArt
        layers={
          mobile
            ? PROJECT_MOBILE.filter(
                (layer) => !project || layer.name !== "labels"
              ).map((layer) =>
                project && layer.name === "fruits"
                  ? {
                      ...layer,
                      src: `/assets/past-projects/mobile/fruit-selection-${selected}.svg`,
                    }
                  : layer
              )
            : PROJECT_DESKTOP.map((layer) => {
                if (selected === null) return layer;
                const state = ["red", "duck", "braille"][selected];
                const activeFruit = [
                  "Left Fruits",
                  "Centre fruit",
                  "Right Fruits",
                ][selected];
                return layer.name === "Tags" || layer.name === activeFruit
                  ? {
                      ...layer,
                      src: `/assets/past-projects/desktop/selected-${state}-${layer.name === "Tags" ? "tags" : "fruits"}.svg`,
                    }
                  : layer;
              })
        }
        width={width}
        height={height}
      />
      <h2
        className="market-heading"
        style={mobile ? box(61, 34, 263, 51) : box(608, 95, 296, 51)}
      >
        Past Projects
      </h2>
      {targets.map(([x, y, w, h], index) => (
        <Fragment key={PAST_PROJECTS[index].name}>
          <button
            type="button"
            className="fruit-target"
            style={box(x, y, w, h)}
            aria-label={`View ${PAST_PROJECTS[index].name}`}
            aria-pressed={selected === index}
            onClick={(event) => {
              void selectProject(index);
              if (index === 1)
                collectFood("mango-sticky-rice", event.currentTarget);
            }}
          >
            {index === 1 && (
              <EggSparkle
                food="mango-sticky-rice"
                x={mobile ? 46 : 40}
                y={mobile ? 4 : 8}
                size={mobile ? 2.8 : 1.1}
              />
            )}
          </button>
          {/* Right after its target, so hovering the target lifts it. */}
          {index === 1 && selected !== 1 && !hasMango && (
            <span
              className="mango-pop"
              style={box(
                mango.x - mango.width / 2,
                mango.y - mangoHeight / 2,
                mango.width,
                mangoHeight
              )}
              aria-hidden="true"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/past-projects/mango@2x.webp"
                srcSet="/assets/past-projects/mango@2x.webp 2x, /assets/past-projects/mango@3x.webp 3x"
                alt=""
                draggable={false}
              />
            </span>
          )}
        </Fragment>
      ))}
      {project && !mobile && (
        <SectionArt layers={selectedArt} width={width} height={height} />
      )}
      <div aria-live="polite" aria-atomic="true">
        {project ? (
          <div
            className="project-panel"
            style={box(
              layout!.x,
              layout!.y,
              241,
              87 + layout!.descriptionHeight + layout!.awardHeight
            )}
          >
            <h3>{project.name}</h3>
            <p
              style={{
                minHeight: `${(layout!.descriptionHeight / width) * 100}cqw`,
              }}
            >
              {project.description}
            </p>
            <p
              className="project-award"
              style={{ minHeight: `${(layout!.awardHeight / width) * 100}cqw` }}
            >
              {mobile ? project.mobileAward : project.award}
            </p>
            <a
              className="project-link"
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Learn more<span className="sr-only"> about {project.name}</span>
            </a>
          </div>
        ) : (
          <p
            className="project-detail project-prompt"
            style={
              mobile ? box(100, 308, 201, 42.289) : box(1068, 496, 240, 42)
            }
          >
            {mobile
              ? "Tap on a fruit to see their corresponding project!"
              : "Select a fruit at their stands to check out a project!"}
          </p>
        )}
      </div>
    </div>
  );
}

/** Interactive fruit selectors with distinct desktop and phone compositions. */
export default function PastProjects() {
  return (
    <section id="past-projects" aria-label="Past Projects">
      <ResponsiveScene
        desktop={<ProjectScene mobile={false} />}
        mobile={<ProjectScene mobile />}
      />
    </section>
  );
}
