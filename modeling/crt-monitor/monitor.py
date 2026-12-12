"""Build the Raster 15 monitor in Blender. Dimensions below are millimetres.

blender --background --factory-startup --python monitor.py
Add -- --render to write the four product views. --draft DIR keeps review
builds separate. --import-check renders and checks the exported model afresh.
"""

import argparse
import math
import struct
import sys
import tempfile
import zlib
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parents[1] / "public" / "models"
MM = 0.001
SCREEN_Z = 202
SCREEN_W = 292
SCREEN_H = 219
CORNER_STEPS = 8
SIDE_VENT_COLUMNS = 2
SIDE_VENT_PITCH = 40.5
VENT_LEAD = 4.725
VENT_BAY_LENGTH = VENT_LEAD + SIDE_VENT_COLUMNS * SIDE_VENT_PITCH + 8.775
VENT_BAY_END = 14 + VENT_BAY_LENGTH
BACK_FACE_Y = VENT_BAY_END + 39


def options():
    parser = argparse.ArgumentParser()
    parser.add_argument("--draft", type=Path)
    parser.add_argument("--render", action="store_true")
    parser.add_argument("--import-check", action="store_true")
    parser.add_argument("--evidence-dir", type=Path, help="Optional directory for inspection renders")
    parser.add_argument("--forms", action="store_true")
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])


def metres(coords):
    return tuple(v * MM for v in coords)


def linear(channel):
    v = channel / 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def finish(name, srgb, roughness, metal=0):
    mat = bpy.data.materials.new(name)
    rgba = (*[linear(c) for c in srgb], 1)
    mat.diffuse_color = rgba
    mat.use_nodes = True
    p = mat.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = rgba
    p.inputs["Roughness"].default_value = roughness
    p.inputs["Metallic"].default_value = metal
    return mat


def mesh(name, points, faces, mat, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata([metres(v) for v in points], [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    asset.objects.link(obj)
    obj.parent = root
    data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = smooth
    return obj


def rounded(hw, hh, radius, steps=CORNER_STEPS):
    """Counterclockwise 2D rounded rectangle, starting on its upper right."""
    r = min(radius, hw * 0.995, hh * 0.995)
    pts = []
    for quarter, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(steps + 1):
            t = (quarter + i / steps) * math.pi / 2
            pts.append((sx * (hw - r) + r * math.cos(t), sy * (hh - r) + r * math.sin(t)))
    return pts


def shell_ring(y, hw, hh, z, radius):
    return [(x, y, z + h) for x, h in rounded(hw, hh, radius)]


def loft(name, rings, mat, start=False, end=False, horizontal=False, skip=None):
    n = len(rings[0])
    faces = []
    for row in range(len(rings) - 1):
        for i in range(n):
            if skip and (row, i) in skip:
                continue
            a, b = row * n + i, row * n + (i + 1) % n
            faces.append((a, b, b + n, a + n) if horizontal else (a, a + n, b + n, b))
    if start:
        faces.append(tuple(reversed(range(n))) if horizontal else tuple(range(n)))
    if end:
        last = tuple(range((len(rings) - 1) * n, len(rings) * n))
        faces.append(last if horizontal else last[::-1])
    obj = mesh(name, [v for group in rings for v in group], faces, mat)
    for p in obj.data.polygons:
        if len(p.vertices) > 4:
            p.use_smooth = False
    return obj


def horizontal_cast(name, sections, mat):
    rings = [[(x, cy + y, z) for x, y in rounded(hw, hd, r)]
             for z, hw, hd, cy, r in sections]
    return loft(name, rings, mat, True, True, horizontal=True)


def front_cap(name, x, y, z, width, height, depth, radius, mat, edge=0.45):
    rings = []
    for inset, dy in [(edge, 0), (0.28 * edge, 0.25 * edge), (0, edge), (0, depth)]:
        rings.append([(x + u, y + dy, z + v) for u, v in
                      rounded(width / 2 - inset, height / 2 - inset, max(0.05, radius - inset), 5)])
    return loft(name, rings, mat, True, True)


def glass_y(x, h):
    return -179.5 + 5.8 * (2 * x / SCREEN_W) ** 2 + 3.8 * (2 * h / SCREEN_H) ** 2


def bezel_path(hw, hh, radius):
    """Subdivide even the straight edges where the bezel meets bowed glass."""
    path = rounded(hw, hh, radius)
    result = []
    for i, start in enumerate(path):
        result.append(start)
        if (i + 1) % (CORNER_STEPS + 1) == 0:
            end = path[(i + 1) % len(path)]
            for k in range(1, 12):
                result.append(tuple(a + (b - a) * k / 12 for a, b in zip(start, end)))
    return result


def glass_ring(hw, hh, radius, delta):
    return [(x, glass_y(x, h) + delta, SCREEN_Z + h) for x, h in bezel_path(hw, hh, radius)]


def face_casting():
    # The inner rim follows the tube, while the outside face stays molded flat.
    sections = [glass_ring(148, 111.5, 10.5, -1.0), glass_ring(149, 112.5, 11, -2.0)]
    profiles = [
        (-184.5, 158, 119.5, SCREEN_Z, 12), (-186.5, 160, 121.2, SCREEN_Z, 13),
        (-187, 162.5, 122.4, SCREEN_Z, 14), (-187, 175.5, 132.2, 200, 13),
        (-186.2, 177.8, 134.5, 200, 15), (-183.9, 180, 136.4, 200, 16),
        (-179.5, 181, 137.3, 200, 16.5), (-128, 180, 136.3, 200, 16),
        (-121.7, 179, 135.6, 200, 15.5), (-120.3, 177.8, 134.6, 200, 15)]
    sections += [[(x, y, z + h) for x, h in bezel_path(hw, hh, r)] for y, hw, hh, z, r in profiles]
    loft("Front bezel", sections, ivory)
    loft("Tube surround", [glass_ring(145.4, 109, 9.3, -0.25),
                            glass_ring(146.5, 110.1, 10.1, -0.85),
                            glass_ring(148.5, 112.2, 10.8, -0.65)], seal)
    loft("Cabinet parting line", [shell_ring(y, 177.4, 134.4, 200, 15)
                                  for y in (-120.7, -118.4)], seam)


def screen():
    nx, nz = 48, 36
    pts, faces, uv = [], [], []
    heights = {SCREEN_H * (j / nz - .5) for j in range(nz + 1)}
    # Follow the corner arc instead of cutting across it with one grid chord.
    for i in range(1, CORNER_STEPS + 1):
        offset = 10 * (1 - math.cos(i / CORNER_STEPS * math.pi / 2))
        heights.update((SCREEN_H / 2 - offset, -SCREEN_H / 2 + offset))
    heights = sorted(heights)
    for h in heights:
        rim = max(0, abs(h) - (SCREEN_H / 2 - 10))
        half = SCREEN_W / 2 - 10 + math.sqrt(100 - rim * rim)
        for i in range(nx + 1):
            x = half * (2 * i / nx - 1)
            pts.append((x, glass_y(x, h), SCREEN_Z + h))
            uv.append((x / SCREEN_W + 0.5, h / SCREEN_H + .5))
    for j in range(len(heights) - 1):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    obj = mesh("ScreenDisplay", pts, faces, glass)
    layer = obj.data.uv_layers.new(name="DisplayUV")
    for loop in obj.data.loops:
        layer.data[loop.index].uv = uv[loop.vertex_index]
    anchor = bpy.data.objects.new("ScreenAnchor", None)
    asset.objects.link(anchor)
    anchor.parent = root
    anchor.location = metres((0, glass_y(0, 0), SCREEN_Z))
    anchor.rotation_euler.x = math.pi / 2
    anchor.empty_display_type = "SINGLE_ARROW"
    anchor.empty_display_size = 0.015
    anchor["outwardAxisGLTF"] = "+Z"
    anchor["displaySizeMeters"] = [SCREEN_W * MM, SCREEN_H * MM]
    return obj


REAR = [
    (-118.9, 177.5, 134.5, 200, 15), (-117.3, 178.3, 135.1, 200, 16),
    (-110, 177.9, 134.8, 200, 17), (-88, 174, 132.5, 199, 19),
    (-75, 170, 128.6, 198, 20), (-49, 158, 116, 194.5, 21),
    (-14, 145, 104, 191, 20), (14, 140, 101, 189, 19),
    (VENT_BAY_END, 132, 93, 184, 17), (BACK_FACE_Y - 24, 130.8, 91.5, 183.6, 17),
    (BACK_FACE_Y - 11, 127.2, 88.5, 183, 17), (BACK_FACE_Y - 3, 121.8, 83, 183, 15),
    (BACK_FACE_Y - .6, 117.5, 79, 183, 14), (BACK_FACE_Y - .05, 115, 76.5, 183, 13),
    (BACK_FACE_Y, 113.5, 75, 183, 12.5)]


def rear_casting(detail):
    # Round transitions in the tube envelope; the vented bay stays ruled.
    def soften(profile):
        result = [profile[0]]
        for a, b in zip(profile, profile[1:]):
            for weight in (.25, .75):
                result.append(tuple(x + weight * (y - x) for x, y in zip(a, b)))
        return [*result, profile[-1]]

    nose, tail = soften(REAR[:8]), soften(REAR[8:])
    rings = [shell_ring(*s) for s in nose + tail]
    bay = len(nose) - 1
    stride = CORNER_STEPS + 1
    # Ranks of real inset openings replace three complete faces of the housing.
    keys = {(bay, stride - 1), (bay, 2 * stride - 1), (bay, 4 * stride - 1)}
    body = loft("Tapered tube housing", rings, shell, False, True, skip=keys if detail else None)
    normals = []
    for j, ring in enumerate(rings):
        for i in range(len(ring)):
            t = (i // stride + (i % stride) / CORNER_STEPS) * math.pi / 2
            nx, nz = math.cos(t), math.sin(t)
            prev = rings[max(0, j - 1)][i]
            after = rings[min(len(rings) - 1, j + 1)][i]
            slope = (nx * (after[0] - prev[0]) + nz * (after[2] - prev[2])) / (after[1] - prev[1])
            normals.append(Vector((nx, -slope, nz)).normalized())
    body.data.normals_split_custom_set([normals[loop.vertex_index] if face.use_smooth else (0, 1, 0)
                                        for face in body.data.polygons
                                        for loop in (body.data.loops[i] for i in face.loop_indices)])
    if not detail:
        return
    for edge, name, side in [(stride - 1, "Crown cooling slots", "top"),
                              (2 * stride - 1, "Port cooling slots", "side"),
                              (4 * stride - 1, "Starboard cooling slots", "side")]:
        n = len(rings[0])
        a, b = rings[bay][edge], rings[bay + 1][edge]
        c, d = rings[bay][(edge + 1) % n], rings[bay + 1][(edge + 1) % n]
        corner_normals = [normals[row * n + (edge + offset) % n]
                          for row, offset in ((bay, 0), (bay + 1, 0), (bay, 1), (bay + 1, 1))]
        perforated_panel(name, a, b, c, d, side, edge == 2 * stride - 1, corner_normals)


def perforated_panel(name, a, b, c, d, kind, reversed_height, corner_normals):
    a, b, c, d = map(Vector, (a, b, c, d))
    normal = (b - a).cross(c - a).normalized()
    if kind == "top":
        pitch = 7.38
        ranks = round((VENT_BAY_LENGTH - 20) / pitch)
        margin = (VENT_BAY_LENGTH - ranks * pitch) / 2
        us = [0, *[(margin + i * pitch) / VENT_BAY_LENGTH for i in range(ranks + 1)], 1]
        vs = [0, 0.07, 0.285, 0.50, 0.715, 0.93, 1]
    else:
        edges = [VENT_LEAD + i * SIDE_VENT_PITCH for i in range(SIDE_VENT_COLUMNS + 1)]
        us = [0, *[edge / VENT_BAY_LENGTH for edge in edges], 1]
        vs = [0, 0.115, 0.15, 0.185, 0.22, 0.68] + [0.68 + i * 0.035 for i in range(1, 9)] + [1]
        if reversed_height:
            vs = [1 - v for v in reversed(vs)]
    pts, faces, indices, surface_normals, on_skin = [], [], [], [], []
    na, nb, nc, nd = corner_normals
    cache = {}

    def vertex(u, v, depth=0):
        key = (round(u, 7), round(v, 7), depth)
        if key not in cache:
            cache[key] = len(pts)
            pts.append(a.lerp(b, u).lerp(c.lerp(d, u), v) - normal * depth)
            surface_normals.append(na.lerp(nb, u).lerp(nc.lerp(nd, u), v).normalized())
            on_skin.append(depth == 0)
        return cache[key]

    def add(ids, material=0):
        faces.append(ids)
        indices.append(material)

    for i, (u0, u1) in enumerate(zip(us, us[1:])):
        for j, (v0, v1) in enumerate(zip(vs, vs[1:])):
            out = [vertex(u1, v1), vertex(u0, v1), vertex(u0, v0), vertex(u1, v0)]
            is_hole = 0 < i < len(us) - 2 and 0 < j < len(vs) - 2
            if kind == "side":
                is_hole = is_hole and v1 - v0 < 0.05
            if not is_hole:
                add(out)
                continue
            w = (b - a).length * (u1 - u0)
            h = (c - a).length * (v1 - v0)
            hw, hh = (w / 2 - (1.65 if kind == "side" else 2.1),
                      h / 2 - (1.6 if kind == "side" else 2.1))
            rings = []
            for inset, depth in [(0, 0), (0.35, 0.48), (0.35, 2.7)]:
                ring = []
                for xx, yy in rounded(hw - inset, hh - inset, 0.9 - inset, 2):
                    ring.append(vertex((u1 + u0) / 2 + xx / (b - a).length,
                                       (v1 + v0) / 2 + yy / (c - a).length, depth))
                rings.append(ring)
            for k in range(4):
                for s in range(2):
                    n = 3 * k + s
                    add([out[k], rings[0][n + 1], rings[0][n]])
                n = (k + 1) % 4
                add([out[k], out[n], rings[0][3 * n], rings[0][3 * k + 2]])
            for row in range(2):
                for k, p in enumerate(rings[row]):
                    n = (k + 1) % len(rings[row])
                    add([p, rings[row][n], rings[row + 1][n], rings[row + 1][k]], row)
            add(rings[-1], 2)
    obj = mesh(name, pts, faces, shell, False)
    for mat in (vent_wall, seal):
        obj.data.materials.append(mat)
    for face, idx in zip(obj.data.polygons, indices):
        face.material_index = idx
        face.use_smooth = all(on_skin[i] for i in face.vertices)
    obj.data.normals_split_custom_set([surface_normals[obj.data.loops[j].vertex_index]
                                      if face.use_smooth else face.normal
                                      for face in obj.data.polygons for j in face.loop_indices])


def pedestal():
    horizontal_cast("Swivel foot", [
        (2.5, 130, 106, -32, 31), (4.3, 137, 111, -32, 34),
        (6, 139, 113, -32, 35), (10.5, 139, 113, -32, 35),
        (12.4, 138.4, 112.5, -32, 35), (16.5, 134, 109, -32, 33),
        (17.8, 131, 106, -32, 31), (18.4, 129, 104, -32, 30)], ivory)
    horizontal_cast("Foot pad", [(0, 126, 99, -23, 42), (4.5, 129, 101, -23, 42)], rubber)
    horizontal_cast("Swivel bearing", [(17.7, 98, 79, -27, 67),
                                        (23, 100, 81, -27, 68), (26, 97, 79, -27, 65)], seam)
    saddle = horizontal_cast("Tilt cradle", [(23, 96, 77, -26, 64), (27, 100, 80, -26, 66),
                                    (33, 102, 81, -29, 61), (42, 96, 78, -30, 48),
                                    (53, 88, 73, -30, 37), (71, 85, 71, -30, 29),
                                    (77, 87, 74, -31, 28)], shell)
    for v in saddle.data.vertices:
        blend = max(0, min(1, (v.co.z - .042) / .032))
        v.co.z += blend * max(0, v.co.y + .065) * .32
    # The control tray sits below the oversailing fascia and meets the saddle.
    tray = horizontal_cast("Underslung control tray", [
        (40, 146, 99, -72, 16), (41, 149, 101, -72, 17),
        (45, 153, 105, -72, 17), (48, 156, 107, -72, 16),
        (50, 157, 108, -72, 16), (63, 161, 108, -72, 16),
        (68, 161, 107.5, -72, 16), (74, 154, 99, -72, 16)], shell)
    for v in tray.data.vertices:
        v.co.z += max(0, v.co.y + .065) * .40
        v.co.x *= 1 - .23 * max(0, min(1, (v.co.y + .12) / .15))


def idle_picture():
    """Original, removable 4:3 raster study. Generate PNG without external art."""
    w, h = 768, 576
    y, x = np.mgrid[0:h, 0:w]
    x = (x + .5) / w
    y = 1 - (y + .5) / h
    night = np.array([10., 19., 28.])
    dusk = np.array([42., 46., 65.])
    horizon = .225 + .035 * x
    glow = np.exp(-((y - horizon) / .20) ** 2)[..., None]
    rgb = night + (dusk - night) * glow

    # A distant irregular skyline doubles as the dark reflection in the globe.
    ridge = horizon + .014 * np.cos(14 * x) + .010 * np.sin(29 * x + .8)
    rgb = np.where((y < ridge)[..., None], (20., 19., 31.), rgb)
    glowline = np.exp(-abs(y - (.21 - .079 * x)) / .008)[..., None]
    rgb += glowline * [183, 66, 49]
    for line in (.05, .103, .146, .175):
        rgb += np.exp(-abs(y - (line - .073 * x)) / .0018)[..., None] * [48, 20, 31]

    dx, dy = (x - .505) / .263, (y - .535) / (.263 * 4 / 3)
    along = dx * dx + dy * dy
    nz = np.sqrt(np.maximum(0., 1 - along))
    refl_y = 2 * dy * nz
    refl_x = 2 * dx * nz
    t = refl_y + .26 * refl_x + .22 * np.sin(2.7 * refl_x + .4)
    stops = [-1.65, -.84, -.47, -.28, -.15, -.08, .025, .08, .18, .37, .68, 1.5]
    palette = np.array([(154, 99, 139), (236, 148, 111), (255, 218, 158),
                        (253, 210, 146), (126, 87, 119), (79, 59, 106),
                        (222, 161, 178), (244, 202, 181), (188, 221, 201),
                        (135, 186, 183), (97, 140, 167), (160, 148, 202)])
    orb = np.stack([np.interp(t, stops, col) for col in palette.T], axis=-1)
    contour = np.exp(-((1 - np.sqrt(along)) / .014) ** 2)
    highlight = np.exp(-((dx + .63) ** 2 / .065 + (dy - .51) ** 2 / .19))
    orb += (contour * 32 + highlight * 49)[..., None]
    rgb = np.where((along <= 1)[..., None], orb, rgb)
    rows = np.arange(h)[:, None]
    raster = .77 + .23 * (.5 + .5 * np.cos(2 * np.pi * rows / 5))
    rgb *= raster[..., None]
    rgb *= (1 - .16 * ((x - .5) ** 2 * 2 + (y - .5) ** 2))[..., None]
    pixels = np.uint8(np.clip(rgb, 0, 255))

    node = glass.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = packed_rgb("Night orbit", pixels)
    node.label = "Removable idle artwork • 4:3"
    node.extension = "EXTEND"
    shader = glass.node_tree.nodes.get("Principled BSDF")
    for socket in ("Base Color", "Emission Color"):
        glass.node_tree.links.new(node.outputs["Color"], shader.inputs[socket])
    shader.inputs["Emission Strength"].default_value = .61
    shader.inputs["Coat Weight"].default_value = .20
    shader.inputs["Coat Roughness"].default_value = .15


def packed_rgb(name, pixels):
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    h, w = pixels.shape[:2]
    rows = b"".join(b"\0" + row.tobytes() for row in pixels)
    png = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b""))
    image = bpy.data.images.new(name, width=w, height=h, alpha=False)
    image.filepath_raw = "//" + name + ".png"
    image.source = "FILE"
    image.pack(data=png, data_len=len(png))
    return image


def molding_grain(plastics):
    """A repeatable fine molded finish, shared by the native and web materials."""
    size = 96
    rng = np.random.default_rng(15)
    height = rng.normal(0, 1, (size, size))
    height = (2 * height + np.roll(height, 1, 0) + np.roll(height, 1, 1)) / 4
    nx = (np.roll(height, -1, 1) - height) * .22
    ny = (np.roll(height, -1, 0) - height) * .22
    ns = np.stack((nx, ny, np.ones_like(nx)), axis=-1)
    ns /= np.linalg.norm(ns, axis=-1, keepdims=True)
    image = packed_rgb("Mold grain", np.uint8(np.rint((ns * .5 + .5) * 255)))
    image.colorspace_settings.name = "Non-Color"
    for mat in plastics:
        nodes = mat.node_tree.nodes
        texture = nodes.new("ShaderNodeTexImage")
        texture.image = image
        normal = nodes.new("ShaderNodeNormalMap")
        normal.inputs["Strength"].default_value = .33
        mat.node_tree.links.new(texture.outputs["Color"], normal.inputs["Color"])
        mat.node_tree.links.new(normal.outputs["Normal"], nodes.get("Principled BSDF").inputs["Normal"])
    for obj in asset.objects:
        if obj.type != "MESH" or not any(m in plastics for m in obj.data.materials):
            continue
        layer = obj.data.uv_layers.new(name="Plastic grain")
        for p in obj.data.polygons:
            # Box-project a 16 mm tile in each local face's dominant plane.
            axis = max(range(3), key=lambda k: abs(p.normal[k]))
            u, v = ((1, 2), (0, 2), (0, 1))[axis]
            for i in p.loop_indices:
                co = obj.data.vertices[obj.data.loops[i].vertex_index].co
                layer.data[i].uv = (co[u] / .016, co[v] / .016)


def lettering(name, word, x, y, z, size, mat, italic=0, tracking=1):
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = word
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.size = size * MM
    curve.space_character = tracking
    curve.shear = italic
    curve.resolution_u = 4
    curve.materials.append(mat)
    obj = bpy.data.objects.new(name, curve)
    asset.objects.link(obj)
    obj.parent = root
    obj.location = metres((x, y, z))
    obj.rotation_euler.x = math.pi / 2
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    return obj


def combine(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    first = objects[0]
    bpy.context.view_layer.objects.active = first
    if len(objects) > 1:
        bpy.ops.object.join()
    first.name = name
    first.data.name = name
    bpy.ops.object.select_all(action="DESELECT")
    return first


def stripe(x, y, z, width, height, lean, mat):
    return mesh("Pad print", [(x - width / 2, y, z), (x + width / 2, y, z),
                              (x + width / 2 + lean, y, z + height),
                              (x - width / 2 + lean, y, z + height)], [(0, 1, 2, 3)], mat, False)


def controls(ink, keys, violet, amber, led):
    sockets, graphite, printing = [], [], []
    printing.append(lettering("Model signature", "Raster 15", 3, -187.18, 74.3, 8.5, ink, italic=.17))
    for i, mat in enumerate((amber, violet, ink)):
        printing.append(stripe(-25.4 + i * 2.15, -187.19, 71.8, 1.48, 4.8, 1.8, mat))
    # Function keys occupy the recessed lower rail. Recesses and caps have
    # separate profiles so their dark reveal survives at oblique angles.
    adjustments = [(-70, 6.1, 6.1, ""), (-54, 6.1, 6.1, ""),
                   (-28, 17, 6.2, "MENU"), (-4, 17, 6.2, "–"),
                   (20, 17, 6.2, "+"), (44, 6.1, 6.1, "")]
    power_x, power_width = 64, 13.2
    left_edge = adjustments[0][0] - adjustments[0][1] / 2
    right_edge = power_x + power_width / 2
    row_center = (left_edge + right_edge) / 2
    for x, w, h, symbol in adjustments:
        x -= row_center
        sockets.append(front_cap("Key well", x, -180.35, 55.6, w + 1.7, h + 1.5, 1.1, h / 2 + .7, seal))
        graphite.append(front_cap("OSD key", x, -182.25, 55.6, w, h, 2.3, h / 2, keys, .68))
        if symbol:
            printing.append(lettering("Function legend", symbol, x, -182.29, 55.8,
                                      2.8 if symbol == "MENU" else 4.1, ivory))
    power_x -= row_center
    sockets.append(front_cap("Switch recess", power_x, -180.5, 55.6, 14.7, 13.3, 1.25, 2.0, seal))
    front_cap("Power key", power_x, -182.8, 55.6, power_width, 11.9, 2.8, 1.45, violet, .85)
    pts, faces = [], []
    for j in range(25):
        t = math.radians(117 + 306 * j / 24)
        for r in (2.0, 2.55):
            pts.append((power_x + r * math.cos(t), -182.87, 55.5 + r * math.sin(t)))
        if j:
            k = j * 2
            faces.append((k - 2, k - 1, k + 1, k))
    printing.append(mesh("Power mark", pts, faces, ink, False))
    printing.append(stripe(power_x, -182.87, 55.8, .63, 2.9, 0, ink))
    sockets.append(front_cap("Indicator bezel", 117, -187.38, 73.2, 4.8, 4.8, 1, 2.3, keys, .36))
    front_cap("Power indicator", 117, -187.73, 73.2, 3.2, 3.2, .8, 1.58, led, .34)
    combine(sockets, "Control wells and indicator surround")
    combine(graphite, "Adjustment keys")
    combine(printing, "Fascia silk screening")


def rear_details(ink, metal):
    # Build on the local face plane, then seat the entire assembly on the shell.
    parts = []
    def cap(x, depth, z, w, h, r, mat):
        return front_cap("Rear hardware", x, -depth, z, w, h, max(depth, .7) + .4,
                         r, mat, min(.34, min(w, h) / 6))
    parts.append(cap(0, .6, 143, 113, 31, 3, seam))
    parts.append(cap(0, 1.0, 143, 110, 28, 2.7, shell))
    parts.append(cap(-26, 1.9, 143, 31, 20.8, 2.3, rubber))
    # Five-sided IEC pocket with the three pins visible inside.
    outline = [(-11, -6.8), (11, -6.8), (11, 3.3), (7, 7.0), (-7, 7.0), (-11, 3.3)]
    pts = [(-26 + u, -2.02, 143 + v) for u, v in outline]
    parts.append(mesh("IEC inlet", pts, [tuple(range(len(pts)))], seal, False))
    for dx, dz in [(-5, -1), (0, 2), (5, -1)]:
        parts.append(cap(-26 + dx, 2.2, 143 + dz, 1.35, 4.6, .3, metal))
    parts.append(cap(22, 1.8, 143, 28, 11, 2.5, metal))
    pts = [(22 + x, -2.06, 143 + z) for x, z in [
        (-8, -3.3), (8, -3.3), (10, 2.9), (9.4, 3.5), (-9.4, 3.5), (-10, 2.9)]]
    parts.append(mesh("D-sub insert", pts, [tuple(range(6))], seal, False))
    for dx in (-12, 12):
        parts.append(cap(22 + dx, 2.15, 143, 2.25, 2.25, 1.1, rubber))
    for row in range(3):
        for col in range(5):
            parts.append(cap(22 + 2.65 * (col - 2) + .8 * (row % 2), 2.15,
                             143 + (row - 1) * 1.55, .85, .85, .4, metal))
    parts.append(cap(0, .33, 184, 64, 26, 1.2, ivory))
    for copy, z, sz in [("RASTER   /   R15", 189, 5), ("COLOR DISPLAY     ·     ANALOG RGB", 182.8, 2.5)]:
        parts.append(lettering("Service plate type", copy, 0, -.42, z, sz, ink))
    for i in range(26):
        parts.append(stripe((i - 12.5) * 1.22, -.42, 175.6, (.44, .86, .55)[i % 3], 3.8, 0, ink))
    for x in (-98, 98):
        for z in (124, 242):
            parts.append(cap(x, .35, z, 4.8, 4.8, 2.3, seam))
            parts.append(cap(x, .48, z, 3, .65, .25, rubber))
    result = combine(parts, "Rear service plate and connectors")
    from mathutils import Matrix
    rear_face = Matrix.Translation((0, BACK_FACE_Y * MM, 0)) @ Matrix.Rotation(math.pi, 4, "Z")
    result.matrix_world = rear_face @ result.matrix_world


def detailing():
    ink = finish("Screen print • warm graphite", (88, 82, 73), .6)
    keys = finish("Switch • charcoal ABS", (75, 72, 68), .42)
    violet = finish("Switch • dusty iris", (151, 145, 181), .39)
    amber = finish("Screen print • ochre", (188, 133, 81), .55)
    metal = finish("Connector • nickel", (155, 155, 151), .34, .76)
    led = finish("Indicator • green lens", (127, 206, 122), .23)
    p = led.node_tree.nodes.get("Principled BSDF")
    p.inputs["Emission Color"].default_value = (.19, .75, .20, 1)
    p.inputs["Emission Strength"].default_value = 1.4
    controls(ink, keys, violet, amber, led)
    rear_details(ink, metal)
    idle_picture()
    molding_grain((ivory, shell, violet, keys))


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def rig_object(name, data):
    obj = bpy.data.objects.new(name, data)
    studio.objects.link(obj)
    return obj


def camera(name, pos, target, scale=None, lens=64):
    data = bpy.data.cameras.new(name)
    obj = rig_object(name, data)
    obj.location = metres(pos)
    aim(obj, metres(target))
    data.clip_start = 0.01
    data.lens = lens
    if scale:
        data.type = "ORTHO"
        data.ortho_scale = scale * MM
    return obj


def light(name, pos, size, power, color, target, size_y=None):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size = size * MM
    data.size_y = (size_y or size) * MM
    data.energy = power
    data.color = color
    obj = rig_object(name, data)
    obj.location = metres(pos)
    aim(obj, metres(target))
    return obj


def studio_rig():
    cams = {
        "hero": camera("Hero • three-quarter", (477, -985, 359), (-5, -51, 166), lens=68),
        "front": camera("Front • elevation", (0, -570, 170), (0, 0, 170), 464),
        "side": camera("Right • profile", (570, 0, 170), (0, 0, 170), 464),
        "rear": camera("Rear • vents and connectors", (540, 790, 485), (0, 0, 166), lens=62)}
    ref = camera("Reference • front right", (445, -860, 112), (0, -35, 160), lens=53)
    ref.data.shift_x = -.095
    light("Key • tall silk", (-395, -515, 690), 390, 12, (1, .93, .81), (0, -90, 165), 510)
    light("Fill • broad bounce", (420, -200, 375), 550, 5.5, (.78, .87, 1), (0, 0, 145))
    light("Rim • overhead strip", (110, 295, 665), 320, 15, (1, .89, .71), (0, 15, 170), 130)
    light("Glass • narrow reflection", (-490, -488, 148), 38, .38, (.84, .92, 1), (-100, -175, 200), 290)
    return cams


def settings(draft):
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 8 if draft else 48
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "OPTIX"
        prefs.refresh_devices()
        gpu = [d for d in prefs.devices if d.type == "OPTIX"]
        if gpu:
            for d in prefs.devices:
                d.use = d in gpu
            scene.cycles.device = "GPU"
    except (RuntimeError, TypeError):
        pass
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 1000
    scene.render.resolution_percentage = 48 if draft else 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "AgX"
    scene.world = bpy.data.worlds.new("Soft neutral studio")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (.36, .42, .5, 1)
    bg.inputs[1].default_value = .32


def render_views(cams, directory, views):
    directory.mkdir(parents=True, exist_ok=True)
    # A temporary photographic sweep gives all projections a continuous horizon.
    profile = [(700, -.1)]
    for i in range(1, 25):
        t = math.pi / 2 * i / 24
        profile.append((700 + 480 * math.sin(t), 480 * (1 - math.cos(t)) - .1))
    profile.append((1180, 1800))
    rings = [[(r * math.cos(i * math.tau / 80), r * math.sin(i * math.tau / 80), z)
              for i in range(80)] for r, z in profile]
    sweep = loft("Temporary photographic sweep", rings, finish("Studio • graphite", (68, 76, 80), .87),
                 start=True, horizontal=True)
    sweep.parent = None
    for p in sweep.data.polygons:
        p.flip()
    # Render to fresh files before replacing the images open in review tools.
    with tempfile.TemporaryDirectory(dir=directory) as scratch:
        for name in views:
            # Orthographic elevations look horizontally through the contact plane.
            sweep.hide_render = name in {"front", "side"}
            scene.camera = cams[name]
            scene.render.filepath = str(Path(scratch) / (name + ".png"))
            bpy.ops.render.render(write_still=True)
        for name in views:
            filename = name + ".png"
            (Path(scratch) / filename).replace(directory / filename)
    bpy.data.objects.remove(sweep, do_unlink=True)


def check_import():
    display = bpy.data.objects["ScreenDisplay"]
    anchor = bpy.data.objects["ScreenAnchor"]
    assert display.type == "MESH" and anchor.type == "EMPTY"
    assert display.parent == anchor.parent == root
    data = display.data
    center = min(data.vertices, key=lambda v: (v.co - anchor.matrix_world.translation).length)
    assert (center.co - anchor.matrix_world.translation).length < 1e-6
    outward = anchor.matrix_world.to_quaternion() @ Vector((0, -1, 0))
    assert center.normal.dot(outward) > .9999
    uv = data.uv_layers.active.data
    for loop in data.loops:
        v = display.matrix_world @ data.vertices[loop.vertex_index].co
        expected = Vector((v.x / (SCREEN_W * MM) + .5, (v.z / MM - SCREEN_Z) / SCREEN_H + .5))
        assert (uv[loop.index].uv - expected).length < 1e-5
    assert all(im.packed_file for im in bpy.data.images if im.source == "FILE")
    assert not any(obj.type in {"LIGHT", "CAMERA"} for obj in bpy.data.objects)
    print("Verified screen center, outward normal, upright 4:3 UVs, embedded maps and asset-only scene.")


def main():
    global scene, asset, studio, root, ivory, shell, seam, rubber, glass, seal, vent_wall
    args = options()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    asset = bpy.data.collections.new("Raster 15 • monitor")
    studio = bpy.data.collections.new("Studio • cameras and lights")
    for collection in (asset, studio):
        scene.collection.children.link(collection)
    root = bpy.data.objects.new("Raster15", None)
    asset.objects.link(root)
    root.empty_display_size = .02
    ivory = finish("Warm ivory • molded ABS", (214, 205, 182), .43)
    shell = finish("Parchment • molded ABS", (194, 184, 161), .48)
    seam = finish("Case joint • umber", (90, 82, 69), .64)
    rubber = finish("Foot • graphite rubber", (54, 52, 46), .8)
    seal = finish("Tube gasket • charcoal", (33, 36, 33), .57)
    vent_wall = finish("Vent throat • warm shadow", (121, 113, 97), .65)
    glass = finish("Display • smoked phosphor glass", (38, 47, 47), .22)
    out = args.draft.resolve() if args.draft else HERE
    out.mkdir(parents=True, exist_ok=True)
    glb = (out if args.draft else PUBLIC) / "raster-15.glb"
    if args.import_check:
        bpy.data.objects.remove(root, do_unlink=True)
        bpy.ops.import_scene.gltf(filepath=str(glb))
        root = bpy.data.objects["Raster15"]
        check_import()
    else:
        face_casting()
        screen()
        rear_casting(not args.forms)
        pedestal()
        if not args.forms:
            detailing()
    settings(bool(args.draft))
    cams = studio_rig()
    scene.camera = cams["hero"]
    if args.import_check:
        render_views(cams, args.evidence_dir or out / "reimport", ["hero"])
        return
    bpy.ops.object.select_all(action="DESELECT")
    for obj in asset.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    glb.parent.mkdir(parents=True, exist_ok=True)
    # Keep the anchor's local +Z normal and +Y up in *both* host conventions.
    # The exporter already changes the basis of an empty's local coordinates.
    anchor = bpy.data.objects["ScreenAnchor"]
    anchor.rotation_euler.x = 0
    export_options = dict(export_format="GLB", use_selection=True, export_apply=True,
                          export_yup=True, export_extras=True, export_cameras=False,
                          export_lights=False, export_animations=False)
    bpy.ops.export_scene.gltf(filepath=str(glb), **export_options)
    # The landing shows unlit glass. Keep the illustrated material in the
    # standalone model and editable scene, and export a second delivery model.
    display = bpy.data.objects["ScreenDisplay"]
    off = glass.copy()
    off.name = "Display • powered-off glass"
    shader = off.node_tree.nodes.get("Principled BSDF")
    for socket in ("Base Color", "Emission Color"):
        for link in list(shader.inputs[socket].links):
            off.node_tree.links.remove(link)
    shader.inputs["Base Color"].default_value = (*map(linear, (21, 30, 32)), 1)
    shader.inputs["Emission Strength"].default_value = 0
    shader.inputs["Roughness"].default_value = .26
    display.active_material = off
    try:
        bpy.ops.export_scene.gltf(filepath=str(glb.with_name("raster-15-off.glb")), **export_options)
    finally:
        display.active_material = glass
        bpy.data.materials.remove(off)
    anchor.rotation_euler.x = math.pi / 2
    bpy.ops.object.select_all(action="DESELECT")
    for scr in bpy.data.screens:
        for area in scr.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.region_3d.view_rotation = cams["hero"].rotation_euler.to_quaternion()
                space.region_3d.view_distance = .73
                space.region_3d.view_location = (0, -.01, .167)
                space.shading.color_type = "MATERIAL"
                space.overlay.show_extras = False
                space.clip_start = .001
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "raster-15.blend"), compress=True)
    if args.render:
        render_views(cams, args.evidence_dir or out / "previews", ["hero", "front", "side", "rear"])


if __name__ == "__main__":
    main()
