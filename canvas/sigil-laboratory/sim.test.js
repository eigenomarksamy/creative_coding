// Run from the repository root with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const {
    ECHO_SCALE,
    FIELD_RADIUS,
    MAX_STROKES,
    MAX_VERTICES,
    PARAMS,
    PRESETS,
    TAP_LENGTH,
    buildSigil,
    clampParams,
    clampToDisk,
    decodeLink,
    defaults,
    encodeLink,
    lattice,
    matchPreset,
    palette,
    polylineLength,
    resample,
    seedGlyph,
    shapeStroke,
    simplify,
    spokeCount,
    symmetryTransforms,
    traced,
    turn,
} = require('./sim.js');

const TERMINAL_MARKS = ['dot', 'ring', 'bar', 'fork', 'cross'];
const TAP_MARKS = ['eye', 'dot', 'ring', 'cross'];

const presetParams = (id, extra) => {
    const preset = PRESETS.find((candidate) => candidate.id === id);
    return clampParams({ ...defaults(), ...preset.params, ...extra });
};

// Every number of a sigil, bit for bit, as one digest
function digest(sigil) {
    const hash = crypto.createHash('sha256');
    const numbers = (values) => hash.update(Buffer.from(new Float64Array(values).buffer));
    for (const group of sigil.groups) {
        hash.update(`${group.kind}|${group.echo}|${group.tap}|`);
        numbers(group.points);
        numbers(group.transforms.flat());
        numbers([group.start, group.cost]);
        for (const mark of group.marks || []) {
            hash.update(mark.kind);
            numbers([mark.x, mark.y, mark.dx, mark.dy, mark.size]);
        }
    }
    numbers([sigil.total, sigil.frameCost]);
    return hash.digest('hex');
}

// A gesture as a hand might draw it: a curve with a small seeded tremor
function gesture(seed, count = 120) {
    let a = seed >>> 0;
    const random = () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const x0 = 0.6 * random() - 0.3;
    const y0 = 0.6 * random() - 0.3;
    const bend = 2 * random() - 1;
    const points = [];
    for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        points.push(
            x0 + 0.5 * t + 0.004 * (random() - 0.5),
            y0 + 0.3 * t + bend * 0.4 * t * (1 - t) + 0.004 * (random() - 0.5),
        );
    }
    return points;
}

const apply = ([a, b, c, d], x, y) => [a * x + b * y, c * x + d * y];

// Every vertex of every copy of a group's line
function copies(group) {
    const out = [];
    for (const transform of group.transforms) {
        for (let i = 0; i < group.points.length; i += 2) {
            out.push(apply(transform, group.points[i], group.points[i + 1]));
        }
    }
    return out;
}

// Whether a set of points maps onto itself under a transform
function invariant(points, transform, tolerance = 1e-12) {
    return points.every(([x, y]) => {
        const [tx, ty] = apply(transform, x, y);
        return points.some(([px, py]) => Math.abs(px - tx) < tolerance && Math.abs(py - ty) < tolerance);
    });
}

function onLattice(lat, x, y, tolerance = 1e-12) {
    for (let j = 0; j < lat.points.length; j += 2) {
        if (Math.abs(lat.points[j] - x) < tolerance && Math.abs(lat.points[j + 1] - y) < tolerance) {
            return true;
        }
    }
    return false;
}

const strokeGroups = (sigil) => sigil.groups.filter((group) => group.kind === 'stroke');

test('turn gives cos and sin of whole turns within 2e-15, and exact quarter turns', () => {
    let worst = 0;
    for (let i = 0; i <= 20000; i++) {
        const t = (i / 20000) * 4 - 2;
        const [c, s] = turn(t);
        worst = Math.max(worst, Math.abs(c - Math.cos(2 * Math.PI * t)), Math.abs(s - Math.sin(2 * Math.PI * t)));
    }
    assert.ok(worst < 2e-15, `worst error ${worst}`);
    assert.deepEqual(turn(0), [1, 0]);
    assert.deepEqual(turn(0.25), [0, 1]);
    assert.deepEqual(turn(0.5), [-1, 0]);
    assert.deepEqual(turn(0.75), [0, -1]);
    assert.deepEqual(turn(1), [1, 0]);
});

test('the k rotations of the seal and, when mirrored, its k reflections', () => {
    for (let k = 1; k <= 12; k++) {
        const plain = symmetryTransforms(k, false);
        const mirrored = symmetryTransforms(k, true);
        assert.equal(plain.length, k);
        assert.equal(mirrored.length, 2 * k);
        assert.deepEqual(plain[0], [1, 0, 0, 1]);
        for (const [a, b, c, d] of plain) {
            assert.ok(Math.abs(a * d - b * c - 1) < 1e-14);
        }
        for (const [a, b, c, d] of mirrored.slice(k)) {
            assert.ok(Math.abs(a * d - b * c + 1) < 1e-14);
        }
    }
});

test('the lattice shares the symmetry, so every rotation and mirror maps it onto itself', () => {
    for (let k = 1; k <= 12; k++) {
        const lat = lattice(k);
        assert.equal(lat.spokes % k, 0);
        assert.equal(lat.spokes, spokeCount(k));
        assert.ok(lat.spokes >= 12);
        const points = [];
        for (let i = 0; i < lat.points.length; i += 2) {
            points.push([lat.points[i], lat.points[i + 1]]);
        }
        for (const transform of symmetryTransforms(k, true)) {
            assert.ok(invariant(points, transform, 1e-12), `k ${k}`);
        }
    }
});

test('resampling spaces points evenly and keeps both ends', () => {
    const line = [0, 0, 0.1, 0, 0.1, 0.1];
    const even = resample(line, 0.01);
    assert.deepEqual(even.slice(0, 2), [0, 0]);
    assert.deepEqual(even.slice(-2), [0.1, 0.1]);
    for (let i = 2; i < even.length - 2; i += 2) {
        const gap = Math.hypot(even[i] - even[i - 2], even[i + 1] - even[i - 1]);
        assert.ok(gap <= 0.01 + 1e-12);
    }
    assert.ok(Math.abs(polylineLength(even) - 0.2) < 0.01);
});

test('simplifying keeps the ends and every point of the line within tolerance', () => {
    for (let seed = 1; seed <= 20; seed++) {
        const even = resample(gesture(seed), 0.006);
        for (const tolerance of [0.003, 0.02, 0.07]) {
            const kept = simplify(even, tolerance);
            assert.deepEqual(kept.slice(0, 2), even.slice(0, 2));
            assert.deepEqual(kept.slice(-2), even.slice(-2));
            for (let i = 0; i < even.length; i += 2) {
                let best = Infinity;
                for (let j = 2; j < kept.length; j += 2) {
                    const [ax, ay, bx, by] = [kept[j - 2], kept[j - 1], kept[j], kept[j + 1]];
                    const dx = bx - ax;
                    const dy = by - ay;
                    const t = Math.max(0, Math.min(1, ((even[i] - ax) * dx + (even[i + 1] - ay) * dy) / (dx * dx + dy * dy)));
                    best = Math.min(best, Math.hypot(even[i] - ax - t * dx, even[i + 1] - ay - t * dy));
                }
                assert.ok(best <= tolerance + 1e-12);
            }
        }
    }
});

test('economy keeps fewer turns, never more', () => {
    const lat = lattice(6);
    for (let seed = 1; seed <= 50; seed++) {
        let before = Infinity;
        for (const economy of [0, 0.25, 0.5, 0.75, 1]) {
            const params = clampParams({ ...defaults(), seed, economy, order: 0, variation: 0 });
            const count = shapeStroke(gesture(seed), 0, params, lat).points.length / 2;
            assert.ok(count <= before, `seed ${seed}, economy ${economy}`);
            assert.ok(count <= MAX_VERTICES);
            before = count;
        }
    }
});

test('order 1 puts every turn on the lattice, and order 0 leaves it where it was drawn', () => {
    const lat = lattice(6);
    for (let seed = 1; seed <= 50; seed++) {
        const raw = gesture(seed);
        const snapped = shapeStroke(raw, 0, clampParams({ ...defaults(), seed, order: 1, variation: 0 }), lat);
        for (let i = 0; i < snapped.points.length; i += 2) {
            assert.ok(onLattice(lat, snapped.points[i], snapped.points[i + 1]), `seed ${seed}`);
        }

        const params = clampParams({ ...defaults(), seed, order: 0, variation: 0 });
        const free = shapeStroke(raw, 0, params, lat);
        const expected = simplify(resample(clampToDisk(raw, FIELD_RADIUS), 0.006), 0.003 + params.economy * 0.07);
        assert.deepEqual(free.points, expected);
    }
});

test('variation nudges each turn by the seed, at most its reach, and never past the field', () => {
    const lat = lattice(6);
    for (let seed = 1; seed <= 50; seed++) {
        const still = shapeStroke(gesture(7), 0, clampParams({ ...defaults(), seed, variation: 0 }), lat).points;
        const moved = shapeStroke(gesture(7), 0, clampParams({ ...defaults(), seed, variation: 1 }), lat).points;
        assert.equal(moved.length, still.length);
        assert.notDeepEqual(moved, still);
        for (let i = 0; i < moved.length; i += 2) {
            assert.ok(Math.hypot(moved[i] - still[i], moved[i + 1] - still[i + 1]) <= 0.05 + 1e-12);
        }
    }
    // A stroke at the edge, nudged hard, stays inside
    const edge = [];
    for (let i = 0; i <= 60; i++) {
        const [c, s] = turn(i / 120);
        edge.push(c * 0.99, s * 0.99);
    }
    for (let seed = 1; seed <= 50; seed++) {
        const { points } = shapeStroke(edge, 0, clampParams({ ...defaults(), seed, order: 0, variation: 1 }), lat);
        for (let i = 0; i < points.length; i += 2) {
            assert.ok(Math.hypot(points[i], points[i + 1]) <= FIELD_RADIUS + 1e-12);
        }
    }
});

test('a tap is always a mark, and a line carries marks as often as ornament asks', () => {
    const lat = lattice(6);
    for (let seed = 1; seed <= 100; seed++) {
        for (const tap of [[0.2, 0.1], [0.2, 0.1, 0.2 + TAP_LENGTH / 3, 0.1]]) {
            const shaped = shapeStroke(tap, 0, clampParams({ ...defaults(), seed, ornament: 0 }), lat);
            assert.equal(shaped.tap, true);
            assert.equal(shaped.marks.length, 1);
            assert.ok(TAP_MARKS.includes(shaped.marks[0].kind));
        }

        const raw = gesture(seed);
        const none = shapeStroke(raw, 0, clampParams({ ...defaults(), seed, ornament: 0 }), lat);
        const half = shapeStroke(raw, 0, clampParams({ ...defaults(), seed, ornament: 0.5 }), lat);
        const all = shapeStroke(raw, 0, clampParams({ ...defaults(), seed, ornament: 1 }), lat);
        assert.equal(none.marks.length, 0);
        const ends = all.marks.filter((mark) => mark.size === 1);
        assert.equal(ends.length, 2);
        for (const mark of ends) {
            assert.ok(TERMINAL_MARKS.includes(mark.kind));
        }

        // ornament changes how many marks, never which, and never moves a line
        for (const mark of half.marks) {
            assert.ok(all.marks.some((other) => other.kind === mark.kind && other.x === mark.x && other.y === mark.y));
        }
        assert.deepEqual(half.points, all.points);
        assert.deepEqual(none.points, all.points);
    }
});

test('variation never changes the marks the seed chose', () => {
    const lat = lattice(6);
    for (let seed = 1; seed <= 50; seed++) {
        const kinds = (variation) => shapeStroke(gesture(seed), 0, clampParams({ ...defaults(), seed, variation, ornament: 1 }), lat)
            .marks.filter((mark) => mark.size === 1).map((mark) => mark.kind);
        assert.deepEqual(kinds(0), kinds(1));
    }
});

test('every copy of a stroke repeats it by the symmetry, and mirrors it when asked', () => {
    for (let k = 1; k <= 12; k++) {
        for (const mirror of [0, 1]) {
            const params = clampParams({ ...defaults(), symmetry: k, mirror, echoes: 0 });
            const sigil = buildSigil([gesture(k)], params);
            const [group] = strokeGroups(sigil);
            assert.equal(group.transforms.length, mirror ? 2 * k : k);
            const points = copies(group);
            const [c, s] = turn(1 / k);
            assert.ok(invariant(points, [c, -s, s, c], 1e-12), `k ${k}`);
            if (mirror) {
                assert.ok(invariant(points, [1, 0, 0, -1], 1e-12), `k ${k} mirrored`);
            }
        }
    }
    // Without the mirror, a gesture with no symmetry of its own isn't mirrored
    const sigil = buildSigil([gesture(3)], clampParams({ ...defaults(), symmetry: 3, mirror: 0, echoes: 0 }));
    assert.equal(invariant(copies(strokeGroups(sigil)[0]), [1, 0, 0, -1], 1e-9), false);
});

test('each echo repeats a stroke smaller by the echo scale, half a step turned', () => {
    for (const echoes of [0, 1, 2]) {
        const sigil = buildSigil([gesture(5)], clampParams({ ...defaults(), echoes }));
        const groups = strokeGroups(sigil);
        assert.equal(groups.length, echoes + 1);
        groups.forEach((group, e) => {
            assert.equal(group.echo, e);
            for (const [a, b, c, d] of group.transforms) {
                assert.ok(Math.abs(Math.sqrt(Math.abs(a * d - b * c)) - ECHO_SCALE ** e) < 1e-14);
            }
        });
    }
});

test('the seed’s own glyph: two to four walks over the lattice, sometimes with a mark', () => {
    for (let seed = 0; seed < 200; seed++) {
        for (const k of [1, 6, 12]) {
            const params = clampParams({ ...defaults(), seed, symmetry: k });
            const lat = lattice(k);
            const glyph = seedGlyph(params, lat);
            const walks = glyph.filter((stroke) => stroke.length > 2);
            assert.ok(walks.length >= 2 && walks.length <= 4);
            assert.ok(glyph.length - walks.length <= 1);
            for (const stroke of glyph) {
                for (let i = 0; i < stroke.length; i += 2) {
                    assert.ok(onLattice(lat, stroke[i], stroke[i + 1]));
                }
            }
        }
    }
});

test('a sigil with no strokes is the seed’s glyph, and the first stroke takes its place', () => {
    const params = defaults();
    const seedOnly = buildSigil([], params);
    assert.equal(seedOnly.fromSeed, true);
    const drawn = buildSigil([gesture(1)], params);
    assert.equal(drawn.fromSeed, false);
    assert.equal(strokeGroups(drawn).length, params.echoes + 1);
    assert.equal(drawn.frameCost, seedOnly.frameCost);
});

test('a stroke added leaves the strokes before it as they were', () => {
    const params = defaults();
    const strokes = [gesture(1), gesture(2), [0.3, -0.2]];
    for (let n = 1; n < strokes.length; n++) {
        const before = buildSigil(strokes.slice(0, n), params);
        const after = buildSigil(strokes.slice(0, n + 1), params);
        assert.equal(after.groups.length, before.groups.length + params.echoes + 1);
        assert.equal(digest({ ...before, total: 0, frameCost: 0 }), digest({ ...after, groups: after.groups.slice(0, before.groups.length), total: 0, frameCost: 0 }));
        assert.ok(after.total > before.total);
    }
});

test('the same strokes, seed and rules always give the same sigil, bit for bit', () => {
    const strokes = [gesture(1), gesture(2), [0.25, 0.4]];
    for (let seed = 0; seed < 20; seed++) {
        const params = clampParams({ ...defaults(), seed });
        assert.equal(digest(buildSigil(strokes, params)), digest(buildSigil(strokes.map((s) => s.slice()), params)));
        assert.equal(digest(buildSigil([], params)), digest(buildSigil([], { ...params })));
    }
});

test('known sigils: exact values for a seed’s glyph and for drawn strokes', () => {
    assert.equal(digest(buildSigil([], defaults())), KNOWN.seed1);
    assert.equal(digest(buildSigil([], presetParams('rosette', { seed: 5 }))), KNOWN.rosette5);
    assert.equal(digest(buildSigil([gesture(1), gesture(2), [0.25, 0.4]], defaults())), KNOWN.drawn);
});

test('the sigil is the same in a bare context with nothing but its two scripts', () => {
    const context = vm.createContext({ URLSearchParams });
    for (const file of ['../lib/engine-sim.js', 'sim.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), context, { filename: file });
    }
    const strokes = [gesture(1), gesture(2), [0.25, 0.4]];
    const bare = vm.runInContext(`(strokes) => SigilLaboratory.buildSigil(strokes, SigilLaboratory.defaults())`, context);
    // Arrays made in another context compare by value, not prototype
    const normalize = (sigil) => JSON.parse(JSON.stringify(sigil, (key, value) => (ArrayBuffer.isView(value) ? [...value] : value)));
    assert.deepEqual(normalize(bare(strokes)), normalize(buildSigil(strokes, defaults())));
    assert.equal(digest(bare([])), KNOWN.seed1);
});

test('every seed gives its own glyph, and its own variant of the same strokes', () => {
    for (const k of [1, 6, 12]) {
        const glyphs = new Set();
        const variants = new Set();
        for (let seed = 0; seed < 200; seed++) {
            const params = clampParams({ ...defaults(), seed, symmetry: k });
            glyphs.add(digest({ ...buildSigil([], params), groups: strokeGroups(buildSigil([], params)) }));
            variants.add(digest({ ...buildSigil([gesture(1)], params), groups: strokeGroups(buildSigil([gesture(1)], params)) }));
        }
        assert.equal(glyphs.size, 200, `k ${k}`);
        assert.equal(variants.size, 200, `k ${k}`);
    }
});

test('with no variation and no ornament the seed leaves a drawn line alone', () => {
    const lines = (seed) => strokeGroups(buildSigil([gesture(4)], clampParams({ ...defaults(), seed, variation: 0, ornament: 0 })))
        .map((group) => group.points);
    for (let seed = 1; seed < 50; seed++) {
        assert.deepEqual(lines(seed), lines(0));
    }
});

test('bounds: at most 16 strokes, 48 turns a line, and everything inside the field', () => {
    const many = [];
    for (let i = 0; i < 30; i++) {
        many.push(gesture(i, 600));
    }
    const params = clampParams({ ...defaults(), economy: 0, order: 0, variation: 1, echoes: 2, symmetry: 12 });
    const sigil = buildSigil(many, params);
    const groups = strokeGroups(sigil);
    assert.equal(groups.length, MAX_STROKES * 3);
    for (const group of groups) {
        assert.ok(group.points.length / 2 <= MAX_VERTICES);
        for (const [x, y] of copies(group)) {
            assert.ok(Math.hypot(x, y) <= FIELD_RADIUS + 1e-12);
        }
    }

    // A tremor that never settles still keeps no more than 48 turns
    const scribble = [];
    for (let i = 0; i < 600; i++) {
        scribble.push(-0.8 + (1.6 * i) / 600, i % 2 === 0 ? 0.05 : -0.05);
    }
    const shaped = shapeStroke(scribble, 0, clampParams({ ...defaults(), economy: 0, order: 0 }), lattice(6));
    assert.ok(shaped.points.length / 2 <= MAX_VERTICES);
});

test('tracing: groups follow each other, the frame first, each stroke with its echoes, and traced runs from 0 to 1', () => {
    const sigil = buildSigil([gesture(1), [0.2, 0.2], gesture(3)], clampParams({ ...defaults(), echoes: 2 }));
    let start = 0;
    let seenStroke = false;
    let previous = null;
    for (const group of sigil.groups) {
        assert.ok(group.cost > 0);
        if (group.kind === 'stroke') {
            seenStroke = true;
        } else {
            assert.equal(seenStroke, false, 'the frame comes first');
        }
        if (group.kind === 'stroke' && group.echo > 0) {
            // an echo is traced at the same time as its stroke
            assert.equal(group.stroke, previous.stroke);
            assert.equal(group.start, previous.start);
            assert.equal(group.end, previous.end);
            assert.equal(group.cost, previous.cost);
        } else {
            assert.equal(group.start, start);
            start += group.cost;
            assert.equal(group.end, start);
        }
        assert.equal(traced(group, group.start), 0);
        assert.equal(traced(group, group.end), 1);
        assert.ok(Math.abs(traced(group, group.start + group.cost / 2) - 0.5) < 1e-12);
        previous = group;
    }
    assert.equal(sigil.total, start);
    // Traced in full, every group is complete, whatever the rounding
    for (const group of sigil.groups) {
        assert.equal(traced(group, sigil.total), 1);
    }
    assert.equal(sigil.frameCost, strokeGroups(sigil)[0].start);
});

test('the ink comes from the seed alone', () => {
    const inks = new Set();
    for (let seed = 0; seed < 200; seed++) {
        assert.deepEqual(palette(seed), palette(seed));
        inks.add(Math.round(palette(seed).ink.h / 30));
    }
    assert.ok(inks.size >= 5);
});

test('the link is the seed and every rule, in a fixed order, and never the strokes', () => {
    assert.equal(encodeLink(defaults()),
        'seed=1&symmetry=6&mirror=1&order=0.5&economy=0.4&echoes=1&ornament=0.3&variation=0.2&speed=240');
    let a = 99;
    const random = () => {
        a = (Math.imul(a, 1103515245) + 12345) >>> 0;
        return a / 4294967296;
    };
    for (let i = 0; i < 200; i++) {
        const params = {};
        for (const [key, spec] of Object.entries(PARAMS)) {
            params[key] = spec.min + (spec.max - spec.min) * random();
        }
        const clamped = clampParams(params);
        const link = decodeLink(encodeLink(clamped));
        assert.deepEqual(link.params, clamped);
        assert.deepEqual(link.problems, []);
        assert.equal(digest(buildSigil([], link.params)), digest(buildSigil([], clamped)));
    }
});

test('links name presets, and malformed or out-of-range values fail safely', () => {
    const named = decodeLink('#preset=rosette&seed=5');
    assert.equal(named.preset, 'rosette');
    assert.deepEqual(named.params, presetParams('rosette', { seed: 5 }));
    assert.deepEqual(named.problems, []);

    const bad = decodeLink('symmetry=abc&mirror=7&order=-1&echoes=1e999&seed=0x10&stroke=1,2,3');
    assert.equal(bad.params.symmetry, PARAMS.symmetry.default);
    assert.equal(bad.params.mirror, 1);
    assert.equal(bad.params.order, 0);
    assert.equal(bad.params.echoes, PARAMS.echoes.default);
    assert.equal(bad.params.seed, PARAMS.seed.default);
    assert.deepEqual(bad.problems.sort(), ['echoes', 'mirror', 'order', 'seed', 'symmetry']);
    assert.equal(decodeLink('').preset, 'seal');
    assert.equal(matchPreset(defaults()).id, 'seal');
});

test('each preset does what its note says, on every one of 200 seeds', () => {
    for (let seed = 0; seed < 200; seed++) {
        // rune: one copy of each stroke, no echo
        const rune = buildSigil([gesture(seed)], presetParams('rune', { seed }));
        assert.equal(strokeGroups(rune).length, 1);
        assert.equal(strokeGroups(rune)[0].transforms.length, 1);

        // star: five-fold and mirrored, and every turn of a stroke, and so
        // every end of every chord, is a point of the lattice
        const starParams = presetParams('star', { seed });
        const star = strokeGroups(buildSigil([gesture(seed), gesture(seed + 1000)], starParams));
        const starLattice = lattice(5);
        assert.equal(star.length, 2);
        for (const group of star) {
            assert.equal(group.transforms.length, 10);
            for (let i = 0; i < group.points.length; i += 2) {
                let onLattice = false;
                for (let j = 0; j < starLattice.points.length; j += 2) {
                    if (Math.hypot(group.points[i] - starLattice.points[j], group.points[i + 1] - starLattice.points[j + 1]) < 1e-12) {
                        onLattice = true;
                        break;
                    }
                }
                assert.ok(onLattice, `star ${seed}: a turn off the lattice`);
            }
        }

        // whorl: three-fold, no mirror, two echoes, each a turn and a
        // shrink toward the center, never a reflection
        const whorl = strokeGroups(buildSigil([gesture(seed)], presetParams('whorl', { seed })));
        assert.equal(whorl.length, 3);
        for (const group of whorl) {
            assert.equal(group.transforms.length, 3);
            for (const [a, b, c, d] of group.transforms) {
                assert.ok(a * d - b * c > 0, 'a turn, not a mirror');
            }
        }
        const sizeOf = ([a, b, c, d]) => Math.sqrt(a * d - b * c);
        assert.ok(sizeOf(whorl[1].transforms[0]) < sizeOf(whorl[0].transforms[0]));
        assert.ok(sizeOf(whorl[2].transforms[0]) < sizeOf(whorl[1].transforms[0]));

        // rosette: twelve-fold, mirrored, two echoes, so one stroke has 72
        // copies around the circle
        const rosette = buildSigil([gesture(seed)], presetParams('rosette', { seed }));
        assert.equal(strokeGroups(rosette).length, 3);
        assert.equal(strokeGroups(rosette).reduce((sum, group) => sum + group.transforms.length, 0), 72);

        // seal: six-fold and mirrored, each turn halfway to the lattice
        const params = presetParams('seal', { seed, variation: 0 });
        const lat = lattice(6);
        const free = shapeStroke(gesture(seed), 0, { ...params, order: 0 }, lat).points;
        const half = shapeStroke(gesture(seed), 0, params, lat).points;
        assert.equal(half.length, free.length);
        for (let i = 0; i < half.length; i += 2) {
            let nearest = null;
            let best = Infinity;
            for (let j = 0; j < lat.points.length; j += 2) {
                const d = Math.hypot(lat.points[j] - free[i], lat.points[j + 1] - free[i + 1]);
                if (d < best) {
                    best = d;
                    nearest = [lat.points[j], lat.points[j + 1]];
                }
            }
            assert.ok(Math.abs(half[i] - (free[i] + nearest[0]) / 2) < 1e-12);
            assert.ok(Math.abs(half[i + 1] - (free[i + 1] + nearest[1]) / 2) < 1e-12);
        }

        // free hand: four-fold, nothing added to a drawn line, and every
        // point of it within a hair of where it was drawn
        const hand = strokeGroups(buildSigil([gesture(seed)], presetParams('free-hand', { seed })));
        assert.equal(hand.length, 1);
        assert.equal(hand[0].transforms.length, 4);
        assert.equal(hand[0].marks.length, 0);
        const drawn = resample(clampToDisk(gesture(seed), FIELD_RADIUS), 0.006);
        for (let i = 0; i < drawn.length; i += 2) {
            let best = Infinity;
            const kept = hand[0].points;
            for (let j = 2; j < kept.length; j += 2) {
                const [ax, ay, bx, by] = [kept[j - 2], kept[j - 1], kept[j], kept[j + 1]];
                const dx = bx - ax;
                const dy = by - ay;
                const t = Math.max(0, Math.min(1, ((drawn[i] - ax) * dx + (drawn[i + 1] - ay) * dy) / (dx * dx + dy * dy)));
                best = Math.min(best, Math.hypot(drawn[i] - ax - t * dx, drawn[i + 1] - ay - t * dy));
            }
            assert.ok(best <= 0.003 + 1e-12);
        }
    }
});

// The digests of known sigils, from node. The page's checks compare the
// browser's with these.
const KNOWN = {
    seed1: '72e1fda445ef945ac50198d156e886a06a0213bd7d2430f2a5e95a0a1eec1325',
    rosette5: '639838ddfaf1f92c5dcb5d37d0ef1ba51a7e9e419b6c7d97c5588f4ed41a7f8b',
    drawn: '2e0a9ae5d0a510a92c448ff538491bf2d09986895e421932e49072f41e7368ea',
};
