import json
import math
import random
import cairo
from seven_levels_kit import background, glow, hex_rgb, mix, polyline, vignette

# connections, meta: the seven tracks as seven constellations around an open
# centre, read from seven_levels.json and seven_levels_connections.json, so
# the picture can't drift from the data. each track is an anchor on a
# circle, in reading order clockwise from the top, and its seven levels are
# stars on a small regular heptagon around it, growing from level 1 to 7,
# clockwise from the top. all 21 pairs of tracks are joined by a straight
# line that fades from one track's color to the other's, and brief 08's ten
# strong links are drawn brighter and wider. the 21 chords of a regular
# heptagon never pass nearer the centre than 0.22 of its radius, so the
# middle stays open: no track is the hub.

WIDTH, HEIGHT = 1600, 2000
SEED = 801
random.seed(SEED)

surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, WIDTH, HEIGHT)
ctx = cairo.Context(surface)

NEUTRAL = (0.62, 0.64, 0.70)   # the ground: no track's color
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
links = [(e["source"], e["target"], e["strong"]) for e in connections["meta_edges"]]

assert len(tracks) == 7
assert len(links) == 21
assert len({frozenset(link[:2]) for link in links}) == 21
assert sum(strong for *_, strong in links) == 10

# -------------------------
# The layout: seven anchors on a circle, seven stars around each
# -------------------------
CX, CY = 800, 1000
RADIUS = 550          # the anchors' circle
STAR_RING = 80        # a constellation's heptagon
CLEARANCE = 120       # where a link starts, from its anchor


def polar(cx, cy, r, k, n):
    """The k-th of n points on a circle, clockwise from the top."""
    a = -math.pi / 2 + 2 * math.pi * k / n
    return cx + r * math.cos(a), cy + r * math.sin(a)


anchor = {t: polar(CX, CY, RADIUS, k, 7) for k, t in enumerate(tracks)}
stars = {t: [polar(*anchor[t], STAR_RING, k, 7) for k in range(7)] for t in tracks}

# the nearest any chord passes to the centre: R cos(3 pi / 7), about 0.22 R
nearest = min(
    abs((ax - CX) * (by - CY) - (bx - CX) * (ay - CY)) / math.dist((ax, ay), (bx, by))
    for (ax, ay), (bx, by) in ((anchor[s], anchor[t]) for s, t, _ in links)
)
assert nearest > 0.22 * RADIUS, nearest


def link_ends(s, t):
    (ax, ay), (bx, by) = anchor[s], anchor[t]
    d = math.dist((ax, ay), (bx, by))
    ux, uy = (bx - ax) / d, (by - ay) / d
    return (ax + ux * CLEARANCE, ay + uy * CLEARANCE), (bx - ux * CLEARANCE, by - uy * CLEARANCE)


def fading_line(p, q, c0, c1, alpha, width):
    """A straight stroke whose color runs from c0 at p to c1 at q."""
    pat = cairo.LinearGradient(*p, *q)
    pat.add_color_stop_rgba(0.0, *c0, alpha)
    pat.add_color_stop_rgba(1.0, *c1, alpha)
    ctx.set_source(pat)
    ctx.set_line_width(width)
    ctx.move_to(*p)
    ctx.line_to(*q)
    ctx.stroke()


# -------------------------
# Drawing
# -------------------------
background(ctx, WIDTH, HEIGHT, NEUTRAL, CX, CY)
ctx.set_operator(cairo.OPERATOR_ADD)
ctx.set_line_cap(cairo.LINE_CAP_ROUND)

# each constellation's halo
for t in tracks:
    glow(ctx, *anchor[t], 230, color[t], 0.16)
    glow(ctx, *anchor[t], 120, color[t], 0.10)

# the 21 links: the faint ones first, then the strong ones over them
for s, t, strong in sorted(links, key=lambda link: link[2]):
    p, q = link_ends(s, t)
    a, b = mix(color[s], WHITE_HOT, 0.15), mix(color[t], WHITE_HOT, 0.15)
    if strong:
        fading_line(p, q, a, b, 0.06, 13.0)
        fading_line(p, q, a, b, 0.20, 5.0)
        fading_line(p, q, a, b, 0.80, 2.0)
    else:
        fading_line(p, q, a, b, 0.05, 6.0)
        fading_line(p, q, a, b, 0.30, 1.0)

# the constellations: a faint heptagon, and a star for each level
for t in tracks:
    c = color[t]
    pale = mix(c, WHITE_HOT, 0.55)
    ring = stars[t] + [stars[t][0]]
    polyline(ctx, [ring], c, 0.40, 1.0)
    polyline(ctx, [[anchor[t], p] for p in stars[t]], c, 0.10, 0.9)
    for k, (x, y) in enumerate(stars[t]):
        size = 1 + k / 6               # level 1 smallest, level 7 largest
        glow(ctx, x, y, 26 * size, c, 0.45)
        ctx.set_source_rgba(*pale, 0.95)
        ctx.arc(x, y, 3.2 * size, 0, 2 * math.pi)
        ctx.fill()
    glow(ctx, *anchor[t], 20, pale, 0.55)

vignette(ctx, WIDTH, HEIGHT, CX, CY)

surface.write_to_png("cc_pycairo/gen/seven_levels/connections_meta.png")
print("Saved connections_meta.png")
