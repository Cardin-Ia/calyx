# Calyx

An interactive digital herbarium built with TypeScript, Three.js and WebGL 2. [Open the garden](https://cardin-ia.github.io/calyx/).

[![Glowing Silent Princess in the particle viewer](gallery/moonlight.webp)](https://cardin-ia.github.io/calyx/)

Explore 17 flowers, a mixed bouquet, a wrapped bouquet with a tag and a letter that turns into a flower. The collection includes a stargazer lily, garden rose, spider lily, sunflower, lavender, hydrangea, blue lotus, Iceland poppy, tulips, sego lily, peony, daisy, iris, cherry blossom, dahlia, calla lily and the Silent Princess with a **Moonlight** toggle beneath its name. The Silent Princess is a fan interpretation of the flower from *Breath of the Wild*, modeled from a supplied reference. Each specimen is grown from parametric curves and surfaces, sampled into a colored point cloud, shadowed and rendered with a multiscale glow.

- Drag to rotate, scroll or pinch to zoom, and touch or hover to scatter and illuminate particles.
- Use the arrow keys to change flowers. Space pauses or resumes motion. Plus and minus zoom.
- Use the sliders button to change glow, hue, speed and continuous 360° rotation. The default motion gently turns back and forth. Reduced motion preferences start the scene paused.
- Select **Start garden tour** on the right to cycle through the collection every 15 seconds. Pausing motion also pauses the tour.
- **Particles**, **ASCII** and **Solid** at the top change how everything is drawn: flowers, bouquets, letters, designs, photos and models. Solid shows smooth surfaces with soft shadows, contact shading and fine petal veins.
- **See all** at the end of the flower row opens the whole collection, which can be sorted by color. Each flower has a line about it under its name.
- On phones the scene leans as you tilt them. Turn **Tilt to look around** on or off under the sliders. iPhones ask for permission first.
- The mountain button opens **Background**: Midnight, Sunrise meadow, Rain on glass, Cherry evening, Winter wonderland, Christmas, Northern lights, plain colors or a color of your own. It is kept in saved scenes, links and exported pictures.
- In **ASCII** mode, open the sliders to change **Letter size** or enter a word, initials or keyboard symbols under **Characters**. Clear the field to spell the name of what is on screen. The gaps between letters are filled with dimmer letters.

## Send a wrapped bouquet or a letter

The first two cards in the collection carry your own words.

- **Wrapped** ties a bouquet while you watch. Stems grow, petals swirl in and settle, and the paper, ribbon and tag follow. The letters it is drawn with spell your tag, up to 120 characters. Tap the tag or choose **Read tag** to bring it closer.
- **Letter** is a sealed envelope. The heart splits, the page rises and types your words, up to 700 characters, and then the letter comes apart and grows into a flower set in those same words. Choose **Read letter** to hold the page open.

Both offer the same 17 flowers as the garden. A mixed bouquet works in both. A letter becomes a **Single stem** or a **Wrapped** bouquet of its flower. Any wrapped bouquet can use **Matching** paper in the color of its flowers or brown **Kraft** paper. There are 21 wax seals: classic ones such as a heart, round seal, leaf, sun, feather, key and wave, and holiday ones such as a snowflake, Christmas tree, bell, gift, candy cane, menorah, diya, Easter egg and pumpkin. Pick a flower under **Change the flower**, just above the collection. **My gallery** in the same row brings in flowers you saved: garden flowers in the color you gave them, Create designs, photos, 3D models and arrangements (without their cards). **Pick a mix** can combine them with the others. A link can carry garden flowers, Create designs and arrangements without photos. Photos and 3D models stay on your device, so save a picture or a video of those instead.

Press **Color** beside any flower for a wheel of pastel colors. Petals take the color, while leaves and pollen keep theirs. In a mixed bouquet, color all flowers together or each kind by itself. Garden colors are remembered on your device, and links, saved artworks and videos keep them.

**Copy link** shares the animation with your words. A letter arrives sealed, and the person you send it to opens it. The words travel inside the link and are not stored on a server.

More for wrapped bouquets and letters:

- **Occasions**: Birthday, Thank you, Get well, Anniversary, Congratulations and Sympathy set a matching flower, seal, background and words in one tap. Words you wrote yourself are kept.
- **Pick a mix** chooses how many of each flower go into the bouquet, up to 30. The paper follows the main flower.
- **Open on a date** keeps a letter sealed with a countdown until the time you choose. It is a surprise and not a lock, because the words are inside the link.
- **QR code** makes a card to print that opens the gift when scanned. Longer letters make denser codes, and the window says how large to print them.

Message apps show a picture and title made for each kind of gift. They only see the page address, such as `letter/moon/` or `bouquet/rose/`, never the words after the `#`. The address bar follows the open keepsake, so a copied address shows the right picture too. Anyone with the link can read them.

## Turn any description into a 3D model

Select **Create**, describe a subject and select **Create** again. Calyx grows flowers, plants and arrangements on your device when it understands every word. Anything else goes to real AI models:

1. [Z-Image Turbo](https://huggingface.co/spaces/Tongyi-MAI/Z-Image-Turbo) draws one reference picture. Choose **Build this in 3D** or **Draw another**. Nothing is spent on 3D until you approve the picture.
2. TRELLIS.2 (Microsoft, MIT license), hosted by [Upsampler](https://huggingface.co/spaces/Upsampler/trellis-2), turns the picture into a textured mesh in about a minute. You can cancel, or close Create and keep exploring.
3. Calyx spreads up to 640,000 points evenly over the surface, colors them from the texture and lights them using the surface direction. Turn, zoom, use ASCII, export PNGs and save to the gallery as usual. You can also add the saved model to a bouquet.

**AI 3D model** sends any description to these models, including flowers. Finished models stay in this browser (the latest 24), so opening one again uses no quota. **Save artwork → Download original** gives you the GLB file. Links cannot carry a model, so share a PNG. Calyx compares each finished model with its reference picture, on your device, to open it at the pictured angle. If the front is still wrong, use **Turn front**.

**Cost and limits.** The models run on free public [Hugging Face Spaces](https://huggingface.co/docs/hub/spaces-zerogpu). Each visitor uses their own daily GPU time, and signing in with a free Hugging Face account gives them more time. There is no paid fallback. A free account gets five GPU minutes a day and, separately, a small number of runs. Hugging Face staff [said three a day](https://discuss.huggingface.co/t/free-account-zerogpu-quota-issue/175180) in April 2026. In December 2026 we measured five to six; the official docs do not list it. The 3D shape takes one run. The picture takes another unless the site's Worker draws it, so expect **about five 3D models a day** with the Worker and fewer without. If time runs out, or a Space is down, Calyx says so and builds nothing. It never substitutes a simpler shape.

**Privacy.** The description goes to the site's Cloudflare Worker (or a public Space when the Worker cannot draw), and the generated picture goes to public Spaces run by their authors. The Worker does not log or store descriptions. Sign-in shares only your public profile, uses PKCE without a secret and ends when the tab closes. Plant photos and image imports stay on your device.

**Host your own copy.** Hugging Face lets a free account host GPU Spaces once it is 30 days old with a verified email. Open [Upsampler/trellis-2](https://huggingface.co/spaces/Upsampler/trellis-2), choose **Duplicate this Space** and select the free ZeroGPU hardware. Then build Calyx with `VITE_CALYX_3D_SPACE=your-name/trellis-2`. Visitors still use their own GPU time. This protects you if the public copy disappears, and does not raise anyone's daily limit.

One picture cannot show hidden sides, so the model invents them. Thin, tangled or overlapping parts are the most likely to go wrong.

## Build a scene from shapes with Gemini

[Try the galaxy lotus](https://cardin-ia.github.io/calyx/#stardust) without a key. Move the pointer to guide the butterflies, then choose **Edit description** and try “Make the butterflies pink and spin faster”.

For custom geometry and visual review, open **Create → Build a scene from shapes with your own Gemini key**. Get your own [AI Studio key](https://aistudio.google.com/apikey) on a free project **without billing**. Restrict it to the Gemini API. Keep keys out of commits, URLs and shared messages. The browser cannot verify a project's billing status. Google determines eligibility and quota. See [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing).

1. Enter a description or attach a JPEG, PNG or WebP inside the Gemini section.
2. Select **Create with Gemini**. Calyx uses Gemini 3.8 Flash, with 3.5 Flash Lite on a missing-model response. The model returns validated scene data. Invalid recipes receive one repair attempt. Optional review sends a 640-pixel rendering of the proposed design for one visual correction.
3. Use **Edit description** and **Create with Gemini** to continue with the current scene. You can also change pieces directly in Arrange. Disconnect Gemini or reload to clear the in-memory key.

The browser sends the key in a header directly to Google, with the description, the current recipe for edits (including card text), the optional review render and any separate Gemini attachment resized to at most 896 pixels. Google's free tier may use submissions for training. Use non-sensitive material. The regular plant photo picker, imported photos and saved photo layers stay local. The existing hosted text planner is independent of personal Gemini mode.

Custom membranes use two cubic Bézier edges, variable thickness, ribbing and arch. Motion controls include float, follow, spin, orbit, pulse and wave. The renderer accepts bounded numbers and known animation types only. Unfamiliar subjects can still be approximate.

## Other ways to create

**Animated wildlife.** Include the word “animated” to use Calyx’s own moving creatures on your device, such as “an animated ruby-throated hummingbird beside a pink lily” or “an animated glowing blue jellyfish”. Without it, animals go to the 3D models. Select **Edit description** and try “make the wings longer and blue”. The browser runs the wildlife models locally. Descriptions that ask for custom petal shapes use the flexible flower generator.

**Scene controls** include density, point size, drift and pointer attraction or repulsion. Attract / repel pulls points inward at negative values. Drift at zero gathers particles back into the original shape. [Gather by DAO](https://gather.be-of-dao.com/) inspired the depth and particle controls.

## Create flowers, objects and whole scenes

Select **Create** (sparkles) and describe what you want. A single flower such as “a golden flower with orbiting stars shooting by and a fiery glow” grows with the classic designer. Describe a scene and Calyx plans it on your device, then assembles separate animated 3D pieces:

- “A reed and a cattail beside a pond with fireflies” gives a feathery reed panicle, a brown cattail spike, long leaves, rippling water and sparse moving lights.
- “A translucent obsidian rose with molten gold veins, falling embers and a crescent crystal vase” gives a rose with pulsing vein light, embers that fall independently, and a hollow, faceted crescent vessel that you can select on its own.
- “A glass terrarium containing a miniature fern, mushrooms and a tiny brass lantern” puts soil, moss, mushrooms and a flickering lantern inside a see-through cloche on a brass dish.
- “Wrap three pink tulips and two lavender sprigs in brown kraft paper, tie a velvet bow and add a handwritten card” builds the wrap, five stems, the bow and the card.

The local vocabulary covers the 42 flower profiles, 11 growth habits (reed, cattail, fern, grass, vine and more), vases including a crescent vessel, wraps, bows, cards, charms, terrariums, ponds, mushrooms, lanterns, candles, stones, moss, berries, seed heads and bowls. Effects include orbits, comets, fire, falling embers, frost, sparkles, fireflies, hearts, galaxies, ripples, luminous veins and flame flicker. When something can’t be built on the device, Calyx names it and leaves it out rather than substituting a flower.

Composed scenes optionally show thin tracker brackets with each piece’s number, name and live coordinates. Use the crosshair on the right to turn them on or off. They never appear in exports, clean view or gifts.

**Edit by description.** With a scene open, select **Edit description** and describe a change, for example “Make only the bow blue and move the card to the front”, “make the mushrooms purple”, “move the lantern to the left”, “make the card bigger”, “write ‘Happy spring’ on the card”, “remove the charm” or “add a candle”. Only the named pieces change. The camera, other pieces, their seeds, your manual placement and the card text stay as they were. **Edit bouquet** opens the studio, where every piece can be selected, dragged, resized, stacked and undone.

**Photos.** **Use a plant photo** still runs entirely on your device. It suggests matches and samples colors, and you can correct the description before growing it. The photo never leaves the device, even with online planning enabled.

**Create** starts fresh. **Edit description** continues the current subject. Try “an animated blue jellyfish” followed by “make the tentacles longer and pink”. Its bell, radial canals, oral arms and filaments form one animated 3D layer. Named plants and simple floral requests also use the on-device renderer. A generator interprets the prompt within the available surface types, so unusual objects can still be approximate.

**Online scene edits (optional, free).** When the site owner configures the planner in [worker/README.md](worker/README.md), turn on **Online scene edits** in Create to change a scene made of separate pieces by describing the change. New subjects use the 3D models above instead. The model reasons about exactly what you describe and writes its own art direction (silhouette, parts, proportions, materials, palette and motion). It then models the scene from 3D primitives: explicit petals and blooms, leaf blades, swept tubes, lathe surfaces, ellipsoids, rings, clusters and seed heads, plus the ready-made decor, up to 32 pieces. It doesn’t need a preset for your subject. Its notes are available in the editor. Keep **Continue this scene** on to refine by talking to it, for example “make the bird blue”, “add a second hummingbird lower down” or “make the petals longer and more ruffled”. Pieces it doesn’t change aren’t rebuilt. Turn the option off to start a new scene.

Only your typed text, and for follow-ups the current scene’s recipe, is sent to Calyx’s planner. It tries the free tiers of Google Gemini, Groq and Cloudflare Workers AI in turn, and free tiers may use inputs to improve their products. Original photos stay on your device. Online follow-ups include the scene recipe, which can contain card inscriptions. When the AI is busy or unavailable, Calyx says so and plans locally.

**Paste images.** In **Create** and **Import**, press Ctrl+V (⌘V on Mac) or select **Paste image** to use a copied picture. Pasted images are processed on your device like uploads.

The MiniLM and CLIP models run on your device with no account, API key or usage quota. The first use downloads MiniLM (23 MB) for descriptions or CLIP (89 MB) for vision, plus a shared runtime. A smaller rule-based generator works when AI is off or unavailable.

Choose the **envelope** to add a greeting, name, message of up to 300 characters and signature. Replace “For” with your own words or clear it. Save a PNG, keep the interactive gift in the gallery or copy its link. Compatible devices also offer system sharing.

Select the **crossed-out eye** or press **H** to hide controls. The pointer stays visible. Drag to turn, pinch or scroll to zoom. Tap once, press H again or press Escape to restore the interface.

## Build a bouquet or collage

1. Open **Arrange** (flower icon). Start with the sample arrangement, a generated flower or the current image. **Clear** starts a blank canvas.
2. Choose flowers or saved gallery models. Add a vase, tussy-mussy, ribbon or charm under **Decor**. Wraps include brown kraft paper and clear cellophane. **Cards** offers five borders and five typefaces with custom ink, paper, trim and text. They’re painted at twice the previous resolution with paper fibre, gilded trim and letterpress ink. **Font size** goes up to 300, and long messages shrink only as far as they must to fit. Vases, wraps, ribbons, charms and card edges carry the same glowing particle skin as the flowers. Use up to 16 items. Adding a saved arrangement inserts its individual layers.
3. Click or tap an item in the scene, drag to place it, and pull a corner to resize. Double-tap or Alt-click to cycle through overlapping pieces. On desktop, drag new items from the tray onto the canvas. Use **Bring to front** or **Send to back** (keyboard shortcuts ] and [) for stacking. Items without a stack order intersect naturally in 3D. The numbered strip also selects hidden pieces. **Fine position** adds tilt and precise placement. **Turn view** previews other angles. Tap again to return to the front. You can duplicate, delete or undo changes.
4. Select **View in 3D** to rotate, adjust, export or save the editable composition, or **Send** to add a note. Recipients can open the enclosed cards at full size.

Anyone with a link can read the note, card text, custom ASCII characters and flower descriptions. They are included in the URL fragment, visible in history and to the app you send it through. Calyx keeps no server-side copy. Deleting a gallery entry does not revoke links. Imported photos and arrangements containing them stay in the local gallery and can be sent as PNGs. No source photos are embedded in links.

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
- **Download original** saves the unchanged source file for an imported photo. For a 3D model it saves a GLB.

The gallery uses IndexedDB on the site’s origin in this browser and device. There is no account or cross-device sync. Clearing site data, private browsing or browser storage eviction can remove saved views. Download anything you want to keep independently.

![Silent Princess in ASCII mode](gallery/ascii.webp)


**Save video** films the envelope opening, the bouquet being tied or a flower turning once around, as a vertical, square or wide MP4 without sound. Every frame is drawn on your device, so slower devices take longer but skip nothing. Nothing is uploaded. Browsers without an H.264 encoder save WebM instead.

## Import 3D models

Choose **Import**, then **Choose or drop a 3D model**. Calyx reads the file in your browser and rebuilds it from particles, with its own shape, colors and textures, from every side. Nothing is uploaded.

| Kind | Files |
| --- | --- |
| Scenes and characters | GLB, glTF, FBX, OBJ, USDZ / USD / USDA / USDC, DAE, 3DS, KMZ, VRML (.wrl) |
| 3D printing and scans | STL, 3MF, PLY, AMF |
| CAD | STEP (.step, .stp), IGES (.iges, .igs), BREP |

- **Files that belong together.** Select the model with its textures, `.mtl` or `.bin` files, drop the whole folder, or use a ZIP. If a texture is missing, Calyx says which one.
- **No color in the file?** Printing and CAD files often have none. They bloom from rose to blush instead.
- **Lying down or facing away?** Use **Tip upright** and **Turn front** under the name. Saved views remember it.
- **Large models** above 700,000 triangles are simplified. The limits are 12 million triangles and 400 MB.
- Imported models work with scene controls, ASCII, PNG export, the gallery and bouquets. **Save artwork → Download 3D model (GLB)** converts any of these formats to GLB.
- Models are still. A rigged character takes the first pose of its animation. Roughness, metal, glass and lights are replaced by Calyx's own lighting. Point clouds without surfaces are not supported.
- Files that only their own program can read, such as `.blend`, `.max`, `.skp` and `.sldprt`, need exporting to GLB, FBX or STEP first.

CAD files use [occt-import-js](https://github.com/kovacsv/occt-import-js) (Open CASCADE), unmodified and loaded only when needed, under [LGPL 2.1](public/licenses/occt-import-js.txt) ([Open CASCADE license](public/licenses/Open-CASCADE.txt)). It is about 7.6 MB.

## Sculpt a photograph

Choose **Import** or drag a picture into the import dialog. Calyx preserves existing transparency, samples the entire border on solid backgrounds and detects the main subject in more complex photographs. Uncheck **Remove background** to keep the full frame.

Use **Edit cutout** below the artwork name to review the result. Choose **Subject** for a photograph, **Edges** for an object against a plain color or **Original** to recover the entire image. A scene with several subjects may keep nearby objects. Brush over dimmed areas with **Restore** to bring them back, or use **Erase** to remove extra details. Use **Undo** to step back. **Apply cutout** rebuilds the model, and **Save to gallery** stores the edited outline with the original photo. Adjust depth in scene settings after import.

The first use of subject detection downloads about 16 MB of runtime and model files from this site before compression. It runs in a local worker. If loading fails, Calyx keeps the original or uses edge removal. The brushes still work without the model.

Uploaded photos are processed locally. AI depth uses [Depth Anything V2 Small](https://github.com/DepthAnything/Depth-Anything-V2), the [ONNX Community quantized model](https://huggingface.co/onnx-community/depth-anything-v2-small) under [Apache 2.0](public/licenses/Depth-Anything.txt). SHA-256 is `fcf51f1b230362b28690bb9d1809bf0431f29cad20534e3f589bd7285547f20d`. Calyx estimates relative surface depth and adds thickness from a silhouette distance field. With AI depth off or unavailable, it falls back to outline and shading. The rear is approximated. This produces a stylized point-cloud sculpture. A single view cannot recover unseen details. Only images you save to the gallery persist across reloads. No image is sent to a server.

## Development and deployment

Use Node.js 22.12+ and npm.

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

`npm test` covers the scene planner, recipe validation (including malicious input), part geometry budgets, scoped edits, link round trips, the online client and the Worker with mocked providers (quota, timeouts, refusals, bad keys and exhausted budgets), and a scan for committed keys.

To point the site at a deployed planner, set the **public** Worker URL when building. Never put API keys in `VITE_` variables:

```sh
VITE_CALYX_PLANNER_URL=https://calyx-planner.<your-subdomain>.workers.dev/plan npm run build
```

Without it, the online switch is hidden and everything runs locally.

The production build in `dist/` uses relative URLs. Run `npm run deploy` to publish it to the `gh-pages` branch of the configured origin. In GitHub Settings → Pages, use **Deploy from a branch**, **gh-pages**, **/ (root)**. No server, API keys or external assets are required at runtime. The optional planner Worker is deployed separately.

### Source

- `src/planner.ts` plans scenes and conversational edits on the device. `src/recipe.ts` and `src/part.ts` define and validate the versioned scene recipe and compile it into layers. `src/parts.ts` builds revolved, swept, clustered and compound parts. `src/skin.ts` samples meshes into particles by triangle area. `src/hud.ts` draws the piece trackers. `src/remote.ts` is the opt-in online planner client.
- `worker/` is the optional Cloudflare Worker planner. See [worker/README.md](worker/README.md).
- `src/design.ts` interprets flower descriptions. `src/note.ts` draws cards and encodes gift links.
- `src/garden.ts` and `src/particles.ts` generate geometry and bake lighting.
- `src/light.ts` handles GPU animation, bloom, the three looks and the ASCII atlas.
- `src/solid.ts` lights the Solid look. `Caster` in `src/particles.ts` replays a flower's own recipe as a fine mesh, so both looks share one shape.
- `src/sprinkle.ts` turns the keepsakes' surfaces into grains. `src/backdrops.ts` paints the backgrounds. `src/seals.ts` models the wax seals.
- `src/photo.ts` handles local image reconstruction. `src/cutout.ts`, `src/subject.worker.ts` and `src/editor.ts` handle segmentation and brush edits.
- `src/main.ts` coordinates controls, gestures and the gallery.
- `src/music.ts` schedules procedural music using the Web Audio API.
- `src/gallery.ts` and `src/export.ts` manage local persistence and image export.
- `src/share.ts` lists the share pages, `vite.config.ts` writes them after a build and `scripts/previews.cjs` draws their pictures and the site icons.
- `src/video.ts` films the scene with [Mediabunny](https://mediabunny.dev) ([MPL-2.0](public/licenses/mediabunny.txt)), `src/qr.ts` draws codes with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT). Both load only when used.
- `src/occasions.ts` and `src/facts.ts` hold the words for occasions and flowers. `src/mixer.ts`, `src/browser.ts` and `src/tilt.ts` are the bouquet mixer, the flower browser and tilting.
- `src/words.ts` draws the small type that every ASCII view is woven from. By default the letters spell the name of what is on screen.

Typography is Cormorant Garamond, Manrope, Dancing Script, Great Vibes and [JetBrains Mono](public/licenses/JetBrainsMono.txt) via Fontsource. Interface icons are from Lucide.


## AI and studio sources

- `src/bloom.worker.ts` uses [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) with [Xenova's quantized ONNX conversion and vocabulary](https://huggingface.co/Xenova/all-MiniLM-L6-v2) under Apache 2.0. Model SHA-256 is `afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1`.
- `src/vision.worker.ts` uses [OpenAI CLIP](https://github.com/openai/CLIP) via [Xenova's ViT-B/32 conversion](https://huggingface.co/Xenova/clip-vit-base-patch32) with the [MIT license](public/licenses/CLIP.txt). Vision ONNX SHA-256 is `583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299`. Rebuild `src/vision.bin` after label or collection image changes with `python scripts/vision.py tokenizer.json text_model_quantized.onnx` using the matching Xenova files, NumPy, Pillow, tokenizers and ONNX Runtime.
- `src/botany.json`, `src/structures.json`, `src/traits.json` and `src/themes.json` contain the references. Append new profiles to preserve saved indexes. With NumPy and ONNX Runtime installed, run `python scripts/encode.py` to rebuild `src/botany.bin`. This is only needed after changing the references.
- `src/magic.ts` supplies time-driven particle effects. `src/studio.ts`, `src/assembly.ts` and `src/ornaments.ts` build and edit the arrangement. `src/arrangement.ts` uses fflate to pack and validate link data.

## Background removal credits

Subject detection uses [U²-Net](https://github.com/xuebinqin/U-2-Net) by Xuebin Qin and colleagues, with the [U²-Netp ONNX weights distributed by rembg](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) and [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). The unmodified model file has SHA-256 `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`. License texts are included in [public/licenses](public/licenses).
