# Calyx

An interactive digital herbarium built with TypeScript, Three.js and WebGL 2. [Open the garden](https://cardin-ia.github.io/calyx/).

[![Stargazer lily in the particle viewer](gallery/stargazer.webp)](https://cardin-ia.github.io/calyx/)

Explore a stargazer lily, garden rose, spider lily, sunflower, lavender, hydrangea or a mixed bouquet. Each specimen is grown from parametric curves and surfaces, sampled into a colored point cloud, shadowed and rendered with a multiscale glow. ASCII mode resamples that same moving 3D scene into a grid of keyboard characters.

- Drag to rotate, scroll or pinch to zoom, and touch or hover to scatter and illuminate particles.
- Use the arrow keys to change flowers. Space pauses or resumes motion. Plus and minus zoom.
- Use the sliders button to change glow, hue, speed and continuous 360° rotation. The default motion gently turns back and forth. Reduced motion preferences start the scene paused.
- The download button exports the current artwork as a PNG with a 3840-pixel long edge.

![Mixed bouquet in ASCII mode](gallery/ascii.webp)

## Sculpt a photograph

Choose **Import image** or drag a picture into the import dialog. A transparent PNG or isolated object against a solid background gives the cleanest outline. Uncheck background removal to keep the entire image. Adjust depth in scene settings after import.

All processing happens locally. Calyx estimates shape using a silhouette distance field and shading, then creates a mirrored rear surface. This produces a stylized point-cloud sculpture. A single view cannot recover unseen details. Imported images are discarded when you switch specimens or reload.

## Development and deployment

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The production build in `dist/` uses relative URLs. Run `npm run deploy` to publish it to the `gh-pages` branch of the configured origin. In GitHub Settings → Pages, use **Deploy from a branch**, **gh-pages**, **/ (root)**. No server, API keys or external assets are required at runtime.

### Source

- `src/garden.ts` and `src/particles.ts` generate geometry and bake lighting.
- `src/light.ts` handles GPU animation, bloom and the ASCII atlas.
- `src/photo.ts` handles local image reconstruction.
- `src/main.ts` coordinates controls, gestures, and image export.

Typography is Cormorant Garamond and Manrope via Fontsource. Interface icons are from Lucide.
