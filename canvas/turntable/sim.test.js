// Run from the repository root with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sim = require('./sim.js');

const {
    INNER_RADIUS,
    MAX_SPEED,
    MAX_TEXT,
    OUTER_RADIUS,
    PARAMS,
    PRESETS,
    READ_TURNS,
    RUN_OUT,
    STEPS_PER_SECOND,
    TEXT_ORIGIN,
    TEXT_TYPE,
    TRACE_LENGTH,
    buildSide,
    clampParams,
    createState,
    decodeLink,
    defaults,
    encodeLink,
    finished,
    groove,
    level,
    matchPreset,
    palette,
    radiusAt,
    scratch,
    splitText,
    step,
    textFrom,
    wave,
} = sim;

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);

function play(state, side, params, steps, held = false) {
    for (let i = 0; i < steps; i++) {
        step(state, side, params, held);
    }
    return state;
}

// A fixed run: play, scratch back and forth, let go, play on
function scripted(api, params) {
    const side = api.buildSide(params);
    const state = api.createState();
    const steps = (count, held) => {
        for (let i = 0; i < count; i++) {
            api.step(state, side, params, held);
        }
    };
    steps(500, false);
    for (let i = 0; i < 40; i++) {
        api.scratch(state, side, i % 10 < 7 ? -0.05 : 0.04, 1 / 60);
        steps(2, true);
    }
    steps(700, false);
    return [state.turn, state.velocity, state.read, state.head, ...state.trace];
}

function digest(numbers) {
    return crypto.createHash('sha256').update(Buffer.from(new Float64Array(numbers).buffer)).digest('hex');
}

test('every parameter has a default inside its range, and every preset is in range', () => {
    for (const [key, spec] of Object.entries(PARAMS)) {
        assert.ok(spec.default >= spec.min && spec.default <= spec.max, key);
    }
    for (const { id, params } of PRESETS) {
        const clamped = clampParams({ ...defaults(), ...params });
        for (const key of Object.keys(params)) {
            assert.equal(clamped[key], params[key], `${id} ${key}`);
        }
        assert.equal(matchPreset(clamped).id, id);
    }
});

test('a link reads back to the same settings, and a malformed one fails safely', () => {
    const params = clampParams({ seed: 77, rpm: 45, weight: 1.3, turns: 17, notes: 5 });
    assert.equal(encodeLink(params), 'seed=77&rpm=45&weight=1.3&turns=17&notes=5');
    assert.deepEqual(decodeLink(encodeLink(params)).params, params);
    assert.deepEqual(decodeLink('seed=x&rpm=900&text=hello'), {
        params: { ...defaults(), rpm: 78 },
        preset: null,
        problems: ['seed', 'rpm'],
    });
});

test('the same seed always presses the same side, and seeds differ', () => {
    const sides = new Set();
    for (const seed of SEEDS) {
        const params = clampParams({ seed });
        const side = buildSide(params);
        assert.deepEqual(buildSide(params), side);
        sides.add(digest([...side.strength, ...side.pitch]));
    }
    assert.equal(sides.size, SEEDS.length);
});

test('every turn of every side has a strike, and strengths stay in 0 to 1', () => {
    for (const seed of SEEDS) {
        const side = buildSide({ seed, turns: 36, notes: 3 });
        assert.equal(side.strength.length, 36 * 3);
        for (let t = 0; t < side.turns; t++) {
            assert.equal(side.strength[t * side.notes], 1);
        }
        assert.ok(side.strength.every((value) => value >= 0 && value <= 1));
        assert.ok(side.pitch.every((value) => value < 5));
    }
});

test('a note strikes fast and fades slowly, so the groove has a direction', () => {
    const side = buildSide(defaults());
    const length = 1 / side.notes;
    let peak = 0;
    for (let i = 1; i < 1000; i++) {
        if (level(side, (i / 1000) * length) > level(side, (peak / 1000) * length)) {
            peak = i;
        }
    }
    assert.ok(peak > 0 && peak < 100, `peak at ${peak / 1000} of the note`);
    assert.ok(level(side, length * 0.0001) < 0.01);
    assert.ok(level(side, length * 0.9999) < 0.01);
});

test('off the music the groove is silent, and on it it stays within its lane', () => {
    const side = buildSide(defaults());
    for (const turn of [-5, -0.001, side.turns, side.turns + 1, NaN]) {
        assert.equal(level(side, turn), 0);
        assert.equal(groove(side, turn), 0);
    }
    for (let i = 0; i < 20000; i++) {
        const turn = (i / 20000) * side.turns;
        assert.ok(Math.abs(groove(side, turn)) <= 1);
    }
});

test('the wave is one period a unit, close to a sine', () => {
    for (let i = -200; i <= 200; i++) {
        const x = i / 100;
        assert.ok(Math.abs(wave(x) - Math.sin(2 * Math.PI * x)) < 0.06, `at ${x}`);
    }
});

test('the needle moves in from the edge, and stays put in the lead-in and the run-out', () => {
    const side = buildSide(defaults());
    assert.equal(radiusAt(side, -1), OUTER_RADIUS);
    assert.equal(radiusAt(side, 0), OUTER_RADIUS);
    assert.ok(Math.abs(radiusAt(side, side.turns) - INNER_RADIUS) < 1e-12);
    assert.ok(Math.abs(radiusAt(side, side.turns + 2) - INNER_RADIUS) < 1e-12);
    assert.ok(radiusAt(side, 5) > radiusAt(side, 6));
});

test('the motor brings the record to its speed', () => {
    for (const { id, params: preset } of PRESETS) {
        const params = clampParams({ ...defaults(), ...preset });
        const side = buildSide(params);
        const state = play(createState(), side, params, Math.ceil(params.weight * 6 * STEPS_PER_SECOND));
        assert.ok(Math.abs(state.velocity - params.rpm / 60) < 0.01, id);
    }
});

test('a hand moves the record by exactly what it turned, both ways', () => {
    const side = buildSide(defaults());
    const state = createState();
    state.turn = 5;
    scratch(state, side, 0.25, 0.1);
    assert.equal(state.turn, 5.25);
    assert.equal(state.velocity, 2.5);
    assert.equal(state.read, 0);
    scratch(state, side, -0.5, 0.25);
    assert.equal(state.turn, 4.75);
    assert.equal(state.velocity, -2);
    assert.equal(state.read, 0.5);
});

test('a held record stands still and falls silent, and a flick carries on', () => {
    const params = defaults();
    const side = buildSide(params);
    const state = createState();
    state.turn = 5;
    scratch(state, side, -0.1, 1 / 60);
    play(state, side, params, 240, true);
    assert.equal(state.turn, 4.9);
    assert.equal(state.velocity, 0);
    assert.equal(state.trace[(state.head + TRACE_LENGTH - 1) % TRACE_LENGTH], 0);

    scratch(state, side, -0.05, 1 / 60);
    const letGo = state.turn;
    play(state, side, params, 10);
    assert.ok(state.turn < letGo, 'still turning backward');
    play(state, side, params, 600);
    assert.ok(state.velocity > 0, 'and pulled forward again');
});

test('the trace is what the needle read: positive forward, negative backward', () => {
    const params = defaults();
    const side = buildSide(params);
    const state = play(createState(), side, params, 480);
    assert.ok(state.trace.every((value) => value >= 0 && value <= 1));
    assert.ok(state.trace.some((value) => value > 0.3));

    state.velocity = -MAX_SPEED;
    step(state, side, params, false);
    assert.ok(state.trace[(state.head + TRACE_LENGTH - 1) % TRACE_LENGTH] <= 0);
});

test('turning back past the start or on past the end moves by whole turns only', () => {
    const side = buildSide(defaults());
    const phase = (turn) => turn - Math.floor(turn);
    for (const delta of [-0.3, 0.3]) {
        const state = createState();
        state.turn = delta < 0 ? 0.1 : side.turns + 0.1;
        let expected = state.turn;
        for (let i = 0; i < 500; i++) {
            scratch(state, side, delta, 0.1);
            expected += delta;
            const gap = Math.abs(phase(state.turn) - phase(expected));
            assert.ok(Math.min(gap, 1 - gap) < 1e-9);
            assert.ok(state.turn >= -1 && state.turn <= side.turns + RUN_OUT + 1);
        }
    }
});

test('every side ends, stops, and starts again when it is turned back', () => {
    for (const { id, params: preset } of PRESETS) {
        const params = clampParams({ ...defaults(), ...preset });
        const side = buildSide(params);
        const state = createState();
        const limit = ((side.turns + 20) / params.rpm) * 60 * STEPS_PER_SECOND;
        let steps = 0;
        while (!finished(state, side) && steps < limit) {
            step(state, side, params, false);
            steps += 1;
        }
        assert.ok(finished(state, side), id);
        assert.equal(state.read, 0, 'playing forward never reads backward');

        while (state.turn >= side.turns) {
            scratch(state, side, -0.5, 0.2);
        }
        assert.ok(!finished(state, side));
        let playing = false;
        for (let i = 0; i < 60 * STEPS_PER_SECOND && !finished(state, side); i++) {
            step(state, side, params, false);
            playing = playing || (state.velocity > 0 && state.turn < side.turns);
        }
        assert.ok(playing, `${id} plays again`);
        assert.ok(finished(state, side), `${id} ends again`);
    }
});

test('anything a hand could send leaves the state finite and in bounds', () => {
    const params = defaults();
    const side = buildSide(params);
    const state = createState();
    for (const delta of [NaN, Infinity, -Infinity, undefined, '1', 1e300, -1e300, 0]) {
        for (const seconds of [NaN, 0, -1, 1e-300, 1]) {
            scratch(state, side, delta, seconds);
            step(state, side, params, true);
            step(state, side, params, false);
            assert.ok(Number.isFinite(state.turn) && Math.abs(state.velocity) <= MAX_SPEED);
            assert.ok(state.read >= 0 && state.read <= READ_TURNS);
        }
    }
});

test('the same run gives the same state, bit for bit, also in a bare context', () => {
    const params = clampParams({ seed: 59, weight: 0.9 });
    const run = scripted(sim, params);
    assert.deepEqual(scripted(sim, params), run);

    const context = vm.createContext({ URLSearchParams });
    for (const file of ['../lib/engine-sim.js', 'sim.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), context);
    }
    assert.equal(digest(scripted(context.Turntable, params)), digest(run));
});

test('text comes only from its one origin, in its one shape', () => {
    const message = { type: TEXT_TYPE, text: 'a line of text' };
    assert.equal(TEXT_ORIGIN, 'https://eigenomar.com');
    assert.equal(textFrom(TEXT_ORIGIN, message), 'a line of text');
    for (const origin of ['http://eigenomar.com', 'https://eigenomar.com.example', 'https://gallery.eigenomar.com',
        'https://eigenomar.com:8443', 'https://example.com', 'null', '', undefined]) {
        assert.equal(textFrom(origin, message), null, String(origin));
    }
    for (const data of [null, undefined, 'a line of text', 7, [], {}, { text: 'x' }, { type: TEXT_TYPE },
        { type: TEXT_TYPE, text: 7 }, { type: 'other', text: 'x' }]) {
        assert.equal(textFrom(TEXT_ORIGIN, data), null);
    }
});

test('text is kept to one line and a bounded length, and an empty one is empty', () => {
    const clean = (text) => textFrom(TEXT_ORIGIN, { type: TEXT_TYPE, text });
    assert.equal(clean('  two\n\nlines\t\u202eturned  '), 'two lines turned');
    assert.equal(clean('é'.repeat(1000)), 'é'.repeat(MAX_TEXT));
    assert.equal(clean('🎵'.repeat(1000)), '🎵'.repeat(MAX_TEXT));
    assert.equal(clean(' \n '), '');
});

test('text is read from its start, only by turning backward, and stays read', () => {
    const params = defaults();
    const side = buildSide(params);
    const text = 'played 🎵 backward';
    const state = createState();
    const read = () => splitText(text, state.read)[0];

    play(state, side, params, 10 * STEPS_PER_SECOND);
    assert.equal(read(), '');

    let last = '';
    for (let i = 0; i < 30; i++) {
        scratch(state, side, -READ_TURNS / 30 - 1e-9, 1 / 30);
        assert.ok(read().startsWith(last) && text.startsWith(read()));
        assert.equal(splitText(text, state.read).join(''), text);
        last = read();
    }
    assert.equal(last, text);

    play(state, side, params, 10 * STEPS_PER_SECOND);
    assert.equal(read(), text);
    assert.deepEqual(splitText('', state.read), ['', '']);
});

test('text can be read from the very start of the side', () => {
    const side = buildSide(defaults());
    const state = createState();
    for (let i = 0; i < 20; i++) {
        scratch(state, side, -0.1, 0.1);
    }
    assert.equal(state.read, READ_TURNS);
});

test('the colors come from the seed alone', () => {
    assert.deepEqual(palette(7), palette(7));
    assert.notDeepEqual(palette(7), palette(8));
    for (const seed of SEEDS) {
        const { pitches, label } = palette(seed);
        for (const { h, s, l } of [...pitches, label]) {
            assert.ok(h >= 0 && h < 360 && s <= 100 && l <= 100);
        }
    }
});
