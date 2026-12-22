---
title: PetFeedr
description: A Raspberry Pi pet feeder I built for my two cats after the store-bought one wasn't cutting it.
status: shipped
repo: https://github.com/Marshworks-dev/PetFeedr
tags: [python, raspberry-pi, iot, flask, pwa]
started: 2025-06-01
updated: 2026-12-16
image: /images/petfeedr/dashboard-dark.webp
imageAlt: PetFeedr dashboard in dark mode
---

I have two ragdoll cats - Frida and Charlie - and the store-bought feeder wasn't cutting it.

| | Store-bought | PetFeedr |
|---|---|---|
| **Power** | 4x D batteries | USB-powered Pi |
| **Capacity** | Small hopper, frequent refills | Custom hopper size |
| **Stability** | Lightweight, cats knocked it over | Heavy, secured base |
| **Lid** | Popped open on impact, food everywhere | Locking lid |
| **Programming** | Tiny LCD, bad button ergonomics | Web interface from any device |
| **Schedule** | Fixed times only | Randomization mode (±30 min) |

So I built one on a Raspberry Pi, with a web interface and its own deploy script. It's admittedly a lot of engineering for two cats, but it's been running reliably.

<div class="media-thumb">
<video src="/images/petfeedr/petfeedr-demo.webm" autoplay loop muted playsinline alt="PetFeedr demo showing dashboard, manual feeding, settings panel, and dark mode toggle"></video>
</div>

## What it does

You set the feeding times and pick a small, medium or large portion for each one. An optional randomization mode shifts each feeding by up to 30 minutes daily so the cats don't learn the exact schedule. (They figured out the general window anyway.)

The dashboard shows today's feedings on a timeline, and how much went out on each of the last seven days. There's a manual feed button for anything off schedule. It's a PWA, so it installs like an app.

![PetFeedr dashboard in dark mode](/images/petfeedr/dashboard-dark.webp)

The video and screenshots on this page are from before the November 2026 redesign. The layout and portion sizes have changed since.

## How it works

<div id="petfeedr-diagram" class="mermaid-animated" data-animate-order="A,B,C,D,E,F">

```mermaid
flowchart TD
  A[Schedule engine] --> B{Feed?}
  B -->|No| F[Sleep + retry]
  F -.-> A
  B -->|Yes| C[Wheel swings back]
  C --> D[Wheel swings forward]
  D --> E[Log portion + timestamp]
```

</div>

Python and Flask on a Raspberry Pi drive a NEMA 17 stepper motor through a DRV8825 driver, with microstepping to keep it quiet. The motor turns a paddle wheel, which swings back and then forward to drop about 1/3 cup. A small is one swing, a medium is two and a large is three. That motion came out of a bench session of 36 weighed runs, which showed that the back swing is what makes a portion repeatable.

![PetFeedr settings sidebar showing feeding time configuration with portion sizes and randomization toggle](/images/petfeedr/settings.webp)

The scheduler runs as a systemd service that restarts itself if it fails, and the deploy script takes a backup before each update. On a computer without the Pi's GPIO pins, PetFeedr switches to a simulation mode, so the web interface works on any machine during development.

## Updates

### 2026-12-16
Portions are now whole swings of the paddle wheel, about 1/3 cup each. I also slowed the motor for more torque and added an Unjam button for when a piece of kibble gets wedged in the wheel.

### 2026-12-13
One notification each morning sums up the last day's meals, with a reel of the feeding clips.

### 2026-11-26
I can scrub back through earlier pictures from the bowl camera.

### 2026-11-15
Redesigned the dashboard. The hopper at the top shows how full it is, and tapping it opens the feed controls. A bowl camera also saves a short clip around each feeding.

### 2026-04-26
V1 has been running reliably for about two years. I'm exploring a v2 focused on simplifying the design, reducing cost, and improving the aesthetics.
