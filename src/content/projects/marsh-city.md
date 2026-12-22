---
title: marsh.city
description: A personal site where adding content is a conversation, not a CMS.
status: shipped
repo: https://github.com/Minimalistic/marsh.city
url: https://marsh.city
tags: [astro, markdown, github-actions]
started: 2026-03-01
updated: 2026-11-17
---

I needed a central place to point people, with a current resume, pages for the projects I'm building, and posts when something's worth writing about. Most personal sites launch polished and then go stale, because updating them feels like work on top of work.

So I update this one by talking. I describe a change to Claude Code in the terminal and it edits the Markdown. I review what comes back and decide what ships.

## How it's built

The site is static, built with Astro. Each project, post and playground item is one Markdown file with frontmatter, sorted into folders by type. A push to `main` builds plain HTML, tests it, and deploys it to GitHub Pages with GitHub Actions.

The frontend is vanilla JS, with no framework and no build step beyond Astro's. Mermaid diagrams render in the browser when a page needs them, and images open in a lightbox with pinch-to-zoom. Cmd+K opens a command palette that jumps to most pages.

Page counts are anonymous, with no cookies. The [privacy page](/privacy/) says exactly what's counted.

## Keeping it current

The site doubles as a journal. At the start of a session, Claude Code checks recent GitHub activity across my projects and offers to update a project page or draft a post. I talk through what happened, and the relevant pages get updated in the same conversation.

## The forest

The palette is monstera and forest: cream and deep greens in light mode, dark canopy tones at night. Headings are in Lora and body text is in Inter.

Behind the pages is a painted forest scene built from layers. Dark mode adds a starfield with occasional shooting stars, and fireflies that drift and scatter from the cursor. View background, in the menu, hides the page so you can look at the scene on its own.

There's also optional sound, off until you turn it on: wind and birdsong by day, a breeze and crickets at night. The birds are northern Minnesota species, synthesized in the browser from spectrogram measurements, and which ones are around follows the month.

## Updates

### 2026-11-17
The site got an accessibility pass. Some of the fixes came from what a VoiceOver walk of three pages on a Mac turned up. The buttons on project pages and the code blocks have better contrast in light mode, and on the project and post cards only the title is a link now. The [resume](/resume/) downloads as a two-page PDF tagged for screen readers.

### 2026-11-06
Added a [privacy page](/privacy/) that says what the site's anonymous page counts include.

### 2026-10-20
Added a View background option to the menu. Project pages can also carry a how-to guide, starting with [RadioGrid's](/projects/radiogridxl/guide/).

### 2026-09-28
The daytime birds are now northern Minnesota species, and which ones you hear follows the month. At night the owl is joined, rarely, by a distant loon.

### 2026-09-27
The menu button is touch-sized on phones now, and every item in it is a comfortable tap target. The site also has optional ambient sound, off until you turn it on in the menu: wind and birdsong by day, a soft breeze and sparse crickets at night, crossfading with the theme. It's all synthesized live in the browser with Web Audio, so there are no audio files, and the sound code only downloads for people who switch it on.
