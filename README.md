<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Interactive 3D Scene, an agent skill for building and checking browser scenes.">
</p>

Give an agent a scene in a sentence. It stages the camera and motion, sets up the tools the scene needs, then builds and checks the interactive result in a browser.

> Build a harbour buoy with a slow camera orbit. Let me drag, pinch to zoom, pause the motion and reset the view.

[Install](#install) · [See the browser check](#harbour-light-in-chromium) · [Read the skill](./skills/interactive-3d-scene/SKILL.md)

## Harbour Light in Chromium

<p>
  <a href="./assets/readme/harbour-desktop.webp"><img src="./assets/readme/harbour-desktop.webp" width="100%" alt="Harbour Light running in desktop Chromium. A red buoy with an illuminated lantern sits on dark water, with pause and camera reset controls below."></a>
</p>

The sample passed orbit, zoom, pause and resume, camera reset, and reduced-motion checks in desktop Chromium and a touch-emulated mobile viewport. The mobile check drove drag and two-finger pinch input. [View the mobile capture](./assets/readme/harbour-mobile.webp) · [Browse the demo source](./examples/harbour-light)

## What the skill does

1. **Stage the scene.** Choose the opening shot, camera movement, and main interaction from the brief. Make them work in the browser before refining the look.
2. **Set up the tools.** Reuse the project's stack when there is one. For a fresh project, the bootstrap installs a tested set of Three.js, Vite, and Playwright and checks WebGL 2. Add tools such as Blender or a physics engine when the scene calls for them.
3. **Check the result.** Build and open the scene, exercise its main action, inspect desktop and mobile captures, and report runtime errors. The CLI helper handles the browser checks. A scenario file supplies the interaction assertions for that scene.

## Install

Clone the repository and copy the skill folder into the user skills directory. The example uses the shared directory for Codex and Gemini CLI. For Claude Code, set `skill_dir="$HOME/.claude/skills"`.

```bash
git clone --depth 1 https://github.com/Tonivecher/interactive-3d-scene.git
cd interactive-3d-scene
skill_dir="$HOME/.agents/skills"
mkdir -p "$skill_dir"
if [ ! -e "$skill_dir/interactive-3d-scene" ] && [ ! -L "$skill_dir/interactive-3d-scene" ]; then
  cp -R skills/interactive-3d-scene "$skill_dir/"
fi
```

Open a new agent session and give it a brief.

```text
Use $interactive-3d-scene to build a night harbour. Let me orbit the buoy,
zoom in, pause the motion, and reset the camera. Verify it in the browser.
```

[Agent setup and tool requirements](./skills/interactive-3d-scene/references/setup.md) · [Browser verification](./skills/interactive-3d-scene/references/browser-qa.md)

<details>
<summary>Reproduce the Harbour Light browser check</summary>

From the repository root, create an isolated demo directory, build it, then leave Vite's preview running.

```bash
demo_dir="$(mktemp -d)"
node skills/interactive-3d-scene/scripts/setup.mjs "$demo_dir"
cp examples/harbour-light/* "$demo_dir/"
npm --prefix "$demo_dir" run build
npm --prefix "$demo_dir" run preview -- --host 127.0.0.1
```

In another terminal, use the directory printed by `setup.mjs` and the URL printed by Vite.

```bash
demo_dir="/path/printed/by/setup"
preview_url="http://127.0.0.1:4173/"
node skills/interactive-3d-scene/scripts/browser-check.mjs "$preview_url" \
  --project "$demo_dir" \
  --canvas '#viewport canvas' \
  --ready '[data-scene-ready]' \
  --scenario "$demo_dir/scenario.mjs"
```

The check prints the result and screenshot path for each viewport. The sample uses a supported Node.js version and Chromium with WebGL 2.

</details>
