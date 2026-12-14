# House Studio

I built this interactive house as a portfolio idea. I changed my mind and chose a different direction for my portfolio, so I’m keeping this prototype here as a record of the experiment.

The name, work history, projects, education and contact information are placeholders.

![Cutaway view of the 3D house with Work, About and Contact markers](docs/images/explore.webp)

| Work | About | Contact |
| :---: | :---: | :---: |
| ![Workspace monitor with project shortcuts](docs/images/desk.webp) | ![About me book on the coffee table](docs/images/cover.webp) | ![Phone showing the contact screen](docs/images/phone.webp) |

## Run locally

Run `node build.cjs` from this folder, then open `index.html` in a browser with WebGL 2. The build uses Node.js built-ins and the bundled Three.js library. The generated HTML works offline.

## Explore

Drag to orbit, scroll or pinch to zoom, and Shift-drag or use two fingers to pan. Select the monitor to browse sample projects, the book to read the profile, or the phone to see contact options. Escape steps back.

## Files

- `profile.js` contains the sample identity and project entries.
- `app.js` contains the portfolio pages and demo.
- `scene.js` and `camera.js` render the house and handle camera movement.
- `house.gz` contains the exported mesh. The textures are in `media/`.
- Three.js r178 is distributed under the MIT license in `THREE-LICENSE.txt`.
