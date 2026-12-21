# Calyx

An interactive digital herbarium built with TypeScript, Three.js and WebGL 2. [Open the garden](https://cardin-ia.github.io/calyx/).

[![Stargazer lily in the particle viewer](gallery/stargazer.webp)](https://cardin-ia.github.io/calyx/)

Explore a stargazer lily, garden rose, spider lily, sunflower, lavender, hydrangea or a mixed bouquet. Each specimen is grown from parametric curves and surfaces, sampled into a colored point cloud, shadowed and rendered with a multiscale glow. ASCII mode resamples that same moving 3D scene into a grid of pixel-drawn keyboard characters. Each character uses a 4 × 6 pixel cell at the finest setting. Five samples per cell pick up fine petal edges and thin stems. Increase **Glyph size** in scene settings to see the individual letters more clearly.

- Drag to rotate, scroll or pinch to zoom, and touch or hover to scatter and illuminate particles.
- Use the arrow keys to change flowers. Space pauses or resumes motion. Plus and minus zoom.
- Use the sliders button to change glow, hue, speed and continuous 360° rotation. The default motion gently turns back and forth. Reduced motion preferences start the scene paused.
- Select the waveform beside the Calyx logo to start or stop the ambient soundtrack. Every session generates a new arrangement of synth chords, bass, short melodic phrases and brushed percussion. While sound is on, scene settings include **Volume** and **New mix**.

## Keep your artwork

Open **Save artwork** with the download icon. Both rendering styles work with built-in flowers and imported models.

- **Save to gallery** stores a named, interactive view with its camera position, zoom, colors, depth, motion settings and original upload. Reopen it from **Gallery** at the top of the page. Use the trash icon to remove a saved view.
- **Download** exports a PNG at the current aspect ratio, with 3840 or 7680 pixels on the long edge. The 8K renderer uses overlapping tiles to limit GPU memory. Use 4K on memory-constrained devices. Supported phones can also use the system share sheet after rendering.
- **Download original** saves the unchanged source file for an imported model.

The gallery uses IndexedDB on the site’s origin in this browser and device. There is no account or cross-device sync. Clearing site data, private browsing or browser storage eviction can remove saved views. Download anything you want to keep independently.

![Mixed bouquet in ASCII mode](gallery/ascii.webp)

## Sculpt a photograph

Choose **Import image** or drag a picture into the import dialog. A transparent PNG or isolated object against a solid background gives the cleanest outline. Uncheck background removal to keep the entire image. Adjust depth in scene settings after import.

All processing happens locally. Calyx estimates shape using a silhouette distance field and shading, then creates a mirrored rear surface. This produces a stylized point-cloud sculpture. A single view cannot recover unseen details. Only images you save to the gallery persist across reloads. No image is sent to a server.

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
- `src/main.ts` coordinates controls, gestures and the gallery.
- `src/music.ts` schedules procedural music using the Web Audio API.
- `src/gallery.ts` and `src/export.ts` manage local persistence and image export.
- `src/type.ts` contains the custom bitmap font.

Typography is Cormorant Garamond and Manrope via Fontsource. Interface icons are from Lucide.
