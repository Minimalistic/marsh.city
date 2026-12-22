---
title: RadioGrid
description: Internet radio designed for older adults and people with disabilities - zero-dependency, single-file, built with accessibility first, on tablets at a nonprofit for people to try.
status: shipped
repo: https://github.com/Marshworks-dev/RadioGrid
url: https://radio.marshworks.dev/
tags: [vanilla-js, accessibility, html5, pwa, kiosk]
started: 2026-03-01
updated: 2026-12-21
image: /images/radiogridxl/page/grid.webp
imageAlt: RadioGrid - two large station buttons filling a dark screen
hideTagline: true
---

RadioGrid is an internet radio app built for older adults and people with disabilities. Big buttons, no account, no ads, and stations that play before you set anything up. I built it as a single HTML file with no dependencies and no backend, and it's set up on tablets at the nonprofit where I'm the Director of Technology, for people who just want to listen to something without fighting the interface.

## The interface

![RadioGrid: two large station buttons filling a dark screen](/images/radiogridxl/page/grid.webp)

Big buttons, one per station. Tap a station to play it, and tap Stop to stop it. The default dark theme keeps the focus on the station buttons - each one gets an emoji icon, a color, and a subtitle. The layout measures available viewport space and calculates button sizing dynamically, filling the screen whether there's one station or eight.

![Five stations in a grid, each with its own emoji and color, three on top and two below](/images/radiogridxl/page/grid-full.webp)

Add more stations and the layout shifts to a grid: two columns on an upright phone, up to four on a wide screen. On an upright screen with five or seven stations, the first one spans the top row. Each station gets its own color from eight palettes. No media query breakpoints - the grid math is pure viewport calculation.

![RadioGrid on a phone: two stations stacked to fill a narrow screen](/images/radiogridxl/page/phone.webp)

## Playback and controls

![A station playing: a yellow ring and speaker mark on its button, Advanced controls, and a sleep timer counting down](/images/radiogridxl/page/now-playing.webp)

When a station is playing, the interface shifts - the active button highlights, a connection dot in the header turns green, and the transport bar lights up. Every control has one job: a station button only plays its station, and Stop only stops it. Tap the playing station again and it keeps playing while Stop lights up for a moment, so a shaky or repeated tap never silences the radio. There are two control modes. Simple gives you a single Stop button. Advanced adds a sleep timer, and for recordings Pause, Back 15 and Skip 30. Live radio gets Stop alone, because pausing a live stream only ever meant reconnecting to it later. The transport icons are inline SVG rather than unicode glyphs, so iOS can't swap in its own skeuomorphic emoji versions. Wake Lock keeps the screen on during playback. Auto-retry handles dropped connections with up to four attempts before showing an error.

## Technician settings

![The settings panel: the station list, buttons to browse for stations or add one by address, and Apply & Close at the bottom](/images/radiogridxl/page/settings.webp)

A new radio shows a Settings button. Once the radio is set up, you can hide the button and set a PIN. With the button hidden, five taps on the logo opens the settings panel, and no one's found it by accident yet. A technician can configure everything without exposing that complexity to the end user - theme, text size, volume cap, control mode, accessibility features, and the station list itself. Lockout escalates after failed PIN attempts.

## Stream browser

![The station browser: shelves of hand-picked stations, or a search of the Radio Browser directory](/images/radiogridxl/page/stream-browser.webp)

The stream browser opens on shelves of stations I picked: Calm & easy, Oldies, Classical, Jazz, Country & gospel, News & talk, and Sleep. A script plays every one of them before each release. Past the shelves, it searches the Radio Browser API by name, country, state or region, and mood: Relaxing, Upbeat, Oldies, Classical, Jazz, Country, News & talk, Sports or Faith. Preview a station before adding it. A station arrives with a short name, an icon for its kind of music, a one-line description and a color no other station has, and any of them can be changed.

## Accessibility

![High Contrast Dark at the largest text size: black buttons with white edges, the playing station solid yellow](/images/radiogridxl/page/high-contrast.webp)

I designed for older adults and people with disabilities from the start, and it shaped the architecture:

- Eight color palettes held to WCAG AA contrast in every state, checked by a test that reads the colors straight from the app
- A High Contrast theme (shown above) held to AAA: black, white and yellow, text at 7:1, and a playing station filled solid yellow. The Low Vision preset uses it
- MonoRadio, a quieter greyscale theme, and Night, dim amber with no blue for a bedside radio
- Full screen reader support - ARIA roles, labels, and live regions throughout
- Optional text-to-speech that announces playback actions via the Web Speech API
- Audio chimes on start/stop using Web Audio API oscillators
- Haptic feedback on Android
- Keyboard navigation with focus trapping in overlays
- An "Ultra" size mode that scales with viewport dimensions for low vision users
- Simple and Advanced transport modes to control cognitive load

## How it's built

One HTML file. More than 9,000 lines of vanilla HTML, CSS, and JavaScript. Not how anyone would recommend structuring an app, but the constraints justified it. Zero external dependencies. Copy the file to a device, open it in a browser, it works.

A profile system supports branded variants - a build script swaps in custom station lists, logos, and PINs for different deployments. The Lighthouse Center deployment runs as a Docker container. There's also an Android APK build path using Gradle.

<div id="radiogrid-deploy" class="mermaid-animated" role="img" data-animate-order="A,B,C,D,E,F,G" aria-label="RadioGrid deployment pipeline: a single HTML source file and a profile config feed into a build script, producing a branded HTML file that deploys to Docker, Android APK, or as a local file.">

```mermaid
flowchart TD
  A[RadioGridXL.html · single source] --> C[Build script]
  B[Profile config · stations · logo · PIN] --> C
  C --> D[Branded HTML]
  D --> E[Docker container]
  D --> F[Android APK]
  D --> G[Local file]
```

</div>

## Updates

### 2026-12-21
Released v7.28.2: Jazz 88 KBEM plays again. The station moved its stream to a new address, and a radio that already had it saved switches over by itself.

### 2026-12-16
Released v7.28.0: a new radio offers to set itself up. A bar above the stations says "Set up this radio", and the stations keep playing under it. Three short steps follow: pick stations from the shelves, pick a look, then hide the Settings button or set a PIN. Each step can be skipped, and "Not now" puts the bar away for good; Settings has "Run setup again". The buttons in Settings are blue now too, where on the light theme they were a brown.

### 2026-11-30
RadioGrid is on Google Play for Android, listed as [RadioGrid: Big Button Radio](https://play.google.com/store/apps/details?id=dev.marshworks.radiogrid).

[The guide](/projects/radiogridxl/guide/) has a new section on pinning the radio to a tablet's screen, so the listener can't leave it by accident.

### 2026-11-25
Released v7.27.0: RadioGrid has a privacy policy now, at radio.marshworks.dev/privacy. It spells out what stays on the device (everything you set up) and the little that leaves it: the station you play connects to that station's server, and a station search goes to the Radio Browser directory. Feedback has its own email address too: radio@marshworks.dev. The browser tab's icon also sits on the app icon's dark background in every theme.

### 2026-11-24
Released v7.26.0: each control has one job now. Tapping a station plays it, and Stop stops it. A second tap on the playing station used to pause it, and that's the tap people make by accident, with a shaky hand or while a station takes a few seconds to start. Now the station keeps playing and Stop lights up for a moment to show where off is. A station cut off by a phone call says "Tap to play", and one tap brings it back. Recordings still pause in Advanced mode, and carry on from where they stopped.

### 2026-11-23
Released v7.25.0: RadioGrid has its own address now, radio.marshworks.dev. A browser keeps each address's saved stations apart, so a radio set up at marsh.city/radio shows where it went and stops playing; Export Backup there and Import Backup at the new address carry its stations across.

### 2026-11-14
Released v7.24.0: the app is now called RadioGrid, the same name as its code on GitHub. A radio still showing the old name, RadioGridXL, switches to the new one, and its stations, settings and links all stay as they were.

### 2026-11-12
Released v7.23.0. A new radio now shows a Settings button in the top corner, so setting one up no longer starts with five secret taps on the logo. Once it's set up, you can hide the button so the listener can't open settings by mistake. Before it hides, the radio has you practise the way back in: five quick taps on the logo. A radio you've already set up doesn't change: its settings stay behind the logo until you turn the switch on. The guide has a new section on hiding the button.

### 2026-11-09
Released v7.22.0, with two new switches in Settings for whoever sets a radio up. Allow pinch to zoom, under Look, lets someone who zooms in to read pinch the stations bigger. It's off unless you turn it on. Show a Settings button, under Setup, puts a Settings button in the top corner for people setting up their own radio by switch, voice or screen reader, where five quick taps on the logo are hard. It still asks for the PIN, so set one if the listener shouldn't change things. On phones, a recording's controls get a second row, so Back, Pause, Stop and Skip share one line with Sleep below. VoiceOver reads the connection status without saying "empty", opening Settings puts focus on its title, and the volume slider always says its current value.

### 2026-11-08
Released v7.21.0, so a station can be played by saying its name. With Voice Control, "Tap Jazz 88" now plays Jazz 88. Each station button used to carry extra words in its hidden name, like "Play" and its description, which nobody would say out loud. Now the name is just the station, and VoiceOver reads the description after it. Numbers still work for every button and stay the first suggestion in the guide.

Released v7.20.0, which makes the radio easier to run by voice. The skip and sleep buttons now show a word under their icons (Back 15, Skip 30 and Sleep), and both close buttons say Close, so someone using Voice Control on an iPhone, iPad or Mac can say what they see. The guide has a new section on using the radio by voice. It starts with numbers, which work for every button whatever a station is called. Settings warns when two stations share a name or a station is named like a button. In High Contrast light, the guide's close button had turned invisible, and it shows again.

### 2026-11-07
Released v7.19.0. Settings now close themselves when they're left alone. After three minutes with no tap, the radio asks "Still setting up?", and if nobody answers it goes back to the stations, so whoever set it up can walk away without leaving the listener stuck in settings. The feedback card now shows its web address and email as plain text, so a stray tap on the radio can't open a website or an email app. The Stop label in the Dark theme is a touch lighter and easier to read.

### 2026-11-06
Released v7.18.0. Settings now has a "Have feedback?" card with a code you scan with your phone. It opens a short page with an Email us button, so whoever set up a radio can tell me what confused them, even when the radio's own device can't send email.

### 2026-11-05
Released v7.17.0, a reorganised settings panel: four groups (Stations, Look, Sound and controls, Setup), one tappable row per station, switches for voice and tones, theme swatches that look like station buttons, and an Apply button pinned to the bottom. Every saved setup loads exactly as before. Pausing live radio now lets go of the stream and resuming reconnects at the live point, which fixes stations getting stuck on iPhone after a quick pause and play.

Released v7.16.0 after walking every setting on a simulated iPhone, an iPhone SE and an iPad, and fixing the thirty things that tripped me up. A thick ring now marks the playing station, Pause and Stop have labels, the sleep timer gained 60 minutes and a Cancel button, Apply refuses a broken station address, and removing a station offers Undo. Haptics only ever worked on Android, so on iPhone and iPad that setting is greyed out with the reason.

### 2026-10-28
Released v7.15.3. Add station opens on its title with the keyboard down, so on a phone you see the shelves first and tap the search box when you want it.

### 2026-10-26
Fourteen releases in one day, v7.7.0 through v7.15.2. The ones that matter:

- High Contrast, held to AAA with the playing station solid yellow, and Night, dim amber with no blue for a bedside radio
- A new logo that follows the theme
- A station browser that opens on six hand-picked shelves, with state and region search and mood chips
- Added stations arrive with an icon, a cleaned-up name, a plain description and a color of their own
- A whole-app audit: a paused or stopped radio stays silent through Wi-Fi drops and relaunches, so nothing comes back on its own at night

Smaller fixes covered the iPhone notch, a hint when you tap a station in Preview, and a fade-in that kept climbing through a pause. The screenshots on this page now come from the app itself, retaken with each release.

### 2026-10-20
Added a how-to guide (v7.6.0). Its steps run as tests against the real app, so a change that breaks a step fails the build.

### 2026-05-29
Synced the live demo to v7.5.5: the Pause/Stop split in Advanced mode, inline SVG transport icons, and a re-centered home-screen icon.

### 2026-05-28
Updated the live demo to v7.5.1. It's now an installable PWA with lock-screen controls, auto-resume, offline caching, settings backup, accessibility presets and per-station loudness leveling. The demo moved from `/radio.html` to `/radio/` to keep the service worker scoped.

### 2026-04-26
Shipped and deployed.
