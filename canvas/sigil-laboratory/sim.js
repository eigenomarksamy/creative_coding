// Sigil laboratory: symbolic geometry made from strokes by fixed rules.
//
// The sigil lives in the unit disk, a seal seen face on. Every stroke, the
// visitor's or the seed's own, goes through the same rules, in this order:
//
// 1. economy: the gesture is resampled and cut down to its main turns
//    (Ramer-Douglas-Peucker), so a wobbly line becomes a deliberate one.
// 2. order: each turn is pulled toward the nearest point of a polar
//    lattice, rings and spokes that share the sigil's symmetry.
// 3. variation: the seed nudges each turn, so the same gesture gives a
//    different, reproducible variant on every seed.
// 4. symmetry: the stroke is repeated by k turns, and mirrored if asked,
//    the dihedral group of the seal.
// 5. echoes: each repetition comes again, smaller and turned half a step,
//    nested toward the center.
// 6. ornament: the seed may mark a stroke's ends and sharp corners with a
//    dot, a ring, a bar, a fork or a cross. A tap is a mark of its own.
//
// With no strokes from the visitor, the seed draws a glyph of its own, a
// few walks over the lattice, so every seed is a sigil and a share link
// shows one. The seed also chooses the frame, the ink and the marks.
//
// Numbers only, no canvas and no DOM, so `node --test` can check all of it.
// A classic script, not a module, because the gallery has to work from
// file://: the browser gets the global SigilLaboratory and node gets
// module.exports. Every function depends only on its arguments.
//
// The geometry uses + - * /, integer operations and Math.sqrt, which IEEE
// 754 rounds exactly, so a seed, its parameters and the same strokes give
// the same sigil in every browser. Math.sin and Math.cos can differ between
// browsers, so turns come from turn() below, a fixed polynomial.

(function (root) {
    'use strict';

    // The generator, the parameter set and share links are every engine's,
    // in ../lib/engine-sim.js. Node finds it by path, and the page loads it
    // in a script before this one.
    const shared = typeof module !== 'undefined' && module.exports
        ? require('../lib/engine-sim.js')
        : root.EngineSim;
    if (!shared) {
        throw new Error('load ../lib/engine-sim.js before sim.js');
    }
    const { mulberry32, paramSet, streamSeed } = shared;

    // Strokes stay inside the lattice's outer ring, and the frame is drawn
    // just outside it
    const FIELD_RADIUS = 0.86;
    const RING_COUNT = 5;

    // A stroke starts anywhere inside the seal's edge
    const START_RADIUS = 1;

    // Bounds on what a sigil holds and on what the page draws
    const MAX_STROKES = 16;
    const MAX_RAW_POINTS = 600;
    const MAX_VERTICES = 48;

    // Points a page keeps from a gesture are at least this far apart
    const MIN_POINT_GAP = 0.004;

    // A gesture shorter than this is a tap, which leaves a mark
    const TAP_LENGTH = 0.02;

    // Resampling before simplifying, and the tolerance economy spans
    const RESAMPLE_SPACING = 0.006;
    const TOLERANCE_MIN = 0.003;
    const TOLERANCE_SPAN = 0.07;

    // How far variation can move a turn of a stroke, at its most
    const VARIATION_RADIUS = 0.05;

    // An interior vertex whose two segments turn by more than about 60°
    // is a corner, and may carry a dot
    const CORNER_COS = 0.5;

    // Each echo is this much smaller than the one before
    const ECHO_SCALE = 0.58;

    // Marks, in plot units at full size
    const MARK_SIZE = 0.022;
    const TERMINAL_MARKS = ['dot', 'ring', 'bar', 'fork', 'cross'];
    const TAP_MARKS = ['eye', 'dot', 'ring', 'cross'];

    // The sigil is traced in, the frame a group at a time and each stroke
    // together with its echoes, at this much of a group's cost per step
    const TRACE_STEP = 0.01;

    // Every parameter has a default and a range, and clampParams enforces
    // them. None of them is history: the picture is the strokes and these.
    const PARAMS = {
        symmetry: { default: 6, min: 1, max: 12, step: 1, integer: true, label: 'symmetry' },
        mirror: { default: 1, min: 0, max: 1, step: 1, integer: true, label: 'mirror', names: ['off', 'on'] },
        order: { default: 0.5, min: 0, max: 1, step: 0.01, label: 'order: pull to the lattice' },
        economy: { default: 0.4, min: 0, max: 1, step: 0.01, label: 'economy: fewer turns' },
        echoes: { default: 1, min: 0, max: 2, step: 1, integer: true, label: 'echoes' },
        ornament: { default: 0.3, min: 0, max: 1, step: 0.01, label: 'ornament' },
        variation: { default: 0.2, min: 0, max: 1, step: 0.01, label: 'variation by seed' },
        speed: { default: 240, min: 30, max: 1200, step: 10, integer: true, label: 'tracing speed' },
        seed: { default: 1, min: 0, max: 4294967295, step: 1, integer: true, label: 'seed' },
    };

    // Named parameter sets, curated so each one makes a different kind of
    // figure out of the same gesture. A preset leaves out the seed, so the
    // visitor's seed survives a change of preset. Each note says what the
    // rules do, which holds on every seed.
    const PRESETS = [
        {
            id: 'seal',
            label: 'seal',
            note: 'six-fold and mirrored: each stroke is drawn halfway to the lattice',
            params: { symmetry: 6, mirror: 1, order: 0.5, economy: 0.4, echoes: 1, ornament: 0.3, variation: 0.2 },
        },
        {
            id: 'rune',
            label: 'rune',
            note: 'no symmetry and nearly all lattice: each stroke becomes an angular letter',
            params: { symmetry: 1, mirror: 0, order: 0.9, economy: 0.75, echoes: 0, ornament: 0.8, variation: 0.05 },
        },
        {
            id: 'star',
            label: 'star',
            note: 'five-fold and mirrored, every turn on the lattice: strokes become the chords of a star',
            params: { symmetry: 5, mirror: 1, order: 1, economy: 0.8, echoes: 0, ornament: 0.3, variation: 0 },
        },
        {
            id: 'whorl',
            label: 'whorl',
            note: 'three-fold with no mirror, and two echoes turned inward: each stroke winds toward the center',
            params: { symmetry: 3, mirror: 0, order: 0.3, economy: 0.3, echoes: 2, ornament: 0.2, variation: 0.15 },
        },
        {
            id: 'rosette',
            label: 'rosette',
            note: 'twelve-fold with two echoes: a single stroke fills the circle',
            params: { symmetry: 12, mirror: 1, order: 0.25, economy: 0.25, echoes: 2, ornament: 0.2, variation: 0.1 },
        },
        {
            id: 'free-hand',
            label: 'free hand',
            note: 'four-fold, with your strokes kept nearly as you drew them',
            params: { symmetry: 4, mirror: 0, order: 0, economy: 0, echoes: 0, ornament: 0, variation: 0 },
        },
    ];

    // A share link holds the seed and every parameter, in this order, in
    // the format ../lib/engine-sim.js describes. Never the strokes, which
    // are what the visitor did, so a link shows the seed's own glyph:
    //
    //   seed=1&symmetry=6&mirror=1&order=0.5&economy=0.4&echoes=1&ornament=0.3&variation=0.2&speed=240
    const LINK_KEYS = ['seed', 'symmetry', 'mirror', 'order', 'economy', 'echoes', 'ornament', 'variation', 'speed'];

    const { clampParams, decodeLink, defaults, encodeLink, matchPreset } =
        paramSet(PARAMS, PRESETS, LINK_KEYS);

    // The glyph, the frame, the ink and each stroke's own choices draw from
    // separate streams of one seed: a new frame never moves a line
    const GLYPH_STREAM = 0x5bd1e995;
    const FRAME_STREAM = 0x27d4eb2f;
    const COLOR_STREAM = 0x165667b1;
    const STROKE_STREAM = 0xd3a2646c;

    // Turns, without Math.cos and Math.sin

    // [cos, sin] of t whole turns, from Taylor polynomials on an eighth of a
    // turn and exact quarter turns, in + - * / only. Within 2e-15 of the
    // true values, and the same bits in every browser.
    const TAU = 6.283185307179586;
    const SIN_TERMS = [];
    const COS_TERMS = [];
    for (let n = 0, f = 1; n < 20; n++) {
        f = n === 0 ? 1 : f * n;
        if (n % 2 === 1) {
            SIN_TERMS.push((((n - 1) / 2) % 2 === 0 ? 1 : -1) / f);
        } else {
            COS_TERMS.push(((n / 2) % 2 === 0 ? 1 : -1) / f);
        }
    }

    function turn(t) {
        const u = t - Math.floor(t);
        const quarter = Math.round(u * 4);
        const x = (u - quarter / 4) * TAU;
        const xx = x * x;
        let s = 0;
        let c = 0;
        for (let i = SIN_TERMS.length - 1; i >= 0; i--) {
            s = s * xx + SIN_TERMS[i];
        }
        for (let i = COS_TERMS.length - 1; i >= 0; i--) {
            c = c * xx + COS_TERMS[i];
        }
        s *= x;
        switch (quarter % 4) {
            case 0:
                return [c, s];
            case 1:
                return [0 - s, c];
            case 2:
                return [0 - c, 0 - s];
            default:
                return [s, 0 - c];
        }
    }

    // Transforms are 2×2 matrices [a, b, c, d]: x' = a x + b y, y' = c x + d y

    function multiply([a1, b1, c1, d1], [a2, b2, c2, d2]) {
        return [
            a1 * a2 + b1 * c2,
            a1 * b2 + b1 * d2,
            c1 * a2 + d1 * c2,
            c1 * b2 + d1 * d2,
        ];
    }

    function rotation(t, scale = 1) {
        const [c, s] = turn(t);
        return [c * scale, (0 - s) * scale, s * scale, c * scale];
    }

    // The k rotations of the seal, then, if mirrored, the k reflections:
    // a mirror in the horizontal axis, then each rotation
    function symmetryTransforms(k, mirror) {
        const out = [];
        for (let j = 0; j < k; j++) {
            out.push(rotation(j / k));
        }
        if (mirror) {
            for (let j = 0; j < k; j++) {
                const [c, s] = turn(j / k);
                out.push([c, s, s, 0 - c]);
            }
        }
        return out;
    }

    // An echo: smaller by ECHO_SCALE each time, and turned half a step of
    // the symmetry, so it sits between the lines it echoes
    function echoTransform(e, k) {
        let scale = 1;
        for (let i = 0; i < e; i++) {
            scale *= ECHO_SCALE;
        }
        return rotation(e / (2 * k), scale);
    }

    // The lattice: the center, and RING_COUNT rings of spokes. The spokes
    // are a multiple of the symmetry and include the horizontal axis, so
    // every rotation and mirror of the seal maps the lattice onto itself.
    function spokeCount(k) {
        return k * Math.max(2, Math.ceil(12 / k));
    }

    function lattice(k) {
        const spokes = spokeCount(k);
        const points = [0, 0];
        for (let ring = 1; ring <= RING_COUNT; ring++) {
            const r = (FIELD_RADIUS * ring) / RING_COUNT;
            for (let j = 0; j < spokes; j++) {
                const [c, s] = turn(j / spokes);
                points.push(r * c, r * s);
            }
        }
        return { spokes, rings: RING_COUNT, points };
    }

    // The point of the lattice at a ring and spoke, ring 0 being the center
    function latticePoint(lat, ring, spoke) {
        if (ring === 0) {
            return [0, 0];
        }
        const i = 2 * (1 + (ring - 1) * lat.spokes + spoke);
        return [lat.points[i], lat.points[i + 1]];
    }

    // Polylines are flat arrays: [x0, y0, x1, y1, ...]

    function polylineLength(points) {
        let total = 0;
        for (let i = 2; i < points.length; i += 2) {
            const dx = points[i] - points[i - 2];
            const dy = points[i + 1] - points[i - 1];
            total += Math.sqrt(dx * dx + dy * dy);
        }
        return total;
    }

    // Cumulative length at every vertex, starting at 0
    function cumulative(points) {
        const out = new Float64Array(points.length / 2);
        for (let i = 1; i < out.length; i++) {
            const dx = points[2 * i] - points[2 * i - 2];
            const dy = points[2 * i + 1] - points[2 * i - 1];
            out[i] = out[i - 1] + Math.sqrt(dx * dx + dy * dy);
        }
        return out;
    }

    // Every point inside a radius, held to its edge
    function clampToDisk(points, radius) {
        const out = points.slice();
        for (let i = 0; i < out.length; i += 2) {
            const r2 = out[i] * out[i] + out[i + 1] * out[i + 1];
            if (r2 > radius * radius) {
                const k = radius / Math.sqrt(r2);
                out[i] *= k;
                out[i + 1] *= k;
            }
        }
        return out;
    }

    // Points evenly spaced along a polyline, keeping its two ends
    function resample(points, spacing) {
        if (points.length <= 2) {
            return points.slice();
        }
        const out = [points[0], points[1]];
        let carried = 0;
        for (let i = 2; i < points.length; i += 2) {
            const x0 = points[i - 2];
            const y0 = points[i - 1];
            const dx = points[i] - x0;
            const dy = points[i + 1] - y0;
            const length = Math.sqrt(dx * dx + dy * dy);
            if (length === 0) {
                continue;
            }
            let along = spacing - carried;
            while (along <= length) {
                out.push(x0 + (dx * along) / length, y0 + (dy * along) / length);
                along += spacing;
            }
            carried = length - (along - spacing);
        }
        const n = points.length;
        const last = out.length;
        if (out[last - 2] !== points[n - 2] || out[last - 1] !== points[n - 1]) {
            out.push(points[n - 2], points[n - 1]);
        }
        return out;
    }

    // Distance from a point to a segment
    function segmentDistance(px, py, ax, ay, bx, by) {
        const dx = bx - ax;
        const dy = by - ay;
        const length2 = dx * dx + dy * dy;
        let t = length2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / length2;
        t = Math.max(0, Math.min(1, t));
        const ex = px - (ax + t * dx);
        const ey = py - (ay + t * dy);
        return Math.sqrt(ex * ex + ey * ey);
    }

    // Ramer-Douglas-Peucker: the fewest vertices that stay within tolerance
    // of the line, keeping its two ends
    function simplify(points, tolerance) {
        const count = points.length / 2;
        if (count <= 2) {
            return points.slice();
        }
        const keep = new Uint8Array(count);
        keep[0] = 1;
        keep[count - 1] = 1;
        const stack = [[0, count - 1]];
        while (stack.length > 0) {
            const [first, last] = stack.pop();
            let worst = -1;
            let worstDistance = tolerance;
            for (let i = first + 1; i < last; i++) {
                const d = segmentDistance(
                    points[2 * i], points[2 * i + 1],
                    points[2 * first], points[2 * first + 1],
                    points[2 * last], points[2 * last + 1],
                );
                if (d > worstDistance) {
                    worst = i;
                    worstDistance = d;
                }
            }
            if (worst !== -1) {
                keep[worst] = 1;
                stack.push([first, worst], [worst, last]);
            }
        }
        const out = [];
        for (let i = 0; i < count; i++) {
            if (keep[i]) {
                out.push(points[2 * i], points[2 * i + 1]);
            }
        }
        return out;
    }

    // Each vertex moved toward its nearest lattice point by strength, from
    // 0 (where it was drawn) to 1 (on the lattice)
    function snap(points, lat, strength) {
        if (strength <= 0) {
            return points.slice();
        }
        const out = points.slice();
        const grid = lat.points;
        for (let i = 0; i < out.length; i += 2) {
            const x = out[i];
            const y = out[i + 1];
            let best = 0;
            let bestDistance = Infinity;
            for (let j = 0; j < grid.length; j += 2) {
                const dx = grid[j] - x;
                const dy = grid[j + 1] - y;
                const d = dx * dx + dy * dy;
                if (d < bestDistance) {
                    best = j;
                    bestDistance = d;
                }
            }
            out[i] = x + (grid[best] - x) * strength;
            out[i + 1] = y + (grid[best + 1] - y) * strength;
        }
        return out;
    }

    // Consecutive vertices at the same place become one
    function dedupe(points) {
        const out = [points[0], points[1]];
        for (let i = 2; i < points.length; i += 2) {
            const dx = points[i] - out[out.length - 2];
            const dy = points[i + 1] - out[out.length - 1];
            if (dx * dx + dy * dy > 1e-12) {
                out.push(points[i], points[i + 1]);
            }
        }
        return out;
    }

    // A point in the disk of a radius, drawn by rejection from its square
    function inDisk(random, radius) {
        let x, y;
        do {
            x = 2 * random() - 1;
            y = 2 * random() - 1;
        } while (x * x + y * y > 1);
        return [x * radius, y * radius];
    }

    function unit(dx, dy) {
        const length = Math.sqrt(dx * dx + dy * dy);
        return length === 0 ? [1, 0] : [dx / length, dy / length];
    }

    // One stroke through the rules: from the points as drawn, in plot
    // units, to the line the sigil repeats and the marks it carries. index
    // is the stroke's place in the sigil, which gives it its own streams of
    // the seed. A change to one rule never changes another's choices:
    // variation and the marks draw from separate streams.
    function shapeStroke(raw, index, params, lat) {
        const strokeSeed = streamSeed(params.seed, (STROKE_STREAM + Math.imul(index + 1, 0x9e3779b1)) >>> 0);
        const nudge = mulberry32(streamSeed(strokeSeed, 1));
        const marking = mulberry32(streamSeed(strokeSeed, 2));

        const held = clampToDisk(raw, FIELD_RADIUS);
        const tap = held.length <= 2 || polylineLength(held) < TAP_LENGTH;

        let points;
        if (tap) {
            points = [held[0], held[1]];
        } else {
            const length = polylineLength(held);
            const spacing = Math.max(RESAMPLE_SPACING, length / MAX_RAW_POINTS);
            const even = resample(held, spacing);
            let tolerance = TOLERANCE_MIN + params.economy * TOLERANCE_SPAN;
            points = simplify(even, tolerance);
            while (points.length / 2 > MAX_VERTICES) {
                tolerance *= 1.5;
                points = simplify(even, tolerance);
            }
        }

        points = snap(points, lat, params.order);

        // The seed's nudge, the same number of draws for every vertex
        const reach = VARIATION_RADIUS * params.variation;
        for (let i = 0; i < points.length; i += 2) {
            const [dx, dy] = inDisk(nudge, 1);
            points[i] += dx * reach;
            points[i + 1] += dy * reach;
        }
        points = dedupe(clampToDisk(points, FIELD_RADIUS));

        // The marks: a tap is always one, and a line's ends and corners
        // carry one by the seed's choice, as often as ornament asks. The
        // draws come in a fixed order, so ornament changes how many, never
        // which.
        const marks = [];
        const startChance = marking();
        const startKind = marking();
        const endChance = marking();
        const endKind = marking();
        const tapKind = marking();

        if (points.length === 2) {
            marks.push({
                kind: TAP_MARKS[Math.floor(tapKind * TAP_MARKS.length)],
                x: points[0],
                y: points[1],
                dx: 1,
                dy: 0,
                size: 1.4,
            });
            return { points, marks, tap: true };
        }

        const n = points.length;
        if (startChance < params.ornament) {
            const [dx, dy] = unit(points[0] - points[2], points[1] - points[3]);
            marks.push({
                kind: TERMINAL_MARKS[Math.floor(startKind * TERMINAL_MARKS.length)],
                x: points[0],
                y: points[1],
                dx,
                dy,
                size: 1,
            });
        }
        if (endChance < params.ornament) {
            const [dx, dy] = unit(points[n - 2] - points[n - 4], points[n - 1] - points[n - 3]);
            marks.push({
                kind: TERMINAL_MARKS[Math.floor(endKind * TERMINAL_MARKS.length)],
                x: points[n - 2],
                y: points[n - 1],
                dx,
                dy,
                size: 1,
            });
        }
        for (let i = 2; i < n - 2; i += 2) {
            const chance = marking();
            const [ux, uy] = unit(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
            const [vx, vy] = unit(points[i + 2] - points[i], points[i + 3] - points[i + 1]);
            if (ux * vx + uy * vy < CORNER_COS && chance < params.ornament * 0.5) {
                marks.push({ kind: 'dot', x: points[i], y: points[i + 1], dx: ux, dy: uy, size: 0.7 });
            }
        }
        return { points, marks, tap: false };
    }

    // The seed's own glyph: two to four walks over the lattice, each from a
    // point in the seal's first sector, and sometimes a mark. They are
    // strokes like the visitor's, and go through the same rules.
    const WALK_MOVES = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

    function seedGlyph(params, lat) {
        const random = mulberry32(streamSeed(params.seed, GLYPH_STREAM));
        const k = params.symmetry;
        const sector = lat.spokes / k;
        const strokes = [];

        const count = 2 + Math.floor(random() * 3);
        for (let i = 0; i < count; i++) {
            let ring = 1 + Math.floor(random() * lat.rings);
            let spoke = Math.floor(random() * sector);
            const walk = [...latticePoint(lat, ring, spoke)];
            const steps = 2 + Math.floor(random() * 4);
            for (let s = 0; s < steps; s++) {
                const [dr, ds] = WALK_MOVES[Math.floor(random() * WALK_MOVES.length)];
                const nextRing = Math.max(0, Math.min(lat.rings, ring + dr));
                const nextSpoke = (spoke + ds + lat.spokes) % lat.spokes;
                if (nextRing === ring && (nextSpoke === spoke || ring === 0)) {
                    continue;
                }
                ring = nextRing;
                spoke = nextSpoke;
                walk.push(...latticePoint(lat, ring, spoke));
            }
            strokes.push(walk);
        }
        if (random() < 0.5) {
            const ring = 1 + Math.floor(random() * (lat.rings - 1));
            strokes.push(latticePoint(lat, ring, Math.floor(random() * sector)));
        }
        return strokes;
    }

    // The frame: the seal's rim, sometimes doubled, with ticks between the
    // rings that share the symmetry, and on three-fold and up sometimes a
    // polygon on the lattice's outer ring
    const RIM_RADIUS = 0.97;
    const INNER_RIM_RADIUS = 0.915;
    const RIM_SEGMENTS = 120;

    function circle(radius, segments) {
        const points = [];
        for (let i = 0; i <= segments; i++) {
            const [c, s] = turn(i / segments);
            points.push(radius * c, radius * s);
        }
        return points;
    }

    function frameGroups(params) {
        const random = mulberry32(streamSeed(params.seed, FRAME_STREAM));
        const k = params.symmetry;
        const doubled = random() < 0.55;
        const multiples = k <= 4 ? [2, 3, 4] : [1, 2];
        const tickCount = k * multiples[Math.floor(random() * multiples.length)];
        const offset = random() < 0.5 ? 0 : 0.5;
        const polygon = k >= 3 && random() < 0.4;

        const groups = [{ kind: 'rim', points: circle(RIM_RADIUS, RIM_SEGMENTS), transforms: [[1, 0, 0, 1]], cost: 1.2 }];
        if (doubled) {
            groups.push({ kind: 'rim', points: circle(INNER_RIM_RADIUS, RIM_SEGMENTS), transforms: [[1, 0, 0, 1]], cost: 0.8 });
        }
        const inner = doubled ? INNER_RIM_RADIUS : 0.935;
        const ticks = [];
        for (let j = 0; j < tickCount; j++) {
            ticks.push(rotation((j + offset) / tickCount));
        }
        groups.push({ kind: 'tick', points: [inner, 0, RIM_RADIUS, 0], transforms: ticks, cost: 0.4 });
        if (polygon) {
            groups.push({ kind: 'polygon', points: circle(FIELD_RADIUS, k), transforms: [[1, 0, 0, 1]], cost: 0.8 });
        }
        return groups;
    }

    // What tracing a stroke costs: its length, within bounds, so a long
    // stroke doesn't take forever and a short one still shows
    function strokeCost(length) {
        return Math.max(0.25, Math.min(2.5, length));
    }

    // The whole sigil, from the visitor's strokes, or the seed's glyph when
    // there are none, and the parameters. groups are traced in order: the
    // frame, then each stroke, whose echoes are traced at the same time as
    // it, over the same span. Each group is a polyline in plot units with
    // the transforms that repeat it, its marks, and where its tracing
    // starts and what it costs. frameCost is where the first stroke starts.
    function buildSigil(strokes, params) {
        const k = params.symmetry;
        const lat = lattice(k);
        const base = symmetryTransforms(k, params.mirror === 1);
        const fromSeed = strokes.length === 0;
        const source = fromSeed ? seedGlyph(params, lat) : strokes.slice(0, MAX_STROKES);

        const groups = frameGroups(params);
        let lines = 0;
        let marks = 0;
        for (let i = 0; i < source.length; i++) {
            const shaped = shapeStroke(source[i], i, params, lat);
            const cost = strokeCost(polylineLength(shaped.points));
            for (let e = 0; e <= params.echoes; e++) {
                const echo = echoTransform(e, k);
                groups.push({
                    kind: 'stroke',
                    stroke: i,
                    echo: e,
                    tap: shaped.tap,
                    points: shaped.points,
                    marks: shaped.marks,
                    transforms: base.map((transform) => multiply(transform, echo)),
                    cost,
                });
                lines += shaped.tap ? 0 : base.length;
                marks += shaped.marks.length * base.length;
            }
        }

        // An echo starts and ends with its stroke, the group before it, so
        // a stroke and its echoes are complete at the same moment
        let start = 0;
        let frameCost = 0;
        let previous = null;
        for (const group of groups) {
            group.lengths = cumulative(group.points);
            if (group.kind === 'stroke' && group.echo > 0) {
                group.start = previous.start;
                group.end = previous.end;
            } else {
                group.start = start;
                start += group.cost;
                group.end = start;
            }
            if (group.kind !== 'stroke') {
                frameCost = start;
            }
            previous = group;
        }
        return { groups, total: start, frameCost, fromSeed, lines, marks, lattice: lat };
    }

    // How far a group is traced, from 0 to 1, when the sigil is traced to
    // progress. Its end is exactly where the next group starts, and the
    // last one's is the total, so a sigil traced in full has every group at
    // 1, whatever the rounding inside.
    function traced(group, progress) {
        if (progress >= group.end) {
            return 1;
        }
        return Math.max(0, Math.min(1, (progress - group.start) / group.cost));
    }

    // The ink, chosen by the seed from a few that suit a seal, with a small
    // turn of hue, from its own stream
    const INKS = [
        { h: 43, s: 70, l: 62 },
        { h: 8, s: 66, l: 60 },
        { h: 168, s: 42, l: 56 },
        { h: 268, s: 44, l: 70 },
        { h: 40, s: 24, l: 82 },
        { h: 218, s: 58, l: 68 },
    ];

    function palette(seed) {
        const random = mulberry32(streamSeed(seed, COLOR_STREAM));
        const base = INKS[Math.floor(random() * INKS.length)];
        const h = (base.h + (random() - 0.5) * 12 + 360) % 360;
        return {
            ink: { h, s: base.s, l: base.l },
            frame: { h, s: base.s * 0.45, l: 44 },
            mark: { h: (h + 180 * (random() < 0.3 ? 1 : 0)) % 360, s: base.s, l: Math.min(base.l + 8, 88) },
        };
    }

    const api = {
        ECHO_SCALE,
        FIELD_RADIUS,
        MARK_SIZE,
        MAX_RAW_POINTS,
        MAX_STROKES,
        MAX_VERTICES,
        MIN_POINT_GAP,
        PARAMS,
        PRESETS,
        RIM_RADIUS,
        START_RADIUS,
        TAP_LENGTH,
        TRACE_STEP,
        buildSigil,
        clampParams,
        clampToDisk,
        decodeLink,
        defaults,
        encodeLink,
        lattice,
        matchPreset,
        multiply,
        palette,
        polylineLength,
        resample,
        seedGlyph,
        shapeStroke,
        simplify,
        snap,
        spokeCount,
        symmetryTransforms,
        traced,
        turn,
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        root.SigilLaboratory = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
