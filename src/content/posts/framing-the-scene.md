---
title: Framing the scene - what happens past 1200px
description: How I solved the ultrawide viewport problem by treating a decorative background as a literal framed diorama.
date: 2026-04-15
tags: [css, design, building]
image: /images/posts/frame-normal.webp
imageAlt: marsh.city at a standard viewport - foliage scene filling the screen
---

This site has a fixed background scene - foliage, animated stars, fireflies drifting through a forest palette. It looks good on a laptop. On a 3440px ultrawide monitor, it fell apart.

![marsh.city at a standard viewport width - the scene fills the screen naturally](/images/posts/frame-normal.webp)

The obvious fix is `max-width` on the content. I already had that. But the fixed visual layer - the foliage image, the star canvas, the firefly DOM elements - filled the full viewport. The foliage image scaled up until it was a blurry green smear. The stars spread out thin. The fireflies wandered into dead space on either side of the content column.

## The instinct that didn't work

The first thought was to let the visuals scale with the viewport. But decorative backgrounds have a natural density. A star field that reads as "night sky" at 1200px reads as "seven dots on a dark rectangle" at 3400px. The foliage image had a maximum resolution it could cover before the mask started looking soft.

The visual layer needed a hard cap. But black bars on the sides of a personal site would look like a projector that hasn't been adjusted.

## A picture frame

![On an ultrawide monitor, the decorative frame contains the scene - dark green with hatched texture and an inward shadow](/images/posts/frame-ultrawide.webp)

The solution I landed on was to treat the capped visual layer as a literal framed scene. Beyond 1200px, the side margins become a decorative frame, dark green with a diagonal hatch texture. There's a bright rim where the frame meets the scene, and an inward-cast shadow for depth. The whole thing reads as a recessed window into the forest.

The implementation is a single `div.stage-frame` with two pseudo-elements - one for each side. The frame width is calculated from CSS custom properties:

```css
--stage-max: 1200px;
--stage-inset: max(0px, calc((100vw - var(--stage-max)) / 2));
```

On viewports under 1200px, `--stage-inset` resolves to zero and the frame elements have zero width, so there's no media query.

The hatch texture is a repeating-linear-gradient at a diagonal. The rim is a 3px strip of brighter green. The depth shadow is a box-shadow cast inward from the stage-facing edge. Light mode gets a warm forest green, dark mode drops to near-black with a dimmer rim.

## Everything else had to respect the boundary

The frame itself was simple. Most of the work was making every other fixed-position element aware of the stage bounds.

The foliage container got `left: var(--stage-inset)` and `width: var(--stage-width)` instead of spanning the full viewport. The star canvas got the same treatment. These were straightforward swaps.

Fireflies were trickier. They're DOM elements with JavaScript-driven animation - they spawn at random positions and drift on sine curves. On an ultrawide viewport, they'd wander right off into the frame like they owned the place. I added a soft wall in the render loop - if a firefly's computed position drifts past the stage boundary, its flee velocity gets clamped and dampened inward. The bounce is soft enough that you never notice them hitting an invisible wall.

The spawn function got the same awareness - new fireflies only appear within the stage width, offset by `--stage-inset` converted to a pixel value in JS.

## A side effect I didn't expect

Constraining the visual layer to 1200px improved the resize behavior. Previously, the star canvas picked new random positions for every star on each resize event, so the whole constellation shuffled when you dragged a window edge. Now the resize handler rescales the existing positions proportionally, and the stars slide smoothly during a drag instead of flickering. That fix would have been worth doing on its own, but I only noticed it because the frame work forced me to reason about boundary behavior.

## The tradeoff

The frame adds one DOM element and about 60 lines of CSS. It's invisible to anyone on a viewport under 1200px, which is most visitors. That's a fair amount of thought for a narrow use case, but I stare at this site on an ultrawide daily, so it earned the effort.
