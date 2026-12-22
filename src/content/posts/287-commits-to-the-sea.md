---
title: 287 commits to the sea
description: Building a living canvas ecosystem through conversation, one commit at a time - schooling fish, procedural waves, and emergent behavior.
date: 2026-05-04
tags: [canvas, creative-coding, building]
image: /images/the-shallows/scene-action.webp
imageAlt: The Shallows - schooling fish over a reef in a cropped tropical canvas scene
---

It's spring in Duluth, which means it's gray and 40 degrees and the lake is still too cold to touch. I wanted warm water. So I built some.

<iframe src="/embed/the-shallows/" style="width:100%;aspect-ratio:16/9;border:none;border-radius:8px;" loading="lazy" title="The Shallows - interactive canvas simulation"></iframe>

[The Shallows](/playground/the-shallows/) is an interactive canvas simulation, a cropped view down into tropical shallows. Schooling fish dodge predators, waves wrap around reef rocks, and the sound follows the waves. It started as 20 lines of boid logic called "Tidepool" and grew into a 314KB single-file ecosystem over 287 commits.

## The fish come first

The very first version had only fish and a tidal current. The fish moved, but they didn't *behave*. To make them feel alive, I gave each fish something like needs, borrowing from The Sims more than from physics.

If you've played [SimLife](https://en.wikipedia.org/wiki/SimLife) or [El-Fish](https://en.wikipedia.org/wiki/El-Fish), Maxis-era sims where simple creature rules produced complex behavior, that's the lineage here. A fish with no food around and no predator nearby wants to stick with its school and roam. A fish near food wants to eat, but not if the big fish is between it and the pellet. A curious fish wanders off. A lazy one trails behind. With enough of these simple drives stacked up, the rules interact in ways nobody explicitly programmed, and that's fun to watch.

![Two schools of fish sweep through the scene, navigating around reef rocks and seaweed](/images/the-shallows/scene-late.webp)

Three problems took more iterations than I expected:

**Edge behavior.** Fish ramming into the viewport edge looks terrible. I added an offscreen buffer, so fish can swim 30% beyond the visible area, and a gentle pull toward paths that cross the center, so the school regularly sweeps through the interesting part of the frame. Without that, they'd cluster in a corner and the scene would feel dead.

**The white flash.** When a panicking fish turns sharply enough, it briefly flashes white, like the side of its body catching light. Before that, tight turns just looked like geometry pivoting. With it, you can read the school's panic from across the screen.

**Avoidance gradients.** Early on, fish either ignored rocks or bounced off them like pinballs. The fix was three zones: a wide outer one where fish gently steer away, a tighter one where they turn harder, and a hard boundary they can't cross. The outer zone makes it look like they can see the rock coming.

## Building a world around them

Fish needed something to swim around, so I added rocks. Rocks needed to sit on something, so I added sand. Sand needed to feel like it was underwater, so I added ripples. Then I added a depth gradient, darker in the top-left where the water is deeper and lighter in the bottom-right, which gave the flat canvas a sense of space.

![Close-up of reef rocks, seaweed, and the subtle sand ripple texture between two reef formations](/images/the-shallows/reef-detail.webp)

The sand ripples alone took about ten commits. Too prominent and they competed with the fish. Wrong color temperature and they looked like a texture from a different scene. Too sharp and they read as drawn lines rather than light refracting through moving water. The final version uses thick blurred strokes at very low opacity, built up in layers.

I have a side hobby of testing water in video games. I'll load up a new game and go straight to the nearest river. Does the water flow around the rocks, or is it just a texture scrolling underneath them? Do footstep splashes respond to depth? Do waves interact with the shoreline or clip through it? That habit drove a lot of the environmental work here. The waves had to wrap around the reef rocks. Without that, it reads as fake to anyone who's spent time watching real water, even if they couldn't name what's missing.

## Predator and prey

![A school of fish near the reef as a wave washes through the scene](/images/the-shallows/scene-action.webp)

The predator is a barracuda, and it adds some drama to an otherwise calm scene. It cruises slowly, in no hurry, until it spots a straggler. Then it puts on a burst of speed, trailing bubbles, and the school panics.

Getting the predator's temperament right mattered more than getting its movement physics right. If it's too aggressive, the fish are permanently terrified and the calm never returns. If it's too passive, it's just a big shape drifting through. I settled on a predator that's mostly lazy but occasionally *decides* to hunt.

For the kill animation, I tried blood first, as red particles dispersing from the bite. It looked fine technically but completely broke the vibe. This is supposed to be something pleasant you leave running in the background, and blood made it feel violent.

Now sparkly scales spray out from the impact, glinting as they slowly spread and sink. The drifting scales become food, and that's the part that really tied it together: after the panic, the school cautiously returns to pick at the remnants. The whole cycle takes maybe fifteen seconds.

I added seagulls for visual variety. They cast shadows on the water as they circle. The wing animation still needs work; canvas-drawn bird wings are surprisingly hard to make look right.

## The waves

I tried two approaches. The first built each wave front out of thousands of individual particles. It looked interesting in screenshots, but in motion the particles either looked sparse and unconvincing or tanked the framerate. I reverted it.

![Reef rocks up close - textured crowns, wave lines wrapping around obstacles, a fish school at the edge](/images/the-shallows/wave-closeup.webp)

The approach that stuck draws the waves as lines. It uses fewer elements and pays more attention to how they interact with the environment: the waves deflect and wrap around the reef rocks and leave wake patterns behind them. Getting that wrap right was satisfying.

Wave frequency and power became tunable later. The visual goal was always something that reads as "waves" at a glance without demanding attention.

## Sound without loops

The audio is entirely procedural, with no audio files and no loops. It's white noise shaped through bandpass filters and modulated by LFOs, and the stereo panning follows the wave's position across the screen.

I did it that way because I can't listen to looping ambient audio without my brain pattern-matching the loop point. Once I hear where the clip repeats, I can't unhear it, and instead of relaxing I'm waiting for the seam. Noise machines, ambient YouTube videos and sleep apps all have this problem if the loop is short enough.

Procedural audio can still repeat, but this sound is tied to the state of the waves on screen, so if you change the wave frequency, the sound follows. It's shaped noise rather than a deep simulation of ocean acoustics, but the connection to the visuals breaks up the patterns enough that my brain doesn't lock onto a loop.

## How the back-and-forth actually works

I built this project entirely through conversation: I orchestrated, Claude Code implemented. The 287 commits are spread over many sessions, each one typically scoped to a single system, like "today I'm working on fish schooling" or "today I'm fixing how sand looks."

In practice, I open the simulation, look for what feels wrong and describe it. Then I iterate, and check that the change did what I wanted before moving on. Some sessions start with a specific goal ("make the predator less aggressive"). Others start with me staring at the canvas until something catches my eye ("why do the fish bunch up in that corner?").

A few lessons from doing this 287 times:

**Scope sessions tightly.** If I work on fish behavior and wave rendering in the same session and something goes wrong, the git history is a tangle, and rolling back loses the good stuff along with the bad. Keep it to one system per session and commit often.

**Describing what looks wrong about an animation is hard.** What does "the fish move too mechanically" mean, exactly? Sometimes it took several attempts to find the right framing. Videos would help, but they don't translate well to a text-based tool. I ended up developing a vocabulary: "the turn is too tight," "the acceleration is instant instead of ramping," "it looks like it's on rails."

**End sessions on a good note.** If the last thing that happened was something breaking and not getting fixed, the curiosity to return fades. A small win, even one tweak that makes the scene noticeably better, makes it easier to come back.

**Know when to throw things away.** I dropped the particle waves, some visual effects that tanked performance, and a blood system that worked fine but felt wrong. If something doesn't serve the thing you're making, revert it and move on.

## Where this leaves me

My coding has always been pragmatic: Python scripts, HTML apps, tools built as a means to an end. AI lets me chase a pent-up curiosity about development that previously would've meant hiring someone. The result is one 314KB file, built for momentum over maintainability. For a decorative canvas you leave running in the background, that's the right call, since I'll never need to extend it. Fair trade for a cartoony ocean.

The bigger question is still open. Three or four years ago, this would've been a respectable solo side project. If someone with limited programming experience can build it in a few weeks of evening sessions, then the next six months should be interesting, as people with deep programming expertise start finishing their more ambitious projects.

Or we'll all be pets for an ASI. Hopefully they find [meatbags](https://starwars.fandom.com/wiki/Meatbag/Legends) novel in some way.

---

*[Try The Shallows](/playground/the-shallows/) - or [launch it fullscreen](/playground/the-shallows/#fullscreen).*
