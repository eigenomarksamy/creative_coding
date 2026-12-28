// Turntable: a record whose groove is computed, and the hand that turns it.
//
// A side is a spiral of whole turns, each split into the same number of
// notes. A note strikes fast and fades slowly, so the groove has a
// direction: read forward every note strikes and fades, and read backward
// the same note swells and stops short.
//
// One number holds where the needle is: turn, the turns the record has made
// since the start of the side. Below 0 the needle is in the lead-in, and
// past the last turn in the run-out, both silent circles a needle can stay
// in, so they wrap by whole turns and the record can always be turned on.
//
// The motor pulls the record toward its speed, slower the heavier the
// platter. A hand on the record moves it directly, and what speed it leaves
// behind is what the motor has to pull back.
//
// Numbers only, no canvas and no DOM, so `node --test` can check all of it.
// A classic script, not a module, because the gallery has to work from
// file://: the browser gets the global Turntable and node gets
// module.exports. Every function depends only on its arguments, and uses
// only integer operations and + - * /, which give the same bits in every
// browser.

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

    const STEPS_PER_SECOND = 120;
    const DT = 1 / STEPS_PER_SECOND;

    // The groove's edges, in record radii
    const OUTER_RADIUS = 0.94;
    const INNER_RADIUS = 0.42;

    // The needle runs this far past the music before the motor stops
    const RUN_OUT = 1;

    // The fastest a hand leaves the record turning, in turns a second, and
    // the furthest one movement of it goes
    const MAX_SPEED = 4;
    const MAX_SCRATCH = 1;

    // Under a still hand the record's speed falls by this much a step, so a
    // flick keeps its speed and a hold doesn't. Below STILL it is standing.
    const HAND_DRAG = 0.92;
    const STILL = 0.002;

    // What the needle has read lately: one value a step, four seconds
    const TRACE_LENGTH = 480;

    // A note reaches its peak in this much of its length
    const ATTACK = 0.06;

    // Pitches, as waves in one turn of the groove
    const PITCHES = 5;
    const LOWEST_PITCH = 36;
    const PITCH_STEP = 12;

    // A side is made of a few motifs, each a turn long and played for this
    // many turns, with a note changed here and there
    const MOTIFS = 3;
    const SECTION_TURNS = 4;
    const SILENT_SHARE = 0.25;
    const CHANGED_SHARE = 0.1;

    // Text from the page around this one: its origin, the message's type,
    // the most characters kept, and the turns backward that read it all
    const TEXT_ORIGIN = 'https://eigenomar.com';
    const TEXT_TYPE = 'turntable-text';
    const MAX_TEXT = 240;
    const READ_TURNS = 1.5;

    // Every parameter has a default and a range, and clampParams enforces
    // them. seed, turns and notes make the side, and the others only change
    // how it is played.
    const PARAMS = {
        rpm: { default: 33, min: 8, max: 78, step: 1, integer: true, label: 'speed (turns a minute)' },
        weight: { default: 0.6, min: 0.1, max: 2, step: 0.1, label: 'platter weight' },
        turns: { default: 24, min: 8, max: 36, step: 1, integer: true, label: 'turns on the side' },
        notes: { default: 8, min: 3, max: 12, step: 1, integer: true, label: 'notes in a turn' },
        seed: { default: 1, min: 0, max: 4294967295, step: 1, integer: true, label: 'seed' },
    };

    // A preset leaves out the seed, so the visitor's seed survives a change
    // of preset
    const PRESETS = [
        {
            id: 'long-player',
            label: 'long player',
            note: '33 turns a minute: slow enough to watch each note strike and fade',
            params: { rpm: 33, weight: 0.6, turns: 24, notes: 8 },
        },
        {
            id: 'single',
            label: 'single',
            note: '45 turns a minute: a short side on a light platter, quick to answer your hand',
            params: { rpm: 45, weight: 0.3, turns: 12, notes: 6 },
        },
        {
            id: 'shellac',
            label: 'shellac',
            note: '78 turns a minute: the notes run together',
            params: { rpm: 78, weight: 0.9, turns: 18, notes: 10 },
        },
        {
            id: 'slow-side',
            label: 'slow side',
            note: '16 turns a minute on a heavy platter: a push carries on for a while',
            params: { rpm: 16, weight: 1.8, turns: 30, notes: 12 },
        },
    ];

    // A share link holds the seed and every parameter, in this order, in
    // the format ../lib/engine-sim.js describes:
    //
    //   seed=1&rpm=33&weight=0.6&turns=24&notes=8
    const LINK_KEYS = ['seed', 'rpm', 'weight', 'turns', 'notes'];

    const { clampParams, decodeLink, defaults, encodeLink, matchPreset } =
        paramSet(PARAMS, PRESETS, LINK_KEYS);

    // The side and its colors draw from separate streams of one seed
    const SIDE_STREAM = 0x2f6e2b15;
    const COLOR_STREAM = 0x165667b1;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    // The side

    // Every note of a side: its strength, 0 for a rest, and its pitch
    function buildSide(input) {
        const { seed, turns, notes } = clampParams(input);
        const random = mulberry32(streamSeed(seed, SIDE_STREAM));

        const note = () => {
            const silent = random() < SILENT_SHARE;
            const strength = 0.4 + 0.6 * random();
            const pitch = Math.floor(random() * PITCHES);
            return { strength: silent ? 0 : strength, pitch };
        };

        const motifs = [];
        for (let m = 0; m < MOTIFS; m++) {
            const motif = Array.from({ length: notes }, note);
            // Every turn starts on a strike, so none is all rests
            motif[0].strength = 1;
            motifs.push(motif);
        }

        const strength = new Float64Array(turns * notes);
        const pitch = new Uint8Array(turns * notes);
        let motif = 0;
        for (let t = 0; t < turns; t++) {
            if (t > 0 && t % SECTION_TURNS === 0) {
                motif = (motif + 1 + Math.floor(random() * (MOTIFS - 1))) % MOTIFS;
            }
            for (let n = 0; n < notes; n++) {
                const changed = random() < CHANGED_SHARE;
                const other = note();
                const played = changed && n > 0 ? other : motifs[motif][n];
                strength[t * notes + n] = played.strength;
                pitch[t * notes + n] = played.pitch;
            }
        }
        return { turns, notes, strength, pitch };
    }

    // How loud the groove is at a turn, 0 to 1: each note strikes and fades
    // to nothing before the next. Silent off the music.
    function level(side, turn) {
        if (!(turn >= 0 && turn < side.turns)) {
            return 0;
        }
        const at = turn * side.notes;
        const index = Math.min(Math.floor(at), side.strength.length - 1);
        const within = at - index;
        if (within < ATTACK) {
            return side.strength[index] * (within / ATTACK);
        }
        const left = (1 - within) / (1 - ATTACK);
        return side.strength[index] * left * left;
    }

    // One wave a unit, from two parabolas, close to a sine
    function wave(x) {
        const u = x - Math.floor(x);
        return u < 0.5 ? 16 * u * (0.5 - u) : -16 * (u - 0.5) * (1 - u);
    }

    // The groove's swing to either side at a turn, -1 to 1
    function groove(side, turn) {
        const loud = level(side, turn);
        if (loud === 0) {
            return 0;
        }
        const index = Math.min(Math.floor(turn * side.notes), side.pitch.length - 1);
        return loud * wave(turn * (LOWEST_PITCH + PITCH_STEP * side.pitch[index]));
    }

    // How far the needle is from the center at a turn, in record radii
    function radiusAt(side, turn) {
        return OUTER_RADIUS - (OUTER_RADIUS - INNER_RADIUS) * clamp(turn / side.turns, 0, 1);
    }

    // The run

    // The needle down at the start of the side, and the record standing.
    // read is how far the record has turned backward since then, up to what
    // reads a whole text.
    function createState() {
        return {
            turn: 0,
            velocity: 0,
            read: 0,
            trace: new Float32Array(TRACE_LENGTH),
            head: 0,
        };
    }

    function move(state, side, delta) {
        let turn = state.turn + delta;
        // Whole turns, so the record never jumps under the needle
        if (turn < -1) {
            turn -= Math.floor(turn) + 1;
        }
        const end = side.turns + RUN_OUT;
        if (turn > end + 1) {
            turn -= Math.floor(turn - end);
        }
        state.turn = turn;
        if (delta < 0) {
            state.read = Math.min(READ_TURNS, state.read - delta);
        }
    }

    // A hand moves the record by delta turns in this many seconds. Anything
    // that isn't a number moves nothing.
    function scratch(state, side, delta, seconds) {
        if (!Number.isFinite(delta) || !Number.isFinite(seconds)) {
            return;
        }
        const held = clamp(delta, -MAX_SCRATCH, MAX_SCRATCH);
        move(state, side, held);
        state.velocity = clamp(held / Math.max(seconds, DT), -MAX_SPEED, MAX_SPEED);
    }

    const runOut = (state, side) => state.turn >= side.turns + RUN_OUT;

    // One step of the motor, or of a hand resting on the record, whose own
    // movements scratch has already made
    function step(state, side, params, held) {
        const motor = params.rpm / 60;
        if (held) {
            state.velocity *= HAND_DRAG;
        } else {
            const target = runOut(state, side) ? 0 : motor;
            state.velocity += (target - state.velocity) * Math.min(1, DT / params.weight);
            move(state, side, state.velocity * DT);
        }
        if ((held || runOut(state, side)) && Math.abs(state.velocity) < STILL) {
            state.velocity = 0;
        }

        // A record is as loud as it is fast, and silent standing still.
        // Read backward, the value is negative.
        const loud = clamp(state.velocity / motor, -1, 1);
        state.trace[state.head] = level(side, state.turn) * loud;
        state.head = (state.head + 1) % TRACE_LENGTH;
    }

    // The side is over and the record has stopped
    function finished(state, side) {
        return runOut(state, side) && state.velocity === 0;
    }

    // Text

    // The text a message carries, on one line, or null for any message but
    // a well-formed one from TEXT_ORIGIN. An empty text takes the last away.
    function textFrom(origin, data) {
        if (origin !== TEXT_ORIGIN || data === null || typeof data !== 'object'
            || data.type !== TEXT_TYPE || typeof data.text !== 'string') {
            return null;
        }
        const line = data.text
            .replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]+/g, ' ')
            .replace(/ +/g, ' ')
            .trim();
        return Array.from(line).slice(0, MAX_TEXT).join('').trim();
    }

    // The part of a text read so far, and the part still to read
    function splitText(text, read) {
        const letters = Array.from(text);
        const count = Math.floor(letters.length * clamp(read / READ_TURNS, 0, 1));
        return [letters.slice(0, count).join(''), letters.slice(count).join('')];
    }

    // One hue for each pitch, and one for the label, as { h, s, l }
    function palette(seed) {
        const random = mulberry32(streamSeed(clampParams({ seed }).seed, COLOR_STREAM));
        const base = Math.floor(random() * 360);
        const spread = 18 + Math.floor(random() * 22);
        const pitches = [];
        for (let i = 0; i < PITCHES; i++) {
            pitches.push({ h: (base + i * spread) % 360, s: 52, l: 64 });
        }
        return { pitches, label: { h: (base + 180) % 360, s: 38, l: 46 } };
    }

    const api = {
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
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        root.Turntable = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
