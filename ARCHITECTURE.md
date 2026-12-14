# Inside House Studio

The browser draws the rooms from triangle data. A separate HTML layer provides links, menus, project pages and the reading view. The house, desk, book cover and phone share a single Three.js scene.

## From scene to screen

```mermaid
flowchart LR
  A[House.blend] --> B[export.py]
  A --> C[shade.py]
  B --> D[house.gz]
  C --> E[shade.webp]
  D --> F[build.cjs]
  E --> F
  G[Profile, app and styles] --> F
  H[Three.js and textures] --> F
  F --> I[Offline HTML]
  I --> J[WebGL scene]
  I --> K[HTML navigation]
```

| Source | Responsibility |
| --- | --- |
| [build.cjs](build.cjs) | Reads local assets, embeds them as data, checks the combined script syntax and writes one HTML file. |
| [template.html](template.html) | Supplies the document shell, loading view and mobile menu. |
| [profile.js](profile.js) | Holds the identity, biography, experience, contact fields and four project entries. |
| [scene.js](scene.js) | Decodes the mesh, builds materials, lights the rooms and creates the clickable objects. |
| [app.js](app.js) | Renders the current hash route, book, project tabs, command menu and local search sample. |
| [camera.js](camera.js) | Handles input, camera travel, raycasting, room markers and reduced motion. |
| [style.css](style.css) and [live.css](live.css) | Define the portfolio layout and the WebGL layer, in that order. |

The script order matters. The scene begins loading before the router displays the first view. The camera waits for the scene to be ready, then reuses its canvas while the HTML changes. The renderer draws on input, resize and animation frames. An idle house needs no continuous render loop.

## Interaction model

| Marker | Approach | Action | Destination |
| --- | --- | --- | --- |
| Work | `#desk` | Select the monitor | `#workspace` and the four shortcuts |
| About | `#cover` | Open the book | `#about` and `#experience` |
| Contact | `#phone` | Select the phone | `#contact` |

The same array order connects the marker labels, target meshes and camera presets. The camera projects each mesh center into CSS pixels. When targets overlap, labels can move upward. Markers outside the useful viewport are hidden. The menu and mobile directory provide other ways into the content.

A pose stores the focus point, azimuth, elevation, distance and viewport offset. Dragging updates the orbit. Room travel uses the shortest angular difference, raises the camera above the partitions, then closes in on the target. The return trip restores the saved orbit during the same session. The route hash identifies the destination without storing a precise camera pose.

The monitor uses a ray intersection and texture coordinates to distinguish its four shortcuts. The book and phone have separate hit surfaces. The pages beyond those surfaces are HTML. The terminal recognizes five navigation commands. The sample guide uses local keyword matches and sends no queries to a service.

## Geometry contract

[blender/export.py](blender/export.py) writes gzip-compressed, little-endian binary data. Each block begins with an eight-byte, zero-padded ASCII group name and a four-byte unsigned payload length. Every three consecutive vertices form one triangle.

| Vertex field | Encoding | Decoder |
| --- | --- | --- |
| World position | Three signed 16-bit integers | Divide by 3000 |
| Normal | Three signed 8-bit integers | Divide by 127 |
| Base color | Three unsigned bytes | Divide by 255, then square |
| Garden UV only | Two 32-bit floats | Use directly |

Ordinary vertices take 12 bytes. Garden vertices take 20. Geometry is grouped as base, wood, brass, lit, garden and canopy. The canopy casts shadows without appearing as a floating roof. The browser uses Z up, matching Blender. The default mesh includes 3D furniture, while the browser constructs the interactive monitor faces, book and phone separately.

## Design lessons

The first prototype switched among 29 rendered angles. It limited orbit to 28 degrees, and every room visit started from the same viewpoint. Using a single scene keeps the arrival aligned with the object the visitor selected.

An illustrated desk can look convincing in isolation and still make a transition feel broken when the previous frame shows a different monitor. Placing the illustration on a physical screen preserves the camera path. The remaining change to a flat interface happens after the visitor activates the object.

The single-file build trades a larger initial download for offline portability. The model is optimized for this particular house. Material grouping loses Blender object names in the runtime geometry, and the camera uses explicit waypoints rather than collision detection. Moving a wall or desk calls for a visual check of the approach.
