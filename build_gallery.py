#!/usr/bin/env python3

"""
Build the static gallery in gallery/.

Scans the generated artwork directories, writes downscaled thumbnails and
emits gallery/gallery-data.js, which gallery/index.html reads directly.

The generated data file is plain JavaScript rather than JSON so the gallery
also works when index.html is opened straight from disk, without a server.

Every piece is also classified by world, system and interaction, using the
vocabulary below. An image series sets these fields once on its group in
CATEGORIES, and the seven levels set them per track in their registry,
seven_levels.json. A live sketch, which is a canvas/<id>.html file, or an
engine, which is a canvas/<id>/index.html folder, sets them in its own
page, in a <script type="application/json" id="meta"> block. The build fails on any
value outside the vocabulary, and each item carries the result as
item["taxonomy"], or None when its piece is not classified yet.

Usage:
    python build_gallery.py

Rebuild every thumbnail, ignoring timestamps:
    python build_gallery.py --force
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath

from PIL import Image


IMAGE_EXTENSIONS = {".png", ".jpg"}
SKETCH_EXTENSIONS = {".html"}

GALLERY_DIRECTORY = "gallery"
THUMBNAIL_DIRECTORY = "thumbs"
DATA_FILENAME = "gallery-data.js"

# Where the gallery is published. A generated manifest gives full URLs,
# because other sites read it.
PUBLIC_BASE_URL = "https://gallery.eigenomar.com/"

# The seven levels' registry lists every image before it exists, and the
# build writes this manifest beside the images, with each one's status,
# size and public URL (collect_registry_items).
REGISTRY_MANIFEST_FILENAME = "manifest.json"

# A level's file stem is <track>_<NN>_<color>_<form>, such as
# time_03_orange_bloom, and a diagram's is connections_<label>
# (dev_plan.md §4.2.1).
LEVEL_STEM_PATTERN = re.compile(
    r"^(?P<track>[a-z]+)_(?P<level>\d{2})_[a-z]+_[a-z]+$"
)
TRACK_ID_PATTERN = re.compile(r"^[a-z]+$")

DEFAULT_THUMBNAIL_SIZE = 640
THUMBNAIL_QUALITY = 80

# A gallery tile shows at most a 2:1 window of its image, and crops anything
# longer (TILE_MAX_ASPECT in gallery/gallery.js, keep the two equal).
# Thumbnails of those longer pieces are sized so the window, not the whole
# strip, gets the thumbnail size, or the crop would be blurry.
TILE_MAX_ASPECT = 2

# Matches render engine output such as:
# fault_line__blood_signal__v01.png
RENDER_ENGINE_PATTERN = re.compile(
    r"^(?P<scene>[a-z_]+)__(?P<palette>[a-z_]+)__v(?P<variant>\d+)$"
)

# Most sketches name their own output file, which is a more reliable link
# back to the source than matching stems. Covers both:
#   surface.write_to_png("cc_pycairo/gen/symmetric_art.png")
#   pygame.image.save(screen, 'cc_pygame/gen/jpger_03.jpg')
OUTPUT_PATH_PATTERN = re.compile(
    r"""(?:write_to_png|image\.save)\(\s*"""
    r"""(?:[^,()"']+,\s*)?"""
    r"""["'](?P<path>[^"']+\.(?:png|jpg))["']""",
    re.IGNORECASE,
)

# Directories holding sketch scripts, searched for output declarations.
SCRIPT_DIRECTORIES = ("cc_pygame", "cc_pycairo")

# A live sketch classifies itself in its own page, in a block such as:
#   <script type="application/json" id="meta">{"world": ...}</script>
SCRIPT_TAG_PATTERN = re.compile(
    r"<script\b(?P<attributes>[^>]*)>(?P<body>.*?)</script\s*>",
    re.IGNORECASE | re.DOTALL,
)
META_ID_PATTERN = re.compile(r"""(?:^|\s)id\s*=\s*["']meta["']""")
JSON_TYPE_PATTERN = re.compile(
    r"""(?:^|\s)type\s*=\s*["']application/json["']""",
    re.IGNORECASE,
)

# A page the gallery doesn't list also asks search engines not to, with:
#   <meta name="robots" content="noindex">
META_TAG_PATTERN = re.compile(r"<meta\b(?P<attributes>[^>]*)>", re.IGNORECASE)
ROBOTS_NAME_PATTERN = re.compile(
    r"""(?:^|\s)name\s*=\s*["']robots["']""",
    re.IGNORECASE,
)
NOINDEX_PATTERN = re.compile(
    r"""(?:^|\s)content\s*=\s*["'][^"']*\bnoindex\b""",
    re.IGNORECASE,
)

# A world is a piece's artistic identity: slug -> (identity, concepts).
WORLDS = {
    "abstract": (
        "expressive, nonrepresentational compositions",
        "chaos, emotion, entropy",
    ),
    "geometric": (
        "patterns, symmetry, transformations, fractals",
        "order, repetition, precision",
    ),
    "mystic": (
        "sigils, celestial diagrams, symbolic structures",
        "ritual, symbolism, transcendence",
    ),
    "mechanical": (
        "gears, linkages, kinetic sculptures",
        "causality, interdependence, rhythm",
    ),
    "organic": (
        "growth, branching, evolving organisms",
        "life, adaptation, emergence",
    ),
    "fluid": (
        "liquid motion, turbulence, diffusion",
        "flow, transformation, continuity",
    ),
    "cosmic": (
        "orbits, gravitational systems, celestial structures",
        "scale, infinity, spacetime",
    ),
    "glitch": (
        "distortion, feedback, digital corruption",
        "instability, noise, fragmentation",
    ),
    "typographic": (
        "generative lettering, glyphs, procedural poetry",
        "language, meaning, communication",
    ),
    "perceptual": (
        "optical illusions, moiré patterns, impossible forms",
        "ambiguity, perception, paradox",
    ),
    "dynamical": (
        "attractors, phase spaces, nonlinear simulations",
        "determinism, complexity, chaos",
    ),
    "topographic": (
        "generative terrain, contours, imaginary landscapes",
        "space, geography, formation",
    ),
}

# The rules that drive a piece.
SYSTEMS = {
    "particle-fields": "particle fields and flocking",
    "attractors": "attractors and dynamical systems",
    "cellular-automata": "cellular automata",
    "reaction-diffusion": "reaction-diffusion",
    "recursive-growth": "recursive growth and L-systems",
    "oscillators": "oscillators and coupled systems",
    "procedural-geometry": "procedural geometry",
    "noise-fields": "noise fields and turbulence",
    "constraints": "physical constraints and linkages",
    "image-feedback": "image transformations and feedback",
    "agents": "autonomous agents following simple rules",
}

# How a visitor influences a live sketch.
INTERACTIONS = {
    "pointer": "pointer attraction and repulsion",
    "gesture-drawing": "gesture drawing",
    "touch-drag": "touch and drag",
    "parameter-manipulation": "parameter manipulation",
    "rule-mutation": "rule mutation",
    "placement": "placing obstacles or resources",
    "sound-input": "sound and rhythm input",
    "autonomous": "autonomous evolution",
}

# What a live sketch lets a visitor do. Declare only the meaningful ones.
MODES = {
    "observe": "the system evolves on its own",
    "intervene": "the visitor disturbs or redirects the system",
    "compose": "the visitor builds patterns, structures or rules with it",
}

# Classification fields an image series may set on its group.
SERIES_FIELDS = ("world", "worlds", "systems", "concept")

# Fields that only make sense for something a visitor can run.
LIVE_FIELDS = ("interactions", "modes")

# Everything a live sketch's meta block may contain.
PAGE_FIELDS = ("id", "title", "listed") + SERIES_FIELDS + LIVE_FIELDS

# Gallery routes that a category id would collide with: #/worlds is every
# piece by world, #/worlds/<id> is one piece, and the old toolkit categories
# redirect to the directories that replaced them (MOVED_ROUTES in
# gallery/gallery.js).
RESERVED_ROUTES = ("worlds", "pygame", "pycairo", "canvas")

# The gallery's directories, by kind of work. Each group reads one directory,
# manifest or registry. A group may also declare sections, folders one level
# below it: its pieces stay in the group's items, and each names its folder
# in item["section"] (see collect_sections).
CATEGORIES = [
    {
        "id": "engines",
        "title": "engines",
        "blurb": (
            "systems that make work from rules and parameters, not one "
            "drawing at a time."
        ),
        "groups": [
            {
                "id": "interactive",
                "title": "interactive",
                "blurb": (
                    "engines that run live in the page, to watch and to "
                    "steer. click a preview to run it."
                ),
                # One folder per engine, canvas/<id>/index.html. The files
                # directly in canvas/ are the animated sketches below.
                "directory": "canvas",
                "pages": "folders",
                "kind": "sketch",
            },
            {
                "id": "render-engine",
                "title": "render engine",
                "blurb": (
                    "scenes crossed with palettes. geometry is held constant "
                    "per scene, so a row of variants is the same composition "
                    "in a different key."
                ),
                "directory": "cc_pycairo/gen/render_engine_output",
                "kind": "image",
                "source": "render_engine",
                "facets": [
                    {"key": "scene", "label": "Scene"},
                    {"key": "palette", "label": "Palette"},
                    {"key": "variant", "label": "Variant"},
                ],
                "world": "abstract",
                "worlds": ["fluid"],
                "systems": ["noise-fields", "procedural-geometry"],
                "concept": (
                    "one composition in many keys: how palette alone "
                    "changes feeling"
                ),
            },
        ],
    },
    {
        "id": "raw",
        "title": "raw",
        "blurb": (
            "studies and one-off sketches, straight from the script that "
            "drew them."
        ),
        "groups": [
            {
                "id": "pygame",
                "title": "pygame",
                "blurb": (
                    "numbered studies in shape and polar math. every sketch "
                    "draws once, saves a JPG and exits. jpger_NN.jpg is "
                    "rendered by the pnger_NN.py of the same number."
                ),
                "directory": "cc_pygame/gen",
                "kind": "image",
                "source": "pygame_sketch",
                "world": "geometric",
                "worlds": ["abstract", "perceptual"],
                "systems": ["procedural-geometry"],
                "concept": (
                    "order from repetition: simple shapes multiplied by a "
                    "rule"
                ),
            },
            {
                "id": "pycairo",
                "title": "pycairo",
                "blurb": (
                    "one script, one image. each file hardcodes its own "
                    "palette and composition. the pieces selected for 12. "
                    "are listed there rather than here."
                ),
                "directory": "cc_pycairo/gen",
                "exclude_manifests": ["12.txt"],
                "kind": "image",
                "source": "pycairo_sketch",
                "world": "abstract",
                "worlds": ["organic", "geometric"],
                "systems": [
                    "noise-fields",
                    "procedural-geometry",
                    "recursive-growth",
                ],
                "concept": (
                    "texture, flow and branching, explored one script at "
                    "a time"
                ),
            },
        ],
    },
    {
        "id": "illustrations",
        "title": "illustrations",
        "blurb": "series with an order and titles of their own.",
        "groups": [
            {
                "id": "12",
                "title": "12.",
                "blurb": (
                    "a selected series, in the order and under the titles "
                    "set out in 12.txt."
                ),
                "manifest": "12.txt",
                "search": ["cc_pycairo/gen"],
                "kind": "image",
                "source": "pycairo_sketch",
                "world": "abstract",
                "worlds": ["organic", "fluid"],
                "systems": ["noise-fields", "recursive-growth"],
                "concept": (
                    "the elements as motion: wind, heat, soil and water "
                    "traced in strokes"
                ),
            },
            {
                "id": "7-levels",
                "title": "7 levels",
                "blurb": (
                    "the art behind seven reading tracks: a folder for each "
                    "track, and two diagrams of how the tracks connect. a "
                    "piece shows here once it's made."
                ),
                # Every level and diagram, made or not, in reading order.
                # Each track sets its folder and classification there.
                "registry": {
                    "file": "seven_levels.json",
                    "connections": "seven_levels_connections.json",
                    "directory": "cc_pycairo/gen/seven_levels",
                },
                "kind": "image",
                "source": "pycairo_sketch",
                "sections": [
                    {
                        "id": "cosmos",
                        "title": "cosmos",
                        "blurb": (
                            "seven pieces built on mathematical models "
                            "instead of Bézier strokes: spiral galaxies, "
                            "coupled oscillators, Platonic solids, curved "
                            "spacetime, field lines, drum modes and "
                            "spherical harmonics, one for each level of the "
                            "universe track."
                        ),
                    },
                    {"id": "time", "title": "time"},
                    {"id": "sound", "title": "sound"},
                    {"id": "information", "title": "information"},
                    {"id": "chaos", "title": "chaos"},
                    {"id": "communication", "title": "communication"},
                    {"id": "play", "title": "play"},
                ],
            },
        ],
    },
    {
        "id": "animated",
        "title": "animated",
        "blurb": (
            "live sketches in plain JavaScript. these run in the page "
            "instead of rendering to a file."
        ),
        "groups": [
            {
                "id": "canvas",
                "title": "canvas",
                "blurb": "click a preview to run it.",
                "directory": "canvas",
                "pages": "files",
                "kind": "sketch",
            },
        ],
    },
]


def natural_sort_key(value: str) -> list[object]:
    """
    Sort names containing numbers naturally.

    Example:
        jpger_2.jpg comes before jpger_10.jpg
    """
    return [
        int(part) if part.isdigit() else part.casefold()
        for part in re.split(r"(\d+)", value)
    ]


def normalize_path(path: str) -> str:
    """Normalize a path written inside a script for comparison."""
    normalized = path.strip().replace("\\", "/")

    while normalized.startswith("./"):
        normalized = normalized[2:]

    return PurePosixPath(normalized).as_posix()


def humanize(value: str) -> str:
    """Turn a file or scene stem into a readable label."""
    spaced = value.replace("_", " ").replace("-", " ")
    return re.sub(r"\s+", " ", spaced).strip()


def title_for(image_stem: str, metadata: dict[str, str]) -> str:
    """
    Build a tile label.

    Render engine names carry three fields, so they read better separated
    than run together: "fault line · blood signal · v01".
    """
    if metadata:
        return " · ".join(
            metadata[key]
            for key in ("scene", "palette", "variant")
            if metadata.get(key)
        )

    return humanize(image_stem)


def relative_to_gallery(repo_relative_path: str) -> str:
    """Rewrite a repository path for use inside gallery/index.html."""
    return f"../{repo_relative_path}"


def build_output_index(repo_root: Path) -> dict[str, str]:
    """
    Map generated image paths to the script that declares them.

    Scripts that build their output path at runtime are simply absent, and
    fall back to the per group heuristics in find_source_script.
    """
    index: dict[str, str] = {}

    for directory_name in SCRIPT_DIRECTORIES:
        directory = repo_root / directory_name

        if not directory.is_dir():
            continue

        scripts = sorted(directory.glob("*.py"), key=lambda p: p.name)

        for script in scripts:
            script_relative = script.relative_to(repo_root).as_posix()
            contents = script.read_text(encoding="utf-8", errors="ignore")

            for match in OUTPUT_PATH_PATTERN.finditer(contents):
                output_path = normalize_path(match.group("path"))

                # First declaration wins, so a later copy of a sketch does
                # not steal attribution from the original.
                index.setdefault(output_path, script_relative)

    return index


def find_source_script(
    repo_root: Path,
    output_index: dict[str, str],
    source_kind: str | None,
    image_stem: str,
    repo_relative_image: str,
) -> str | None:
    """
    Locate the script that produced an image.

    Returns a repository relative path, or None when no match exists.
    """
    declared = output_index.get(normalize_path(repo_relative_image))

    if declared:
        return declared

    if source_kind == "render_engine":
        candidates = ["cc_pycairo/render_engine.py"]

    elif source_kind == "pycairo_sketch":
        candidates = [f"cc_pycairo/{image_stem}.py"]

    elif source_kind == "pygame_sketch":
        match = re.match(r"^jpger_(\d+)$", image_stem)

        if match is None:
            return None

        candidates = [f"cc_pygame/pnger_{match.group(1)}.py"]

    else:
        return None

    for candidate in candidates:
        if (repo_root / candidate).is_file():
            return candidate

    return None


def describe_image(image_stem: str, source_kind: str | None) -> dict[str, str]:
    """Extract facet metadata from a filename."""
    if source_kind != "render_engine":
        return {}

    match = RENDER_ENGINE_PATTERN.match(image_stem)

    if match is None:
        return {}

    return {
        "scene": humanize(match.group("scene")),
        "palette": humanize(match.group("palette")),
        "variant": f"v{match.group('variant')}",
    }


def read_manifest(manifest_path: Path) -> list[dict[str, str]]:
    """
    Read a curated list of images.

    One entry per line, blank lines and # comments ignored:

        00: 12: bezier_brush_12
        01: the rope holding the wind: textural_forest

    The last field is the image stem. Anything before it is an optional
    position and an optional title, so titles may themselves contain colons.
    """
    entries: list[dict[str, str]] = []

    for line in manifest_path.read_text(encoding="utf-8").splitlines():
        text = line.split("#", 1)[0].strip()

        if not text:
            continue

        fields = [field.strip() for field in text.split(":")]

        if len(fields) >= 3:
            entry = {
                "index": fields[0],
                "title": ":".join(fields[1:-1]).strip(),
                "stem": fields[-1],
            }
        elif len(fields) == 2:
            entry = {"index": "", "title": fields[0], "stem": fields[1]}
        else:
            entry = {"index": "", "title": "", "stem": fields[0]}

        if entry["stem"]:
            entries.append(entry)

    return entries


def manifest_stems(repo_root: Path, manifest_names: list[str]) -> set[str]:
    """Collect the image stems named by one or more manifests."""
    stems: set[str] = set()

    for name in manifest_names:
        path = repo_root / name

        if path.is_file():
            stems.update(entry["stem"] for entry in read_manifest(path))

    return stems


def resolve_manifest_stem(
    repo_root: Path,
    search_directories: list[str],
    stem: str,
) -> Path | None:
    """Find the image a manifest entry names."""
    for directory_name in search_directories:
        for extension in sorted(IMAGE_EXTENSIONS):
            candidate = repo_root / directory_name / f"{stem}{extension}"

            if candidate.is_file():
                return candidate

    return None


def thumbnail_relative_path(
    category_id: str,
    repo_relative_image: str,
    registry: dict[str, str],
) -> str:
    """
    Choose a thumbnail path for an image.

    Thumbnails are keyed per category rather than per group, so an image
    listed in a curated group reuses the thumbnail the directory scan
    already produced instead of duplicating it.
    """
    stem = PurePosixPath(repo_relative_image).stem
    candidate = f"{THUMBNAIL_DIRECTORY}/{category_id}/{stem}.jpg"

    owner = registry.get(candidate)

    if owner is None or owner == repo_relative_image:
        registry[candidate] = repo_relative_image
        return candidate

    # Two different images share a stem, so keep them apart.
    digest = hashlib.sha1(repo_relative_image.encode("utf-8")).hexdigest()[:8]
    candidate = f"{THUMBNAIL_DIRECTORY}/{category_id}/{stem}-{digest}.jpg"
    registry[candidate] = repo_relative_image

    return candidate


def thumbnail_bounds(size: tuple[int, int], max_size: int) -> tuple[int, int]:
    """
    Return the box a thumbnail of an image this size is fitted into.

    Usually max_size square. A piece longer than TILE_MAX_ASPECT is shown
    cropped to that aspect, so its long side is allowed to grow until the
    cropped window gets max_size: a 375x3000 strip becomes 320x2560, not
    80x640.
    """
    long_side, short_side = max(size), min(size)
    window = min(long_side, short_side * TILE_MAX_ASPECT)
    long_limit = max(max_size, round(long_side * max_size / window))

    return long_limit, long_limit


def build_thumbnail(
    source_path: Path,
    thumbnail_path: Path,
    max_size: int,
    force: bool,
) -> tuple[int, int]:
    """
    Write a downscaled thumbnail and return the original pixel size.

    Existing thumbnails newer than their source are left alone.
    """
    with Image.open(source_path) as image:
        original_size = image.size

        is_current = (
            thumbnail_path.exists()
            and thumbnail_path.stat().st_mtime >= source_path.stat().st_mtime
        )

        if is_current and not force:
            return original_size

        bounds = thumbnail_bounds(original_size, max_size)

        # Lets Pillow decode large JPEGs at a reduced size.
        image.draft("RGB", (bounds[0] * 2, bounds[1] * 2))

        if image.mode in {"RGBA", "LA", "P"}:
            image = image.convert("RGBA")
            flattened = Image.new("RGB", image.size, (0, 0, 0))
            flattened.paste(image, mask=image.split()[-1])
            image = flattened
        else:
            image = image.convert("RGB")

        image.thumbnail(bounds, Image.LANCZOS)

        thumbnail_path.parent.mkdir(parents=True, exist_ok=True)
        image.save(
            thumbnail_path,
            format="JPEG",
            quality=THUMBNAIL_QUALITY,
            optimize=True,
            progressive=True,
        )

    return original_size


def build_image_item(
    repo_root: Path,
    gallery_root: Path,
    category_id: str,
    group: dict,
    path: Path,
    context: dict,
    title: str | None = None,
    extra_meta: dict[str, str] | None = None,
) -> dict:
    """Build one gallery item from one image file."""
    repo_relative = path.relative_to(repo_root).as_posix()

    thumbnail_relative = thumbnail_relative_path(
        category_id=category_id,
        repo_relative_image=repo_relative,
        registry=context["thumbnails"],
    )

    width, height = build_thumbnail(
        source_path=path,
        thumbnail_path=gallery_root / thumbnail_relative,
        max_size=context["max_size"],
        force=context["force"],
    )

    source_script = find_source_script(
        repo_root=repo_root,
        output_index=context["output_index"],
        source_kind=group.get("source"),
        image_stem=path.stem,
        repo_relative_image=repo_relative,
    )

    metadata = describe_image(path.stem, group.get("source"))
    metadata.update(extra_meta or {})

    return {
        "id": path.stem,
        "kind": "image",
        "title": title or title_for(path.stem, metadata),
        "thumb": thumbnail_relative,
        "full": relative_to_gallery(repo_relative),
        "width": width,
        "height": height,
        "bytes": path.stat().st_size,
        "meta": metadata,
        "source": (
            relative_to_gallery(source_script) if source_script else None
        ),
        "sourceLabel": source_script,
    }


def collect_image_items(
    repo_root: Path,
    gallery_root: Path,
    category_id: str,
    group: dict,
    context: dict,
) -> list[dict]:
    """Build one item per image in a group directory, in natural order."""
    directory = repo_root / group["directory"]

    if not directory.is_dir():
        print(f"  skipped, directory not found: {group['directory']}")
        return []

    # Images promoted into a curated group are left out here, so a piece
    # appears in one place rather than twice.
    excluded = manifest_stems(
        repo_root,
        group.get("exclude_manifests", []),
    )

    paths = sorted(
        (
            path
            for path in directory.iterdir()
            if path.is_file()
            and path.suffix.casefold() in IMAGE_EXTENSIONS
            and path.stem not in excluded
        ),
        key=lambda path: natural_sort_key(path.name),
    )

    if excluded:
        print(f"  {group['id']}: {len(excluded)} excluded by manifest")

    return [
        build_image_item(
            repo_root=repo_root,
            gallery_root=gallery_root,
            category_id=category_id,
            group=group,
            path=path,
            context=context,
        )
        for path in paths
    ]


def collect_manifest_items(
    repo_root: Path,
    gallery_root: Path,
    category_id: str,
    group: dict,
    context: dict,
) -> list[dict]:
    """
    Build one item per manifest entry, keeping the listed order.

    The manifest is the running order of a series, so it is never sorted.
    """
    manifest_path = repo_root / group["manifest"]

    if not manifest_path.is_file():
        print(f"  skipped, manifest not found: {group['manifest']}")
        return []

    items: list[dict] = []

    for entry in read_manifest(manifest_path):
        path = resolve_manifest_stem(
            repo_root=repo_root,
            search_directories=group.get("search", []),
            stem=entry["stem"],
        )

        if path is None:
            print(
                f"  warning: {group['manifest']} lists "
                f"{entry['stem']!r}, which was not found"
            )
            continue

        extra_meta = {"file": entry["stem"]}

        if entry["index"]:
            extra_meta = {"no": entry["index"], **extra_meta}

        items.append(
            build_image_item(
                repo_root=repo_root,
                gallery_root=gallery_root,
                category_id=category_id,
                group=group,
                path=path,
                context=context,
                title=entry["title"] or humanize(entry["stem"]),
                extra_meta=extra_meta,
            )
        )

    return items


class MetadataError(ValueError):
    """A piece's classification is malformed or uses an unknown value."""


def check_slugs(
    value: object,
    vocabulary: dict,
    field: str,
    where: str,
) -> list[str]:
    """Return a list of known slugs, or raise if any entry is unknown."""
    if not isinstance(value, list) or not all(
        isinstance(entry, str) for entry in value
    ):
        raise MetadataError(f"{where}: {field} must be a list of slugs")

    unknown = [entry for entry in value if entry not in vocabulary]

    if unknown:
        raise MetadataError(
            f"{where}: unknown {field} {', '.join(map(repr, unknown))}. "
            f"known: {', '.join(vocabulary)}"
        )

    if len(set(value)) != len(value):
        raise MetadataError(f"{where}: {field} lists the same slug twice")

    return list(value)


def build_taxonomy(fields: dict, where: str, live: bool) -> dict:
    """
    Validate one piece's classification and fill in what it leaves out.

    world is required. A live sketch also needs interactions and modes,
    which an image series may not declare. worlds and systems default to
    empty lists, and concept to None.
    """
    world = fields.get("world")

    if not isinstance(world, str) or world not in WORLDS:
        raise MetadataError(
            f"{where}: world must be one of {', '.join(WORLDS)}, "
            f"not {world!r}"
        )

    worlds = check_slugs(fields.get("worlds", []), WORLDS, "worlds", where)

    if world in worlds:
        raise MetadataError(
            f"{where}: {world!r} is the primary world, so it cannot also "
            f"be a secondary one"
        )

    systems = check_slugs(
        fields.get("systems", []), SYSTEMS, "systems", where
    )

    if live:
        missing = [field for field in LIVE_FIELDS if not fields.get(field)]

        if missing:
            raise MetadataError(
                f"{where}: a live sketch needs {' and '.join(missing)}"
            )

        interactions = check_slugs(
            fields["interactions"], INTERACTIONS, "interactions", where
        )
        modes = check_slugs(fields["modes"], MODES, "modes", where)
    else:
        declared = [field for field in LIVE_FIELDS if field in fields]

        if declared:
            raise MetadataError(
                f"{where}: {' and '.join(declared)} apply only to live "
                f"sketches"
            )

        interactions, modes = [], []

    concept = fields.get("concept")

    if concept is not None and (
        not isinstance(concept, str) or not concept.strip()
    ):
        raise MetadataError(f"{where}: concept must be a line of text")

    return {
        "world": world,
        "worlds": worlds,
        "systems": systems,
        "interactions": interactions,
        "modes": modes,
        "concept": concept.strip() if concept else None,
    }


def series_taxonomy(category_id: str, group: dict) -> dict | None:
    """
    Validate the classification an image series sets on its group.

    A series that sets none of the fields yet returns None, which leaves
    its pieces unclassified rather than failing the build.
    """
    where = f"CATEGORIES {category_id}/{group['id']}"

    declared = {
        field: group[field]
        for field in SERIES_FIELDS + LIVE_FIELDS
        if field in group
    }

    if group["kind"] != "image":
        if declared:
            raise MetadataError(
                f"{where}: live sketches classify themselves in their own "
                f"page, so remove {', '.join(declared)} from the group"
            )

        return None

    if not declared:
        return None

    return build_taxonomy(declared, where, live=False)


def read_json_file(path: Path, where: str) -> object:
    """Parse a hand-written JSON file, or fail the build saying where."""
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise MetadataError(f"{where}: not valid JSON ({error})") from None


def optional_text(value: object, field: str, where: str) -> str | None:
    """A field that is null until it is written, then a line of text."""
    if value is None:
        return None

    if not isinstance(value, str) or not value.strip():
        raise MetadataError(f"{where}: {field} must be null or a line of text")

    return value


def required_list(container: dict, field: str, where: str) -> list:
    value = container.get(field)

    if not isinstance(value, list):
        raise MetadataError(f"{where}: {field} must be a list")

    return value


def required_text(container: dict, field: str, where: str) -> str:
    value = container.get(field)

    if not isinstance(value, str) or not value.strip():
        raise MetadataError(f"{where}: {field} must be a line of text")

    return value


def read_registry(repo_root: Path, group: dict) -> dict:
    """
    Read and check the seven levels' registry and its connections.

    Returns {"tracks": {id: track}, "entries": [...]}, with one entry per
    level, track by track in reading order, then one per diagram. An entry
    carries its id, track, level, label, stem, alt, caption, and the folder
    and classification its track sets. A diagram has no track or folder,
    and sets its own classification, if any.

    Fails the build on a duplicate or misnumbered id, a stem that breaks
    the naming rule, a folder the group doesn't declare, a value outside the
    vocabulary, or a connection to something the registry doesn't list.
    """
    registry = group["registry"]
    where = registry["file"]
    data = read_json_file(repo_root / registry["file"], where)

    if not isinstance(data, dict):
        raise MetadataError(f"{where}: must be a JSON object")

    sections = {section["id"] for section in group.get("sections", [])}
    tracks: dict[str, dict] = {}
    entries: list[dict] = []

    # Every stem carries its track and level, or its diagram's label, and
    # those are unique, so unique ids give unique stems.
    for position, track in enumerate(
        required_list(data, "tracks", where), start=1
    ):
        if not isinstance(track, dict):
            raise MetadataError(f"{where}: every track must be an object")

        track_id = track.get("id")

        if not isinstance(track_id, str) or not TRACK_ID_PATTERN.match(
            track_id
        ):
            raise MetadataError(
                f"{where}: track {position}'s id must be lowercase letters, "
                f"not {track_id!r}"
            )

        track_where = f"{where} {track_id}"

        if track_id in tracks:
            raise MetadataError(
                f"{where}: two tracks have the id {track_id!r}"
            )

        if track.get("position") != position:
            raise MetadataError(
                f"{track_where}: position is {track.get('position')!r}, "
                f"but the track is listed {position}"
            )

        section = required_text(track, "gallery_label", track_where)

        if section not in sections:
            raise MetadataError(
                f"{track_where}: gallery_label {section!r} isn't a folder "
                f"of the group. known: {', '.join(sorted(sections))}"
            )

        taxonomy = build_taxonomy(
            {field: track[field] for field in SERIES_FIELDS if field in track},
            track_where,
            live=False,
        )

        tracks[track_id] = {
            "section": section,
            "taxonomy": taxonomy,
            "levels": set(),
        }

        for number, level in enumerate(
            required_list(track, "levels", track_where), start=1
        ):
            if not isinstance(level, dict):
                raise MetadataError(
                    f"{track_where}: every level must be an object"
                )

            level_id = f"{track_id}.{number}"

            if level.get("level") != number or level.get("id") != level_id:
                raise MetadataError(
                    f"{track_where}: level {number} must have level "
                    f"{number} and id {level_id!r}, not "
                    f"{level.get('level')!r} and {level.get('id')!r}"
                )

            level_where = f"{where} {level_id}"
            stem = required_text(level, "stem", level_where)
            match = LEVEL_STEM_PATTERN.match(stem)

            if (
                match is None
                or match.group("track") != track_id
                or int(match.group("level")) != number
            ):
                raise MetadataError(
                    f"{level_where}: stem {stem!r} must be "
                    f"{track_id}_{number:02d}_<color>_<form>, in lowercase "
                    f"letters"
                )

            tracks[track_id]["levels"].add(level_id)

            entries.append(
                {
                    "id": level_id,
                    "track": track_id,
                    "level": number,
                    "label": required_text(level, "label", level_where),
                    "stem": stem,
                    "alt": optional_text(level.get("alt"), "alt", level_where),
                    "caption": optional_text(
                        level.get("caption"), "caption", level_where
                    ),
                    "section": section,
                    "taxonomy": taxonomy,
                }
            )

    diagram_ids: set[str] = set()

    for diagram in required_list(data, "diagrams", where):
        if not isinstance(diagram, dict):
            raise MetadataError(f"{where}: every diagram must be an object")

        label = diagram.get("label")

        if not isinstance(label, str) or not TRACK_ID_PATTERN.match(label):
            raise MetadataError(
                f"{where}: a diagram's label must be lowercase letters, "
                f"not {label!r}"
            )

        diagram_id = f"connections.{label}"
        diagram_where = f"{where} {diagram_id}"
        stem = f"connections_{label}"

        if diagram.get("id") != diagram_id or diagram.get("stem") != stem:
            raise MetadataError(
                f"{where}: the diagram labeled {label!r} must have id "
                f"{diagram_id!r} and stem {stem!r}"
            )

        if diagram_id in diagram_ids:
            raise MetadataError(
                f"{where}: two diagrams have the id {diagram_id!r}"
            )

        diagram_ids.add(diagram_id)

        # A diagram may classify itself as a track does (SL10), and one that
        # doesn't stays unclassified, with a warning once its image exists.
        declared = {
            field: diagram[field] for field in SERIES_FIELDS if field in diagram
        }
        taxonomy = (
            build_taxonomy(declared, diagram_where, live=False)
            if declared
            else None
        )

        entries.append(
            {
                "id": diagram_id,
                "track": None,
                "level": None,
                "label": label,
                "stem": stem,
                "alt": optional_text(diagram.get("alt"), "alt", diagram_where),
                "caption": optional_text(
                    diagram.get("caption"), "caption", diagram_where
                ),
                "section": None,
                "taxonomy": taxonomy,
            }
        )

    check_connections(repo_root, registry["connections"], tracks)

    return {"tracks": tracks, "entries": entries}


def check_connections(
    repo_root: Path,
    connections_file: str,
    tracks: dict[str, dict],
) -> None:
    """
    Fail the build when a connection names something the registry lacks.

    The connections file keeps no list of tracks or levels of its own, so
    its endpoints are checked against the registry: a meta edge joins two
    tracks, an atomic edge or a journey step two levels, and each step of a
    journey starts where the one before it ended.
    """
    where = connections_file
    path = repo_root / connections_file

    if not path.is_file():
        raise MetadataError(f"{where}: not found")

    data = read_json_file(path, where)

    if not isinstance(data, dict):
        raise MetadataError(f"{where}: must be a JSON object")

    levels = set().union(*(track["levels"] for track in tracks.values()))

    def check_edge(edge: object, known: set[str], edge_where: str) -> dict:
        if not isinstance(edge, dict):
            raise MetadataError(f"{edge_where}: must be an object")

        for end in ("source", "target"):
            if edge.get(end) not in known:
                raise MetadataError(
                    f"{edge_where}: {end} {edge.get(end)!r} isn't in the "
                    f"registry"
                )

        if edge["source"] == edge["target"]:
            raise MetadataError(
                f"{edge_where}: joins {edge['source']!r} to itself"
            )

        return edge

    for number, edge in enumerate(
        required_list(data, "meta_edges", where), start=1
    ):
        check_edge(edge, set(tracks), f"{where} meta edge {number}")

    for number, edge in enumerate(
        required_list(data, "atomic_edges", where), start=1
    ):
        check_edge(edge, levels, f"{where} atomic edge {number}")

    for number, journey in enumerate(
        required_list(data, "journeys", where), start=1
    ):
        journey_where = f"{where} journey {number}"

        if not isinstance(journey, dict):
            raise MetadataError(f"{journey_where}: must be an object")

        previous = None

        for step_number, step in enumerate(
            required_list(journey, "steps", journey_where), start=1
        ):
            step_where = f"{journey_where} step {step_number}"
            check_edge(step, levels, step_where)

            if previous is not None and step["source"] != previous["target"]:
                raise MetadataError(
                    f"{step_where}: starts at {step['source']!r}, but the "
                    f"step before it ends at {previous['target']!r}"
                )

            previous = step


def collect_registry_items(
    repo_root: Path,
    gallery_root: Path,
    category_id: str,
    group: dict,
    context: dict,
) -> list[dict]:
    """
    Build the items of a group read from a registry, and its manifest.

    The registry lists every image, made or not, so its order is the
    running order and is never sorted. An image that isn't on disk yet is
    skipped, with one warning per track, and listed in the manifest as
    planned.

    The manifest is queued in context["outputs"], and written only once the
    whole build has passed its checks.
    """
    registry = group["registry"]

    if not (repo_root / registry["file"]).is_file():
        print(f"  skipped, registry not found: {registry['file']}")
        return []

    data = read_registry(repo_root, group)
    items: list[dict] = []
    directory = registry["directory"].rstrip("/")
    public_base_url = f"{PUBLIC_BASE_URL}{directory}/"
    assets: list[dict] = []
    counts_by_track: dict[str, list[int]] = {}

    for entry in data["entries"]:
        path = resolve_manifest_stem(
            repo_root=repo_root,
            search_directories=[directory],
            stem=entry["stem"],
        )

        asset = {
            "id": entry["id"],
            "track": entry["track"],
            "level": entry["level"],
            "label": entry["label"],
            "filename": f"{entry['stem']}.png",
            "path": f"{directory}/{entry['stem']}.png",
            "status": "planned",
            "width": None,
            "height": None,
            "public_url": None,
        }
        assets.append(asset)

        # [not made yet, listed], per track.
        counts = counts_by_track.setdefault(
            entry["track"] or "diagrams", [0, 0]
        )
        counts[1] += 1

        if path is None:
            counts[0] += 1
            continue

        extra_meta = {"file": entry["stem"]}

        if entry["track"]:
            extra_meta = {
                "track": entry["section"],
                "level": str(entry["level"]),
                **extra_meta,
            }

        item = build_image_item(
            repo_root=repo_root,
            gallery_root=gallery_root,
            category_id=category_id,
            group=group,
            path=path,
            context=context,
            title=entry["label"],
            extra_meta=extra_meta,
        )

        if entry["section"]:
            item["section"] = entry["section"]

        item["alt"] = entry["alt"]
        item["caption"] = entry["caption"]
        item["taxonomy"] = copy.deepcopy(entry["taxonomy"])

        if entry["taxonomy"] is None:
            print(f"  warning: {path.name} is unclassified")

        asset.update(
            {
                "filename": path.name,
                "path": f"{directory}/{path.name}",
                "status": "generated",
                "width": item["width"],
                "height": item["height"],
                "public_url": f"{public_base_url}{path.name}",
            }
        )
        items.append(item)

    for name, (absent, total) in counts_by_track.items():
        if absent:
            kind = "diagrams" if name == "diagrams" else f"{name} levels"
            print(
                f"  warning: {absent} of {total} {kind} in "
                f"{registry['file']} not made yet, so skipped and planned"
            )

    context["outputs"].append(
        (
            f"{directory}/{REGISTRY_MANIFEST_FILENAME}",
            {"public_base_url": public_base_url, "assets": assets},
        )
    )

    return items


def write_json_output(path: Path, payload: dict) -> bool:
    """
    Write a generated JSON file, and report whether it actually changed.

    Left untouched when its content is the same, so a build that finds
    nothing new changes nothing. Written as bytes, so its line endings are
    LF on every platform.
    """
    if path.is_file():
        try:
            previous = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            previous = None

        if previous == payload:
            return False

    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
    path.write_bytes(text.encode("utf-8"))

    return True


def read_page_metadata(text: str, where: str) -> dict | None:
    """Read the meta block of a live sketch page, or None if it has none."""
    blocks = [
        match
        for match in SCRIPT_TAG_PATTERN.finditer(text)
        if META_ID_PATTERN.search(match.group("attributes"))
    ]

    if not blocks:
        return None

    if len(blocks) > 1:
        raise MetadataError(f"{where}: the page has more than one meta block")

    block = blocks[0]

    if not JSON_TYPE_PATTERN.search(block.group("attributes")):
        raise MetadataError(
            f'{where}: the meta block needs type="application/json", '
            f"or the browser runs it as a script"
        )

    try:
        fields = json.loads(block.group("body"))
    except json.JSONDecodeError as error:
        raise MetadataError(
            f"{where}: the meta block is not valid JSON ({error})"
        ) from None

    if not isinstance(fields, dict):
        raise MetadataError(f"{where}: the meta block must be a JSON object")

    unknown = sorted(set(fields) - set(PAGE_FIELDS))

    if unknown:
        raise MetadataError(
            f"{where}: unknown field(s) {', '.join(unknown)} in the meta "
            f"block. known: {', '.join(PAGE_FIELDS)}"
        )

    return fields


def is_listed(fields: dict, text: str, where: str) -> bool:
    """
    Whether the gallery lists a live page, which it does by default.

    A page whose meta block sets "listed": false is served at its own
    address and left out of the gallery. It must carry a robots noindex
    tag, and a listed page must not, so the two can't drift apart.
    """
    listed = fields.get("listed", True)

    if not isinstance(listed, bool):
        raise MetadataError(
            f"{where}: listed must be true or false, not {listed!r}"
        )

    noindex = any(
        ROBOTS_NAME_PATTERN.search(tag.group("attributes"))
        and NOINDEX_PATTERN.search(tag.group("attributes"))
        for tag in META_TAG_PATTERN.finditer(text)
    )

    if noindex == listed:
        raise MetadataError(
            f"{where}: a listed page can't have a robots noindex tag"
            if listed
            else f"{where}: a page that isn't listed needs "
            f'<meta name="robots" content="noindex">'
        )

    return listed


def check_unique_ids(categories: list[dict]) -> None:
    """
    Fail when two pieces share an id.

    Ids come from file names, and the worlds view gathers pieces from every
    directory, so an id has to be unique across the whole gallery.
    """
    seen: dict[str, str] = {}

    for category in categories:
        for group in category["groups"]:
            where = f"{category['id']}/{group['id']}"

            for item in group["items"]:
                if item["id"] in seen:
                    raise MetadataError(
                        f"two pieces share the id {item['id']!r}, in "
                        f"{seen[item['id']]} and {where}. rename one file"
                    )

                seen[item["id"]] = where


def vocabulary_payload() -> dict:
    """The classification vocabulary, in the shape the gallery reads."""
    return {
        "worlds": [
            {"id": slug, "identity": identity, "concepts": concepts}
            for slug, (identity, concepts) in WORLDS.items()
        ],
        "systems": [
            {"id": slug, "label": label} for slug, label in SYSTEMS.items()
        ],
        "interactions": [
            {"id": slug, "label": label}
            for slug, label in INTERACTIONS.items()
        ],
        "modes": [
            {"id": slug, "label": label} for slug, label in MODES.items()
        ],
    }


def sketch_pages(directory: Path, pages: str) -> list[tuple[str, Path]]:
    """
    The pages a sketch group lists, as (id, page) pairs in natural order.

    "files" lists every .html file directly in the directory, and its id is
    the file stem. "folders" lists every folder holding an index.html, and
    its id is the folder name, since every engine's page is called index.
    A folder without one, such as shared code in canvas/lib/, is skipped.
    """
    if pages == "folders":
        found = [
            (path.name, path / "index.html")
            for path in directory.iterdir()
            if path.is_dir() and (path / "index.html").is_file()
        ]
    else:
        found = [
            (path.stem, path)
            for path in directory.iterdir()
            if path.is_file() and path.suffix.casefold() in SKETCH_EXTENSIONS
        ]

    return sorted(
        found,
        key=lambda page: natural_sort_key(
            page[1].relative_to(directory).as_posix()
        ),
    )


def collect_sketch_items(
    repo_root: Path,
    group: dict,
) -> list[dict]:
    """Build one item per live sketch or engine page."""
    pages = group.get("pages", "files")

    if pages not in ("files", "folders"):
        raise MetadataError(
            f"CATEGORIES {group['id']}: pages must be 'files' or "
            f"'folders', not {pages!r}"
        )

    directory = repo_root / group["directory"]

    if not directory.is_dir():
        print(f"  skipped, directory not found: {group['directory']}")
        return []

    items: list[dict] = []

    for page_id, path in sketch_pages(directory, pages):
        repo_relative = path.relative_to(repo_root).as_posix()

        text = path.read_text(encoding="utf-8", errors="ignore")
        fields = read_page_metadata(text, repo_relative)

        if fields is None:
            print(
                f"  warning: {repo_relative} has no meta block, "
                f"so it is unclassified"
            )
            fields = {}
            taxonomy = None
        else:
            taxonomy = build_taxonomy(fields, repo_relative, live=True)

        if fields.get("id", page_id) != page_id:
            raise MetadataError(
                f"{repo_relative}: the meta block's id {fields['id']!r} "
                f"must match the page's id {page_id!r}"
            )

        title = fields.get("title")

        if title is not None and (
            not isinstance(title, str) or not title.strip()
        ):
            raise MetadataError(
                f"{repo_relative}: title must be a line of text"
            )

        # Checked like any other page, then left out
        if not is_listed(fields, text, repo_relative):
            print(f"  not listed: {repo_relative}")
            continue

        # A sketch is its own source. An engine's source is the simulation
        # beside its page, which holds the rules without the drawing.
        source = repo_relative
        simulation = path.parent / "sim.js"

        if pages == "folders" and simulation.is_file():
            source = simulation.relative_to(repo_root).as_posix()

        items.append(
            {
                "id": page_id,
                "kind": "sketch",
                "title": (
                    (title or "").strip()
                    or extract_html_title(path)
                    or humanize(page_id)
                ),
                # The page itself, never its folder: a folder link opened
                # from disk shows a file listing
                "full": relative_to_gallery(repo_relative),
                "bytes": path.stat().st_size,
                "meta": {},
                "taxonomy": taxonomy,
                "source": relative_to_gallery(source),
                "sourceLabel": source,
            }
        )

    return items


def extract_html_title(path: Path) -> str | None:
    match = re.search(
        r"<title>(.*?)</title>",
        path.read_text(encoding="utf-8", errors="ignore"),
        re.IGNORECASE | re.DOTALL,
    )

    if match is None:
        return None

    return match.group(1).strip() or None


def collect_facets(group: dict, items: list[dict]) -> list[dict]:
    """
    Build the filter chips for a group.

    Only facets that every listed key actually populates are kept.
    """
    facets = []

    for facet in group.get("facets", []):
        values = sorted(
            {
                item["meta"][facet["key"]]
                for item in items
                if item["meta"].get(facet["key"])
            },
            key=natural_sort_key,
        )

        if len(values) > 1:
            facets.append({**facet, "values": values})

    return facets


def collect_sections(
    where: str,
    group: dict,
    items: list[dict],
) -> list[dict]:
    """
    Build the sections a group shows, in the order it declares them.

    A section with no pieces isn't shown, and a piece with no section sits
    directly on the group's page, below the cards. That page has no grid to
    filter, so a group can't have both sections and facets.
    """
    declared = group.get("sections", [])
    ids = [section["id"] for section in declared]
    used = {item["section"] for item in items if "section" in item}

    if len(set(ids)) < len(ids):
        raise MetadataError(f"{where}: two sections share an id")

    unknown = sorted(used - set(ids))

    if unknown:
        raise MetadataError(
            f"{where}: unknown section(s) {', '.join(unknown)}. "
            f"known: {', '.join(ids) or 'none'}"
        )

    if declared and group.get("facets"):
        raise MetadataError(
            f"{where}: a group can't have both sections and facets"
        )

    return [section for section in declared if section["id"] in used]


def build_gallery_data(
    repo_root: Path,
    gallery_root: Path,
    max_size: int,
    force: bool,
) -> tuple[dict, list[tuple[str, dict]]]:
    """
    Build the gallery data, and the other files the build generates.

    Returns the data and a list of (repository path, payload) for each
    generated JSON file, so nothing is written until every check passes.
    """
    categories = []

    context = {
        "output_index": build_output_index(repo_root),
        "thumbnails": {},
        "max_size": max_size,
        "force": force,
        "outputs": [],
    }

    # Checked before any thumbnail is built, so a typo fails fast.
    for category in CATEGORIES:
        if category["id"] in RESERVED_ROUTES:
            raise MetadataError(
                f"CATEGORIES: {category['id']!r} is a gallery route, "
                f"so no category can use it as its id"
            )

    series = {
        (category["id"], group["id"]): series_taxonomy(category["id"], group)
        for category in CATEGORIES
        for group in category["groups"]
    }

    for category in CATEGORIES:
        print(f"{category['id']}:")

        groups = []

        for group in category["groups"]:
            if group["kind"] != "image":
                items = collect_sketch_items(
                    repo_root=repo_root,
                    group=group,
                )
            elif group.get("registry"):
                items = collect_registry_items(
                    repo_root=repo_root,
                    gallery_root=gallery_root,
                    category_id=category["id"],
                    group=group,
                    context=context,
                )
            elif group.get("manifest"):
                items = collect_manifest_items(
                    repo_root=repo_root,
                    gallery_root=gallery_root,
                    category_id=category["id"],
                    group=group,
                    context=context,
                )
            else:
                items = collect_image_items(
                    repo_root=repo_root,
                    gallery_root=gallery_root,
                    category_id=category["id"],
                    group=group,
                    context=context,
                )

            if not items:
                continue

            print(f"  {group['id']}: {len(items)} item(s)")

            if group["kind"] == "image":
                taxonomy = series[(category["id"], group["id"])]

                # A registry classifies its pieces itself, per track.
                unresolved = [item for item in items if "taxonomy" not in item]

                if taxonomy is None and unresolved:
                    print(
                        f"  warning: {group['id']} sets no world, "
                        f"so its pieces are unclassified"
                    )

                # Resolved per piece, so the gallery reads one place and a
                # series can later override single pieces.
                for item in unresolved:
                    item["taxonomy"] = copy.deepcopy(taxonomy)

            groups.append(
                {
                    "id": group["id"],
                    "title": group["title"],
                    "blurb": group["blurb"],
                    "kind": group["kind"],
                    "directory": (
                        group.get("directory")
                        or group.get("registry", {}).get("file")
                        or group["manifest"]
                    ),
                    "facets": collect_facets(group, items),
                    "sections": collect_sections(
                        f"{category['id']}/{group['id']}", group, items
                    ),
                    "items": items,
                }
            )

        if not groups:
            continue

        cover = next(
            (
                item.get("thumb")
                for group in groups
                for item in group["items"]
                if item.get("thumb")
            ),
            None,
        )

        categories.append(
            {
                "id": category["id"],
                "title": category["title"],
                "blurb": category["blurb"],
                "count": sum(len(group["items"]) for group in groups),
                "cover": cover,
                "groups": groups,
            }
        )

    check_unique_ids(categories)

    data = {
        "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "vocabulary": vocabulary_payload(),
        "categories": categories,
    }

    return data, context["outputs"]


def prune_thumbnails(gallery_root: Path, data: dict) -> int:
    """
    Delete thumbnails no longer referenced by the gallery data.

    Keeps the directory honest when artwork is renamed or removed. Only
    files under gallery/thumbs are ever considered.
    """
    thumbnail_root = gallery_root / THUMBNAIL_DIRECTORY

    if not thumbnail_root.is_dir():
        return 0

    referenced = {
        item["thumb"]
        for category in data["categories"]
        for group in category["groups"]
        for item in group["items"]
        if item.get("thumb")
    }

    removed = 0

    for path in sorted(thumbnail_root.rglob("*.jpg")):
        relative = path.relative_to(gallery_root).as_posix()

        if relative not in referenced:
            path.unlink()
            removed += 1

    # Clear out any directories the pruning emptied.
    for directory in sorted(
        thumbnail_root.rglob("*"), key=lambda p: len(p.parts), reverse=True
    ):
        if directory.is_dir() and not any(directory.iterdir()):
            directory.rmdir()

    return removed


def read_existing_data(data_path: Path) -> dict | None:
    """Read back a previously written data file, or None if unusable."""
    if not data_path.is_file():
        return None

    text = data_path.read_text(encoding="utf-8")
    match = re.search(r"window\.GALLERY_DATA\s*=\s*", text)

    if match is None:
        return None

    try:
        return json.loads(text[match.end():].rstrip().rstrip(";"))
    except json.JSONDecodeError:
        return None


def comparable_payload(data: dict) -> str:
    """Serialise the data with the build time left out."""
    return json.dumps(
        {key: value for key, value in data.items() if key != "generated"},
        indent=2,
        ensure_ascii=False,
        sort_keys=True,
    )


def write_data_file(gallery_root: Path, data: dict) -> tuple[Path, bool]:
    """
    Write the data file, and report whether it actually changed.

    Only the build time moves on a rebuild that found nothing new, which
    would otherwise leave the file permanently modified in git. Leave it
    untouched unless the gallery itself changed.
    """
    data_path = gallery_root / DATA_FILENAME
    previous = read_existing_data(data_path)

    is_unchanged = (
        previous is not None
        and comparable_payload(previous) == comparable_payload(data)
    )

    if is_unchanged:
        return data_path, False

    payload = json.dumps(data, indent=2, ensure_ascii=False)

    contents = (
        "// Generated by build_gallery.py. Do not edit by hand.\n"
        f"window.GALLERY_DATA = {payload};\n"
    )

    data_path.write_text(contents, encoding="utf-8")

    return data_path, True


def parse_arguments() -> argparse.Namespace:
    script_directory = Path(__file__).resolve().parent

    parser = argparse.ArgumentParser(
        description="Build thumbnails and data for the static gallery."
    )

    parser.add_argument(
        "--repo",
        type=Path,
        default=script_directory,
        help=(
            "Repository root. Defaults to the directory "
            "containing this script."
        ),
    )

    parser.add_argument(
        "--thumb-size",
        type=int,
        default=DEFAULT_THUMBNAIL_SIZE,
        help=(
            "Longest edge of a generated thumbnail, in pixels. "
            f"Defaults to {DEFAULT_THUMBNAIL_SIZE}."
        ),
    )

    parser.add_argument(
        "--force",
        action="store_true",
        help="Rebuild every thumbnail, even when it looks up to date.",
    )

    return parser.parse_args()


def main() -> int:
    args = parse_arguments()

    repo_root = args.repo.resolve()

    if not repo_root.is_dir():
        print(
            f"Repository directory does not exist: {repo_root}",
            file=sys.stderr,
        )
        return 2

    gallery_root = repo_root / GALLERY_DIRECTORY

    if not gallery_root.is_dir():
        print(
            f"Gallery directory does not exist: {gallery_root}",
            file=sys.stderr,
        )
        return 2

    # Nothing is pruned or written when the metadata is invalid.
    try:
        data, outputs = build_gallery_data(
            repo_root=repo_root,
            gallery_root=gallery_root,
            max_size=args.thumb_size,
            force=args.force,
        )
    except MetadataError as error:
        print(f"\nmetadata error: {error}", file=sys.stderr)
        return 1

    removed = prune_thumbnails(gallery_root, data)

    if removed:
        print(f"\nRemoved {removed} stale thumbnail(s).")

    data_path, changed = write_data_file(gallery_root, data)

    total = sum(category["count"] for category in data["categories"])
    relative_data_path = data_path.relative_to(repo_root)

    if changed:
        print(
            f"\nWrote {relative_data_path} "
            f"with {total} item(s) across "
            f"{len(data['categories'])} categories."
        )
    else:
        print(
            f"\n{relative_data_path} is already up to date, "
            f"{total} item(s) across "
            f"{len(data['categories'])} categories."
        )

    for relative_path, payload in outputs:
        made = sum(
            asset["status"] == "generated" for asset in payload["assets"]
        )
        summary = f"{made} of {len(payload['assets'])} generated"

        if write_json_output(repo_root / relative_path, payload):
            print(f"Wrote {relative_path}, {summary}.")
        else:
            print(f"{relative_path} is already up to date, {summary}.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
