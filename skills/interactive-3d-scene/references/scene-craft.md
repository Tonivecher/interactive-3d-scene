# Scene craft

## Translate a short brief

Capture subject and setting, intended sensation, primary motion, viewer input, and target device in a few lines. For a scene that is mostly viewed, choose the opening composition and one action such as orbit, pause, or replay. For a scene driven by input, establish the trigger and the return state first. Turn constraints into observable behavior. For example, “the next train appears seven seconds later” needs an explicit start event, an end event, and a clock that honors pause.

Use a separate simulation clock and display clock when controls can pause motion while audio, input, or UI continue. Use seconds and consistent world scale. Avoid changing the timing of scheduled events just because a frame was dropped. Treat hidden-tab behavior and user pause as distinct if the feature depends on either.

## Pick the techniques the shot needs

- **Depth and speed.** Compose a foreground, subject, and distance. Keep the main subject readable. A nearby pole or rail moving through frame sells speed, while the skyline barely shifts. Use easing and frame-time-based damping for camera changes. Review the shot at playback speed, including the edges of frame and the end of a loop.
- **Materials and environment.** Start with reference scale, sky direction, and exposure. Use roughness and normal variation at plausible scale. Align sunlight, cloud color, fog distance, and reflected objects. Water benefits from a coherent world-space reflection broken up by gentle wave normals. Prefer an actual scene reflection or probe when accuracy changes the shot. Pick a lower-resolution reflection pass or another cheaper technique when necessary. Use restrained bloom, airborne haze, and motion blur where they help the image.
- **Particles, geometry, and animation.** Use instancing, merged geometry, texture atlases, or shader-driven motion when there are many repeated objects. Smooth one-time transitions and maintain stable silhouettes as objects morph. Use distance-based detail and mipmaps before adding more geometry. Implement an actual fallback when required by the target.
- **Physics.** Script motion when the path and timing are fixed. Use fixed-step physics with interpolated rendering when interactions or contacts matter. For a repeatable, expensive sequence, a recorded trajectory is an option if user input does not affect the simulation. Check all visible beats and sync sound events to the same clock.
- **Audio.** Use analyser energy from the existing signal. Give bands distinct jobs such as bass driving displacement and treble influencing specular response. Apply smoothing, clamps, and a quiet or paused state so detail reads without flicker. Keep the audio lifecycle independent of visuals when the product requires it.
- **Controls and frame budget.** Fit a portrait viewport separately from a landscape viewport. Keep UI readable on bright and dark frames. Orbit, zoom, touch, pinch, reset, and keyboard should behave as the feature promises. Clear residual camera momentum on reset and check the home framing on the following frames. Check pixel ratio and expensive passes on the target. Clean up render loops, listeners, textures, targets, and geometries when the scene unmounts.

Optional domain skills for exact implementation include `threejs-fundamentals`, `threejs-animation`, `threejs-interaction`, `threejs-geometry`, `threejs-lighting`, `threejs-materials`, `threejs-loaders`, `threejs-shaders`, `threejs-textures`, and `threejs-postprocessing`. Load only the relevant ones.

## Patterns proven in the source projects

- The galaxy established an opening flight and let the viewer take over the camera, recover the original framing, and pause the flight.
- The cinematic train work separated train motion from camera playback. A repeatable scene could be viewed from different shots and exported with aligned sound. Realistic material and lighting passes came after the motion read clearly.
- In the radio prototype, the spectrum came from the live audio analyser and appeared on the route line. A browser check compared successive rail images to confirm a paused train while the analyser continued to produce changing data. This matters whenever separate features can be paused independently.
