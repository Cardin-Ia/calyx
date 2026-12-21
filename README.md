# Calyx

An interactive digital herbarium built with TypeScript, Three.js and WebGL 2. [Open the garden](https://cardin-ia.github.io/calyx/).

[![Glowing Silent Princess in the particle viewer](gallery/moonlight.webp)](https://cardin-ia.github.io/calyx/)

Explore ten flowers and a mixed bouquet. The collection includes a stargazer lily, garden rose, spider lily, sunflower, lavender, hydrangea, blue lotus, Iceland poppy, tulips and the Silent Princess with a **Moonlight** toggle beneath its name. The Silent Princess is a fan interpretation of the flower from *Breath of the Wild*, modeled from a supplied reference. Each specimen is grown from parametric curves and surfaces, sampled into a colored point cloud, shadowed and rendered with a multiscale glow.

- Drag to rotate, scroll or pinch to zoom, and touch or hover to scatter and illuminate particles.
- Use the arrow keys to change flowers. Space pauses or resumes motion. Plus and minus zoom.
- Use the sliders button to change glow, hue, speed and continuous 360° rotation. The default motion gently turns back and forth. Reduced motion preferences start the scene paused.
- Select **Start garden tour** on the right to cycle through the collection every 15 seconds. Pausing motion also pauses the tour.
- In **ASCII** mode, open the sliders to change **Letter size** or enter a word, initials or keyboard symbols under **Characters**. Clear the field to restore automatic shading. The smallest size keeps the dense 4 × 6 pixel grid for fine detail.

## Create and send a flower

Select the sparkles button and describe a flower in English. For example, try “a pale lavender daisy with 20 pointed petals and a gold center” or “three peach peonies with ruffled petals.” **Edit description** lets you grow it again. The local procedural generator recognizes flower families, named colors and hex colors, petal counts (3–60 per layer), layers (1–6), edges, stripes, freckles, glow and clusters. Unrecognized species use a generic flower shape. The same description recreates the same model.

Choose the **envelope** to add a name, a message of up to 300 characters and a signature. The card preview updates as you type. Save a PNG, keep the interactive gift in the gallery or copy its link. Compatible devices also offer system sharing. Imported images support cards and local gallery saves only.

Anyone with the link can read the note, custom ASCII characters and any flower description. They are included in the URL fragment, visible in history and to the app you send it through. Calyx keeps no server-side copy. Deleting a gallery entry does not revoke links. Recipients can rotate the flower and save it in their own browser.

Select the **crossed-out eye** or press **H** to hide all controls. Drag to turn, pinch or scroll to zoom. Tap once, press H again or press Escape to restore the interface.

## Soundtrack

Music starts automatically when supported. If your browser blocks autoplay, tap, click or press a key to begin. The waveform beside Calyx mutes and unmutes sound. Scene settings show the current track, **Volume** and **Next**.

The Web Audio synthesizer opens on a random track and automatically cycles through five arrangements. Key, tempo and melodic details vary on each pass.

| Track | Arrangement |
| --- | --- |
| Velvet Rain | Soft lo-fi keys and a relaxed backbeat |
| Glasswater | Bright music-box arpeggios in triple time |
| Blue Hour | Wide, slow pads without drums |
| Apricot Waltz | Plucked strings and an alternating bass |
| Night Train | Brushed percussion, walking bass and syncopated electric piano |

## Keep your artwork

Open **Save artwork** with the download icon. Both rendering styles work with built-in flowers and imported models.

- **Save to gallery** stores a named, interactive view with its camera position, zoom, colors, depth, motion settings and original upload. Reopen it from **Gallery** at the top of the page. Use the trash icon to remove a saved view.
- **Download** exports a PNG at the current aspect ratio, with 3840 or 7680 pixels on the long edge. The 8K renderer uses overlapping tiles to limit GPU memory. Use 4K on memory-constrained devices. Supported phones can also use the system share sheet after rendering.
- **Download original** saves the unchanged source file for an imported model.

The gallery uses IndexedDB on the site’s origin in this browser and device. There is no account or cross-device sync. Clearing site data, private browsing or browser storage eviction can remove saved views. Download anything you want to keep independently.

![Silent Princess in ASCII mode](gallery/ascii.webp)

## Sculpt a photograph

Choose **Import image** or drag a picture into the import dialog. Calyx preserves existing transparency, samples the entire border on solid backgrounds and detects the main subject in more complex photographs. Uncheck **Remove background** to keep the full frame.

Use **Edit cutout** below the artwork name to review the result. Choose **Subject** for a photograph, **Edges** for an object against a plain color or **Original** to recover the entire image. A scene with several subjects may keep nearby objects. Brush over dimmed areas with **Restore** to bring them back, or use **Erase** to remove extra details. Use **Undo** to step back. **Apply cutout** rebuilds the model, and **Save to gallery** stores the edited outline with the original photo. Adjust depth in scene settings after import.

The first use of subject detection downloads about 16 MB of runtime and model files from this site before compression. It runs in a local worker. If loading fails, Calyx keeps the original or uses edge removal. The brushes still work without the model.

All processing happens locally. Calyx estimates shape using a silhouette distance field and shading, then creates a mirrored rear surface. This produces a stylized point-cloud sculpture. A single view cannot recover unseen details. Only images you save to the gallery persist across reloads. No image is sent to a server.

## Development and deployment

Use Node.js 22.12+ and npm.

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

The production build in `dist/` uses relative URLs. Run `npm run deploy` to publish it to the `gh-pages` branch of the configured origin. In GitHub Settings → Pages, use **Deploy from a branch**, **gh-pages**, **/ (root)**. No server, API keys or external assets are required at runtime.

### Source

- `src/design.ts` interprets flower descriptions. `src/note.ts` draws cards and encodes gift links.
- `src/garden.ts` and `src/particles.ts` generate geometry and bake lighting.
- `src/light.ts` handles GPU animation, bloom and the ASCII atlas.
- `src/photo.ts` handles local image reconstruction. `src/cutout.ts`, `src/subject.worker.ts` and `src/editor.ts` handle segmentation and brush edits.
- `src/main.ts` coordinates controls, gestures and the gallery.
- `src/music.ts` schedules procedural music using the Web Audio API.
- `src/gallery.ts` and `src/export.ts` manage local persistence and image export.
- `src/type.ts` and `src/micro.ts` supply the regular and ultra-dense character sets.

Typography is Cormorant Garamond and Manrope via Fontsource. Interface icons are from Lucide.


## Background removal credits

Subject detection uses [U²-Net](https://github.com/xuebinqin/U-2-Net) by Xuebin Qin and colleagues, with the [U²-Netp ONNX weights distributed by rembg](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) and [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). The unmodified model file has SHA-256 `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`. License texts are included in [public/licenses](public/licenses).
