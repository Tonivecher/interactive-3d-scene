# Tool and asset setup

## Existing project

Read the local rules, manifest, lockfile, runtime version, and start/build scripts. Reuse its renderer and browser harness when workable. Restore missing packages with the repository's package manager and lockfile, such as `npm ci` in an npm project. In a shared or dirty checkout, avoid reinstalling over someone else's active work and use an isolated checkout or scratch directory when necessary. Add only the dependencies required by the scene. When a production repository should remain free of test packages, use a small separate Playwright project and pass it to the browser helper with `--project`.

## Fresh browser project

Check `node --version` and `npm --version`. Prefer the project's specified runtime or a supported [Node.js LTS](https://nodejs.org/en/about/previous-releases). If Node/npm is missing or incompatible, use the existing version manager or a supported package manager, or install from [official Node.js distributions](https://nodejs.org/en/download). Verify the active versions afterward. This workflow does not require a global npm package install.

Run the bundled bootstrap from the skill folder, or use its absolute path:

```bash
node scripts/setup.mjs /path/to/empty-scene-directory
```

It creates a private Vite manifest, installs a tested baseline of Three.js, Vite, and Playwright locally, writes the lockfile, and checks that Chromium can create a WebGL 2 context. The default downloads the Playwright headless Chromium shell only if its executable is missing. Use `--browser chrome` or `--browser msedge` to reuse an installed browser, or `--browser external` if an existing browser automation tool will perform the browser checks. The command leaves the scene source for the agent to build. It rejects nonempty directories.

If setup stops after creating the manifest, continue from that directory using the first failed step. Run `npm install --engine-strict` if packages are missing and `npm exec -- playwright install --only-shell chromium` if the matching browser is missing. On supported Linux hosts with missing system libraries, use [Playwright's documented dependency installation](https://playwright.dev/docs/browsers#install-system-dependencies) when those changes are permitted. An existing real browser or browser connector can verify the scene when the bundled browser cannot. Verify WebGL 2 and diagnose absent GPU support separately from bugs in the scene. Use the actual target renderer's capability checks for a WebGPU or legacy project.

For a new setup on another compatible stack, follow [Three.js installation](https://threejs.org/manual/en/installation.html) and [Vite setup](https://vite.dev/guide/). Pin versions through the manifest and lockfile. Treat the starter's versions as a tested set. Confirm that newer versions work together before changing the set.

## Add tools in response to a concrete need

| Need | Use and verify |
| --- | --- |
| Models are more efficient to author outside code | Use an existing Blender tool, executable, or vendor installation. Confirm the version, export an actual GLB, and load it with the project's `GLTFLoader`. Check scale, up axis, normals, textures, and animation clips in the browser. |
| HDR lighting or realistic surfaces | Reuse the project's assets first. If you source assets from a library such as [Poly Haven](https://polyhaven.com/) or [ambientCG](https://ambientcg.com/), verify the asset's license and download the resolution the shot needs. Keep source and license information with the project. Verify one render with the loaded asset. |
| Collisions or physical joints affect the result | Pick an existing compatible physics engine or a maintained package such as Rapier. Pin it, verify initialization, and run a minimal bodies-and-contacts check before building the full scene. |
| Sound-reactive visuals | Reuse the app's audio analyser or Web Audio. Verify a user-initiated play path, the real stream or a known fixture, and the analyser values. Check CORS on the actual source if remote. |
| Video or specialized processing is requested | Use the available capture tool. Check `ffmpeg -version` if encoding or transcoding is required, install from a trusted source if missing, and inspect the resulting media. |

Run required scoped installs yourself when authorized. Use official distributors and compatible versions for optional tools. If a necessary install is blocked by platform permissions, cost, credentials, or network access, diagnose it and try a compatible route within scope. Report the exact blocked part only when the alternatives cannot support the requested output.
