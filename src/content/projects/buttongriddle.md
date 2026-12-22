---
title: ButtonGriddle
description: Choice boards for a tablet that help someone choose, understand and take part in everyday activities.
status: wip
tags: [vanilla-js, pwa, indexeddb, assistive-tech]
started: 2026-07-16
updated: 2026-10-27
image: /images/buttongriddle/meals-board.webp
imageAlt: ButtonGriddle Meals board - a 4x2 grid of colored choice buttons with a Check button
hideTagline: true
---

ButtonGriddle turns a tablet into a set of choice boards, one for each context, like meals, activities or clothing. Each button is a photo and a phrase, and tapping it speaks the phrase aloud. It's an early prototype, in development, and the web version is no longer available.

![The Meals board - a grid of colored choice buttons; tapping one speaks it aloud](/images/buttongriddle/meals-board.webp)

It supports communication, but it isn't an AAC or speech-generating app. The goal is easier participation: fewer spoken directions to process, clearer choices, and less guessing on both sides. A Yes / No / Not sure check screen helps staff confirm understanding in the moment.

![The Yes / No / Not sure check screen - three large buttons staff use to confirm understanding](/images/buttongriddle/check-screen.webp)

## Setting up the boards

Whoever supports the person builds the boards, whether that's an OT, an SLP, a teacher or a family member. They work in a passcode-protected edit mode, where they add photos of the person's actual items, write the phrases and drag the buttons into place.

The tablet opens to a simple list of boards. Staff pick the situation, and the person picks the choice.

![The board list - Meals, Drinks & Snacks, Activities, and Comfort context boards](/images/buttongriddle/board-list.webp)

## How it's built

The web version was a PWA in vanilla JavaScript, with no framework, build step, server or dependencies. It kept everything on the device in IndexedDB, including photos, and worked fully offline after install. There was no account, and nothing was collected.

The [product page](/buttongriddle/) has the current status.

## Updates

### 2026-10-27
I retired the web version.
