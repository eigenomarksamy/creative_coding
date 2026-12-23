import json
import math
import random
import cairo
import numpy as np
from seven_levels_kit import background, glow, hex_rgb, luminous, mix, polyline, vignette

# connections, atomic: the 49 levels and the 49 curated bridges between
# them, read from seven_levels.json and seven_levels_connections.json, so the
# picture can't drift from the data. the layout is a seeded force layout:
# every level repels every other, each is held loosely to its track's place
# on a spoke, in the meta diagram's order, consecutive levels are springs,
# and each bridge pulls its two ends together. after every step each track
# is put back in its numeric order, level 1 nearest the centre and level 7
# farthest out, so the order survives the forces. the 14 bridges that run
# both ways share one line, 35 lines in all, each half drawn in the pattern
# of the bridge that leaves from its end, so two-way lines keep both types.
# the six relation types are told apart by stroke pattern: mechanism solid,
# foundation a double line, application dashes, analogy dots, tension a
# zigzag and distinction a line crossed by ticks. the six reading journeys
# glow beneath the bridges they follow, and also join the steps that have
# no bridge, such as two levels of one track.

WIDTH, HEIGHT = 1600, 2000
SEED = 802
random.seed(SEED)
rng = np.random.default_rng(SEED)

surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, WIDTH, HEIGHT)
ctx = cairo.Context(surface)

NEUTRAL = (0.62, 0.64, 0.70)   # the ground: no track's color
LINK = (0.78, 0.80, 0.86)      # the bridges: neutral, so the tracks keep the color
JOURNEY = (1.00, 0.92, 0.76)   # the reading journeys' warm light
WHITE_HOT = (0.97, 0.97, 1.00)

# -------------------------
# The data
# -------------------------
with open("seven_levels.json", encoding="utf-8") as f:
    registry = json.load(f)
with open("seven_levels_connections.json", encoding="utf-8") as f:
    connections = json.load(f)

tracks = [t["id"] for t in registry["tracks"]]
color = {t["id"]: hex_rgb(t["color"]) for t in registry["tracks"]}
levels = [f"{t}.{k}" for t in tracks for k in range(1, 8)]
index = {level: i for i, level in enumerate(levels)}

bridges = {(e["source"], e["target"]): e["type"] for e in connections["atomic_edges"]}
journeys = [
    [j["steps"][0]["source"]] + [s["target"] for s in j["steps"]]
    for j in connections["journeys"]
]

TYPES = ("mechanism", "foundation", "application", "analogy", "tension", "distinction")
assert len(levels) == 49
assert len(bridges) == len(connections["atomic_edges"]) == 49
assert set(bridges.values()) <= set(TYPES)
assert all(a in index and b in index for a, b in bridges)

# a line per connected pair: one-way, or two-way with a type for each half
lines = []
for (a, b), kind in bridges.items():
    if (b, a) in bridges:
        if a < b:
            lines.append((a, b, kind, bridges[(b, a)]))
    else:
        lines.append((a, b, kind, None))
assert len(lines) == 35

# -------------------------
# The layout
# -------------------------
# each track is an arc of one ring, in the meta diagram's order, clockwise
# from universe at the top, its levels clockwise from 1 to 7. the forces
# slide each level along its arc and a little in or out: every bridge is
# then a chord of the ring, which can't pass through another track.
CX, CY = 800, 1000
RING = 590             # the ring's radius
STEP = 5.4             # degrees between consecutive levels at rest
GAP = 4.0              # the least step, in degrees, from one level to the next
DEPTH = (-8.0, 8.0)    # how far a level may move in from the ring, and out


def track_angle(k):
    return -math.pi / 2 + 2 * math.pi * k / 7


home_angle = np.array([track_angle(k) + math.radians(STEP * (n - 3))
                       for k in range(7) for n in range(7)])
home = np.stack([CX + RING * np.cos(home_angle), CY + RING * np.sin(home_angle)], axis=1)

pairs = np.array([(index[a], index[b]) for a, b, *_ in lines])
chain = np.array([(7 * k + n, 7 * k + n + 1) for k in range(7) for n in range(6)])


def forces(p):
    d = p[:, None, :] - p[None, :, :]
    r2 = (d ** 2).sum(axis=2) + np.eye(49)
    f = (1.2e4 * d / (r2 ** 1.5)[:, :, None]).sum(axis=1)   # repulsion, 1 / r^2
    f += 0.035 * (home - p)                                  # the track's place
    for (i, j), k, rest in ((pairs.T, 0.0009, 0.0), (chain.T, 0.03, 0.0)):
        v = p[j] - p[i]
        length = np.linalg.norm(v, axis=1)[:, None]
        pull = k * (length - rest) * v / length              # springs along bridges and chains
        np.add.at(f, i, pull)
        np.add.at(f, j, -pull)
    return f


def constrain(p):
    """Keep every level near the ring, and each track in order clockwise."""
    rel = p - [CX, CY]
    radius = np.clip(np.hypot(rel[:, 0], rel[:, 1]), RING + DEPTH[0], RING + DEPTH[1])
    angle = np.arctan2(rel[:, 1], rel[:, 0])
    gap = math.radians(GAP)
    for k in range(7):
        rows = slice(7 * k, 7 * k + 7)
        # angles relative to the track's own direction, so none wraps past pi
        a = (angle[rows] - track_angle(k) + math.pi) % (2 * math.pi) - math.pi
        for _ in range(8):                                  # spread both ways, symmetrically
            for n in range(6):
                short = gap - (a[n + 1] - a[n])
                if short > 0:
                    a[n] -= short / 2
                    a[n + 1] += short / 2
        angle[rows] = a + track_angle(k)
    p[:, 0] = CX + radius * np.cos(angle)
    p[:, 1] = CY + radius * np.sin(angle)


pos = home + rng.normal(0.0, 6.0, home.shape)
STEPS = 900
for step in range(STEPS):
    move = forces(pos)
    cool = 0.9 * (1 - step / STEPS) + 0.05
    norm = np.linalg.norm(move, axis=1)[:, None]
    pos += move * np.minimum(1.0, 8.0 / np.maximum(norm, 1e-9)) * cool
    constrain(pos)

# every track ends in order clockwise, apart from the others, and every level clear of the rest
rel = pos - [CX, CY]
angle = np.arctan2(rel[:, 1], rel[:, 0])
for k in range(7):
    a = (angle[7 * k:7 * k + 7] - track_angle(k) + math.pi) % (2 * math.pi) - math.pi
    assert np.all(np.diff(a) >= math.radians(GAP) - 1e-9), tracks[k]
    assert abs(a).max() < math.pi / 7 - math.radians(3), (tracks[k], np.degrees(a))
closest = min(
    float(np.linalg.norm(pos[i] - pos[j])) for i in range(49) for j in range(i + 1, 49)
)
assert closest > 30, closest
assert pos[:, 0].min() > 170 and pos[:, 0].max() < 1430, pos[:, 0]
assert pos[:, 1].min() > 210 and pos[:, 1].max() < 1810, pos[:, 1]

at = {level: tuple(pos[index[level]]) for level in levels}
size = {level: 5.0 + 0.7 * (int(level.split(".")[1]) - 1) for level in levels}

# -------------------------
# Stroke patterns
# -------------------------


def trimmed(a, b):
    """The segment between two levels, stopping short of both markers."""
    (ax, ay), (bx, by) = at[a], at[b]
    d = math.dist((ax, ay), (bx, by))
    ux, uy = (bx - ax) / d, (by - ay) / d
    ta, tb = size[a] + 9, size[b] + 9
    return (ax + ux * ta, ay + uy * ta), (bx - ux * tb, by - uy * tb)


def pattern(p, q, kind, c, alpha):
    """Draw p to q in the relation's pattern, in color c."""
    (px, py), (qx, qy) = p, q
    d = math.dist(p, q)
    ux, uy = (qx - px) / d, (qy - py) / d
    nx, ny = -uy, ux
    if kind == "mechanism":
        polyline(ctx, [[p, q]], c, alpha, 1.3)
    elif kind == "foundation":
        o = 2.2
        polyline(ctx, [[(px + nx * o, py + ny * o), (qx + nx * o, qy + ny * o)],
                       [(px - nx * o, py - ny * o), (qx - nx * o, qy - ny * o)]], c, alpha, 1.0)
    elif kind == "application":
        ctx.set_dash([14.0, 8.0])
        polyline(ctx, [[p, q]], c, alpha, 1.3)
        ctx.set_dash([])
    elif kind == "analogy":
        ctx.set_dash([0.0, 7.0])
        polyline(ctx, [[p, q]], c, alpha, 2.6)
        ctx.set_dash([])
    elif kind == "tension":
        n = max(2, round(d / 11))
        zig = [(px + ux * d * i / n + nx * (2.6 if i % 2 else -2.6) * (0 < i < n),
                py + uy * d * i / n + ny * (2.6 if i % 2 else -2.6) * (0 < i < n))
               for i in range(n + 1)]
        polyline(ctx, [zig], c, alpha, 1.0)
    elif kind == "distinction":
        ticks = [[(px + ux * t + nx * 4.5, py + uy * t + ny * 4.5),
                  (px + ux * t - nx * 4.5, py + uy * t - ny * 4.5)]
                 for t in np.arange(6.0, d - 3.0, 14.0)]
        polyline(ctx, [[p, q]] + ticks, c, alpha, 1.0)
    else:
        raise ValueError(kind)


def arrowhead(tip, back, c, alpha):
    """A small filled arrowhead at tip, pointing away from back."""
    (tx, ty), (bx, by) = tip, back
    d = math.dist(tip, back)
    ux, uy = (tx - bx) / d, (ty - by) / d
    nx, ny = -uy, ux
    length, half = 11.0, 4.6
    ctx.set_source_rgba(*c, alpha)
    ctx.move_to(tx, ty)
    ctx.line_to(tx - ux * length + nx * half, ty - uy * length + ny * half)
    ctx.line_to(tx - ux * length - nx * half, ty - uy * length - ny * half)
    ctx.close_path()
    ctx.fill()


# -------------------------
# Drawing
# -------------------------
background(ctx, WIDTH, HEIGHT, NEUTRAL, CX, CY)
ctx.set_operator(cairo.OPERATOR_ADD)
ctx.set_line_cap(cairo.LINE_CAP_ROUND)
ctx.set_line_join(cairo.LINE_JOIN_ROUND)

# each track's halo, around its seven levels
for k, t in enumerate(tracks):
    cx, cy = pos[7 * k:7 * k + 7].mean(axis=0)
    glow(ctx, cx, cy, 230, color[t], 0.14)

# the journeys: a warm band along every step, so a step with no bridge is
# a glow and never a line that could be read as one of the six patterns
steps = {frozenset(step) for path in journeys for step in zip(path, path[1:])}
for path in journeys:
    for a, b in zip(path, path[1:]):
        band = [list(trimmed(a, b))]
        polyline(ctx, band, JOURNEY, 0.05, 15.0)
        polyline(ctx, band, JOURNEY, 0.11, 6.0)

# the 35 lines: one-way with an arrowhead at the target, two-way with one at
# each end. a bridge on a journey is drawn in its warm light, the rest dimmer
for a, b, kind, back in lines:
    p, q = trimmed(a, b)
    c, alpha = (JOURNEY, 0.95) if frozenset((a, b)) in steps else (LINK, 0.40)
    if back is None:
        pattern(p, q, kind, c, alpha)
        arrowhead(q, p, c, alpha)
    else:
        mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        pattern(p, mid, kind, c, alpha)
        pattern(mid, q, back, c, alpha)
        arrowhead(q, p, c, alpha)
        arrowhead(p, q, c, alpha)

# each track's order, a faint chain from level 1 to level 7, then the levels
for t in tracks:
    chain_points = [at[f"{t}.{n}"] for n in range(1, 8)]
    luminous(ctx, [chain_points], color[t], 0.35, 1.1)
for level in levels:
    c = color[level.split(".")[0]]
    x, y = at[level]
    glow(ctx, x, y, 7 * size[level], c, 0.55)
    ctx.set_source_rgba(*mix(c, WHITE_HOT, 0.5), 0.95)
    ctx.arc(x, y, size[level], 0, 2 * math.pi)
    ctx.fill()

vignette(ctx, WIDTH, HEIGHT, CX, CY)

surface.write_to_png("cc_pycairo/gen/seven_levels/connections_atomic.png")
print("Saved connections_atomic.png")
