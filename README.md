# House Studio

I built this interactive house as a portfolio idea. Visitors could walk up to a monitor to see projects, open a book to read a profile, or select a phone to get in touch. I changed my mind and chose a different direction for my portfolio. I’m keeping the experiment here so others can explore how the 3D navigation works.

**[Download the offline demo](docs/index.html?raw=1)** · [Editable Blender scene](blender/House.blend) · [How it works](ARCHITECTURE.md) · [Development guide](DEVELOPMENT.md)

![Cutaway view of the house with Work, About and Contact markers](docs/images/explore.webp)

| Work | About | Contact |
| :---: | :---: | :---: |
| ![Workspace monitor with project shortcuts](docs/images/desk.webp) | ![About me book on the coffee table](docs/images/cover.webp) | ![Phone showing the contact screen](docs/images/phone.webp) |

## Try it

Save the demo as an HTML file and open it in a browser with WebGL 2 and gzip decompression support. The same file is available at `docs/index.html` in the repository. It includes the geometry, textures and Three.js, and works offline.

Choose **Explore the house** and select a room marker. The camera travels from your current viewpoint to the object. Select the object to open its content. Choose **House** to return to your previous viewpoint.

| Action | Desktop | Touch |
| --- | --- | --- |
| Orbit and tilt | Drag or focus the house and use the arrow keys | Drag with one finger |
| Pan | Shift-drag or right-drag | Slide two fingers |
| Zoom | Scroll or press + or − | Pinch |
| Restore the initial view | Reset view | Reset view |

Escape finishes a camera move or steps back. Reduced motion skips the travel. Header links and the mobile directory offer shortcuts.

The identity, career history, projects and contact information are placeholders. The terminal is a navigation menu. The search demo matches keywords in a sample design guide and makes no external requests.

## Build from source

Use Node.js 20 or newer. Clone this repository or extract the source ZIP. The viewer and build script need no package installation.

```sh
node build.cjs
```

Open the generated `index.html` at the project root, or run `npm run preview` for a local server. Edit [profile.js](profile.js) to change the sample content, then rebuild.

| Task | Command | Requirement |
| --- | --- | --- |
| Check the archive and build | `npm test` | Node.js |
| Test browser interactions | `npm ci` then `npm run test:browser` | Chrome |
| Regenerate geometry and floor shading | `npm run model` | Blender 5.3 |
| Refresh the GitHub Pages demo | `npm run pages` | Node.js |

## What changed during the experiment

The first version let visitors rotate through 29 stills, covering just 28 degrees. A room visit always started at the same angle. This version uses one real-time scene, a full horizontal orbit and camera paths that start wherever the visitor stopped. The monitor, book and phone remain in view as the camera approaches.

That makes exploring the house enjoyable, but it also adds steps for someone who only wants to read a case study. The direct links are there for that reason.

- [Architecture and design decisions](ARCHITECTURE.md) covers the camera, route map, render pipeline and mesh format.
- [Development and deployment](DEVELOPMENT.md) covers customization, Blender exports, tests, troubleshooting and Pages.
- [Visual asset inventory](ASSETS.md) distinguishes editable sources from generated files and still images.

## License

The original code and documentation use the [MIT license](LICENSE). The [visual assets](ASSETS.md) have separate terms. The bundled Three.js r178 library retains its [MIT notice](THREE-LICENSE.txt).
