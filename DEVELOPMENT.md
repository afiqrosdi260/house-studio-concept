# Editing and testing the house

## First change

Open [profile.js](profile.js) and edit the placeholder values. Run `npm run build`, open the root `index.html` and follow Work, About and Contact to check the result. If you use `npm run preview`, rebuild and refresh after changes. Stop the server with Ctrl+C.

| Change | Where to edit |
| --- | --- |
| Name, including the book and phone | `profile.name` |
| Hero heading and introduction | `content.title` has two parts. The second is italic. Edit `content.intro` for the paragraph. |
| Biography and work history | `content.about`, `content.experience` and `content.toolkit` |
| Contact links | `profile.email`, `profile.github` and `profile.linkedin`. Empty fields hide the links. |
| Résumé | An empty `profile.resume` uses the printable view. For a separate file, set a URL or ship the PDF beside the HTML. |
| Project cards | Edit the `projects` array. Each entry uses a name, type, image, summary, role and three title/description pairs. |

The current array generates four examples. To give each one different text, replace the map with four objects using the same fields. Keep the interactive sample fourth unless you also update the demo index and next-project logic in [app.js](app.js). The diagrams have three icons. The build accepts lowercase WebP filenames containing letters, numbers and hyphens in `media/`. Use the filename without its extension as the image key.

These are trusted source files. The app interpolates strings into HTML. Keep untrusted form input and external content out of the profile. Every matching WebP in the media folder is embedded, even when no card uses it. Check for private images and contact information before sharing your build.

## Editing the 3D scene

1. Open [blender/House.blend](blender/House.blend) in Blender 5.3. The scene contains packed textures. Switch out of camera view with Numpad 0 to inspect the rooms. Turn overlays back on for editing if needed.
2. Work on frame 1. Keep the house in its existing coordinate system. Use mesh objects with a Principled BSDF node named `Principled BSDF` and set its base color. The exporter reads the socket value and recognizes material prefixes in `material_group`. Arbitrary shader graphs do not transfer.
3. Save the scene and run `npm run model`. This replaces `house.gz`, `media/shade.webp` and the root preview. The scripts run in background Blender processes and leave the saved scene untouched.
4. Check the desktop and phone views, then try a room visit from the back of the house. Follow the return link and check that your orbit is restored.

If Blender is outside PATH, set the executable for the current shell before running the command.

**PowerShell**

```powershell
$env:BLENDER = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
npm run model
```

**macOS**

```sh
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender npm run model
```

On Linux, use the same environment variable if the executable is outside PATH.

### When moving furniture

- The browser adds the monitor faces, folio and phone in `furnish()` in [scene.js](scene.js). Update their coordinates after relocating a desk or table. The browser lighting is defined near the top of the same file.
- The camera reads target positions directly. Adjust close-up elevation and distance in `view()` in [camera.js](camera.js). The camera animation saved inside the Blender file is separate from the browser animation.
- The floor shading pass casts 24 rays per pixel over a 480 × 336 grid. The grid covers X from −10 to 10 and Y from −7.5 to 6.5. If the house grows, update both [shade.py](blender/shade.py) and the `floorShade` UV mapping in the shader.
- The exporter accepts positions within roughly ±10.92 units on each axis. The canopy is clipped to this range. Preserve the named exclusions for the backdrop and the props that the browser replaces.
- The still images and README screenshots are independent assets. Regenerating the mesh does not update them. Check [asset terms](ASSETS.md) before publishing a derivative.

## Testing

| Command | What it checks |
| --- | --- |
| `npm test` | Rebuilds the standalone page and checks embedded resources, the binary mesh structure, profile fields and Blender file header. |
| `npm ci` | Installs the pinned Playwright Core development dependency for the browser suite. |
| `npm run test:browser` | Runs the interaction and shortcut tests using locally installed Chrome. |
| `npm run pages` | Rebuilds both the root preview and the version under `docs/`. |

The browser tests cover 320 × 568, 390 × 844, 820 × 1080, 844 × 390 and 1440 × 900. They exercise rotation, camera return, pan, pinch, keyboard input, reset, room navigation and the sample search. The second suite checks marker visibility every 10 degrees at default zoom and clicks each monitor shortcut. Touch is emulated. Run a physical device check before relying on a new touch layout.

### Troubleshooting

- **Empty scene** — Check WebGL 2, hardware acceleration and browser support for gzip via `DecompressionStream`. Open the generated HTML instead of the template.
- **Missing model after export** — Check the Blender console for unnamed materials, out-of-range positions and missing garden UVs. Correct the source before running the model command again.
- **Browser executable missing** — Install Chrome or set `BROWSER_CHANNEL` to an installed Playwright-supported Chromium channel such as `msedge`.
- **Preview port in use** — Set `PORT` to another local port before starting the preview.

## GitHub Pages

Run `npm run pages`, then commit the updated `docs/index.html` with the source changes. Keep `docs/.nojekyll` in place. In the repository’s Pages settings choose **Deploy from a branch**, **main** and **/docs**. Check the deployment result before linking to the live site. The offline preview works independently of Pages.

[GitHub’s publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
