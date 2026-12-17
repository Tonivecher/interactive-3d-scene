---
name: interactive-3d-scene
description: Turn a short 3D brief into an interactive browser scene. Stage the camera, motion, lighting, and controls, provision the required tools, implement with Three.js or the project's renderer, then verify the built scene on desktop and mobile. Use for new scenes, cinematic upgrades, and audio-reactive or explorable 3D experiences.
---

# Interactive 3D scene

Deliver a scene the user can open and try. A short brief is enough to start. Identify the main subject, what should move or react, what the viewer can do, and what they should feel. Choose reversible defaults for framing, interaction, and style. Ask only when a missing decision changes the deliverable substantially or existing behavior would be at risk.

## Establish the scene

- Work in the supplied project if it owns the feature. Preserve its framework, lockfile, app controls, and user changes. Isolate an experiment when its place in the product is undecided. For a new standalone browser scene, default to Three.js, Vite, and an available WebGL 2 browser. Read [setup](references/setup.md) to detect, install, and verify missing dependencies. Carry out the setup when permitted, including browser binaries and any asset tools the scene actually needs.
- Choose one readable opening shot and one main action. Build a quick pass with camera, scale, subject motion, and the action before spending time on fine detail. Exercise the opening and the action in the browser. Tune motion at its intended speed.
- Develop the look and the interaction together. Use [scene craft](references/scene-craft.md) for staging, realistic environments, cinematic motion, physics, or audio response. Pull in dedicated Three.js, Blender, or browser capabilities when they solve a concrete part. The references work even when no other skills are installed. For authorized parallel work, agree on axes, units, clock, render and lighting contracts before assigning disjoint files. Verify the assembled scene through the user's entry point.

## Finish and verify

- Give the viewer a clear way to perform the main action. Offer appropriate pause, reset, and exit controls, and support touch and reduced motion where the scene or host is animated. In an existing product, repeat its normal surrounding interactions after integration.
- Build the intended deliverable. Open it in a real browser, review screenshots visually, check the console and assets, and exercise the main action on desktop and mobile or emulation. Verify the timing, signal, or state the user asked for with observable evidence. Use [browser QA](references/browser-qa.md) and its helper if useful. A successful build, a visible canvas, and headless WebGL availability each verify different things.
- Deliver a working preview link or local artifact and usable source as appropriate. For an offline deliverable, test the actual artifact with the network disabled. Report the browser, viewport or emulation, actions verified, and any visible limitations. Describe the release state accurately. Publishing or changing infrastructure requires scope for that action.
