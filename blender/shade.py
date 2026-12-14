"""Bake floor occlusion in world space with Blender's bundled Python."""
import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

scene = bpy.context.scene
scene.frame_set(1)
vertices = []
faces = []
skip = ("Backdrop", "Sunlight canopy", "Oak flooring", "Porcelain tile", "Woven",
        "Folio", "Print", "Valley", "Evening garden")
for obj in scene.objects:
    if obj.type != "MESH" or obj.hide_render or obj.name.startswith(skip):
        continue
    start = len(vertices)
    vertices.extend(obj.matrix_world @ v.co for v in obj.data.vertices)
    faces.extend(tuple(start + j for j in p.vertices) for p in obj.data.polygons)
tree = BVHTree.FromPolygons(vertices, faces)

# Cosine-weighted directions on the upper hemisphere.
rays = []
for i in range(24):
    angle = i * 2.39996
    t = (i + 0.5) / 24
    rays.append(Vector((math.cos(angle)*t**0.5, math.sin(angle)*t**0.5, (1-t)**0.5)))

# The extent and origin must agree with floorShade in scene.js.
width, height = 480, 336
pixels = np.empty((height, width), dtype=np.float32)
for row in range(height):
    y = 6.5 - (row + 0.5) / 24
    for col in range(width):
        point = Vector((-10 + (col + 0.5) / 24, y, 0.04))
        shade = 0
        for ray in rays:
            distance = tree.ray_cast(point, ray, 1.9)[3]
            if distance is not None:
                shade += 1 / (1 + distance * 1.65)
        pixels[row, col] = max(0.18, 1 - shade/19)

# Small separable blur softens the individual sample rays.
for axis in (0, 1):
    padded = np.pad(pixels, ((1, 1), (1, 1)), mode="edge")
    if axis == 0:
        pixels = 0.24*padded[:-2, 1:-1] + 0.52*pixels + 0.24*padded[2:, 1:-1]
    else:
        pixels = 0.24*padded[1:-1, :-2] + 0.52*pixels + 0.24*padded[1:-1, 2:]
rgba = np.ones((height, width, 4), dtype=np.float32)
rgba[:, :, :3] = pixels[::-1, :, None]
image = bpy.data.images.new("Floor occlusion", width=width, height=height, float_buffer=True)
image.colorspace_settings.name = "Non-Color"
image.pixels.foreach_set(rgba.ravel())
scene.view_settings.view_transform = "Raw"
scene.view_settings.look = "None"
scene.view_settings.exposure = 0
scene.view_settings.gamma = 1
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.quality = 96
image.save_render(str(Path(__file__).with_name("shade.webp")), scene=scene)
