"""Export evaluated triangles in the format read by scene.js."""
import collections
import gzip
from pathlib import Path
import struct

import bpy

# These props are replaced by interactive meshes in scene.js.
OMIT = ("Backdrop", "Print", "Folio", "Valley panorama", "Telemetry bar", "Editor line")


def material_group(obj, material):
    name = material.name
    if name.startswith("Evening garden"):
        return "garden"
    if obj.name.startswith("Sunlight canopy"):
        return "canopy"
    if name.startswith(("Oak board", "Oiled walnut")):
        return "wood"
    if name.startswith(("Honey flame", "Lamp silk", "Screen ")):
        return "lit"
    if name.startswith(("Aged brass", "Smoke glass", "Pearl")):
        return "brass"
    return "base"


def export_object(obj, graph, groups):
    evaluated = obj.evaluated_get(graph)
    mesh = evaluated.to_mesh()
    mesh.transform(evaluated.matrix_world)
    mesh.calc_loop_triangles()
    uv = mesh.uv_layers.active
    materials = []
    for material in mesh.materials:
        nodes = material.node_tree.nodes if material and material.node_tree else {}
        shader = nodes.get("Principled BSDF")
        if not shader:
            raise ValueError(f"{obj.name} needs a Principled BSDF material")
        color = shader.inputs["Base Color"].default_value
        rgb = tuple(round(min(1, max(0, c))**0.5 * 255) for c in color[:3])
        materials.append((material_group(obj, material), rgb))
    if not materials:
        raise ValueError(f"Assign a material to {obj.name}")
    vertices = [tuple(round(x * 3000) for x in v.co) for v in mesh.vertices]
    for triangle in mesh.loop_triangles:
        group, rgb = materials[triangle.material_index]
        for i, j in zip(triangle.vertices, triangle.loops):
            normal = mesh.vertices[i].normal if triangle.use_smooth else triangle.normal
            pos = vertices[i]
            if max(map(abs, pos)) > 32767 and group != "canopy":
                raise ValueError(f"{obj.name} is outside the coordinate range at {pos}")
            xyz = (max(-32767, min(32767, x)) for x in pos)
            groups[group].extend(struct.pack("<3h3b3B", *xyz, *(round(x * 127) for x in normal), *rgb))
            if group == "garden":
                groups[group].extend(struct.pack("<2f", *uv.data[j].uv))
    evaluated.to_mesh_clear()


scene = bpy.context.scene
scene.frame_set(1)
objects = [o for o in scene.objects if o.type == "MESH" and not o.hide_render and not o.name.startswith(OMIT)]
for obj in objects:
    obj.hide_set(False)
    for modifier in obj.modifiers:
        if modifier.type == "BEVEL":
            modifier.segments = min(modifier.segments, 2)
        if modifier.type == "SUBSURF":
            modifier.levels = 1
graph = bpy.context.evaluated_depsgraph_get()
groups = collections.defaultdict(bytearray)
for obj in objects:
    export_object(obj, graph, groups)
result = bytearray()
for name, data in groups.items():
    print(name, len(data))
    result.extend(struct.pack("<8sI", name.encode(), len(data)))
    result.extend(data)
if not result:
    raise ValueError("No geometry to export")
Path(__file__).with_name("house.gz").write_bytes(gzip.compress(result, compresslevel=6, mtime=0))
