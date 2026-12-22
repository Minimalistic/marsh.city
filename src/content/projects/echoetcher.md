---
title: EchoEtcher
description: Turned voice memos into clean, tagged Obsidian notes, using Whisper and an LLM running locally.
status: archived
repo: https://github.com/Minimalistic/EchoEtcher
tags: [python, whisper, ollama, obsidian, ai]
started: 2025-02-06
updated: 2026-11-02
---

I do most of my thinking while driving - working through problems, coming up with project ideas, planning next steps. The ideas are there, but capturing them in a usable form is hard, and scrubbing through a raw voice recording later isn't much better.

EchoEtcher watched a folder for new voice memos and transcribed each one with Whisper, running locally. Then it sent the transcript through Ollama (or optionally Claude) to pull out headings, key points and tags and clean up the prose. The result landed in Obsidian as a Markdown note. It's shelved for now, and this page stays up as a record of how it worked. The repo on GitHub is archived and read-only.

## How it worked

```mermaid
flowchart LR
  A[Voice memo] --> B[File watcher]
  B --> C[Whisper transcription]
  C --> D[LLM formatting]
  D --> E[Obsidian note]
```

It was written in Python and designed to run unattended in the background. It used watchdog to watch the folder, checked it on a timer I could adjust, and processed files as they appeared. It could take images as well as audio, and handled each differently. Whisper ran on an NVIDIA GPU if the computer had one and on the CPU if it didn't. Everything stayed local unless the Claude step was turned on.

## Long recordings and conversational speech

I split longer recordings into overlapping chunks to keep context from one to the next. A custom Whisper prompt steered the transcription toward natural, conversational speech with proper punctuation and sentence structure. It handled conversational speech well, though trailing off mid-thought still tripped it up occasionally.

## Updates

### 2026-11-02
Shelved for now. This page stays up as a record of how it worked.

### 2026-04-26
Currently offline while I work on some convenience improvements to the workflow. Was in regular use before that.
