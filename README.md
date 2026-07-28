# Hu Tao Carousel Lab

Fifteen premium carousel prototypes — plus twenty bonus variations — all built around the
same five **original** Hu Tao-inspired illustrations. No frameworks, no build tooling required
to view: every page is plain HTML, CSS and vanilla JS.

> The artwork is original AI-generated illustration inspired by the character archetype.
> It is **not** official artwork.

## Quick start

```bash
python3 -m http.server 8080
# open http://localhost:8080/index.html
```

Open `index.html` for the hub, or jump straight into `concepts/`.

## The five illustrations

| File | Mood |
|---|---|
| `images/hutao-smile.jpg` | Smile — warm welcome |
| `images/hutao-happy.jpg` | Happy — pure delight |
| `images/hutao-thinking.jpg` | Thinking — curious mind |
| `images/hutao-playful.jpg` | Playful — mischief mode |
| `images/hutao-elegant.jpg` | Elegant — still grace |

All five share one palette (ember / crimson / plum over ink), one lighting direction,
one proportion set and one cel-shaded finish, so any concept can cross-fade between them.

## The 15 concepts

| # | Page | What makes it different |
|---|---|---|
| 01 | `concepts/01-coverflow.html` | Apple Cover Flow — 3D raked side cards, mirrored floor, depth blur |
| 02 | `concepts/02-netflix.html` | Netflix rails — snap scroll, hover expansion, neighbour push, auto-drift |
| 03 | `concepts/03-stack.html` | Stacked deck — spring shuffle, click to promote, swipe to discard |
| 04 | `concepts/04-orbit.html` | Infinite orbit — elliptical path, inertia fling, depth scaling |
| 05 | `concepts/05-story.html` | Vertical story — scroll-snap feed, story timer, layer parallax |
| 06 | `concepts/06-glass.html` | Floating glass — glassmorphism, bloom backdrop, specular sweep, tilt |
| 07 | `concepts/07-cube.html` | 3D cube — two-axis tumble with 90° snap |
| 08 | `concepts/08-helix.html` | Helix spiral — endless camera climb with depth fog |
| 09 | `concepts/09-cylinder.html` | Cylinder drum — cylindrical mapping, momentum + detent snap |
| 10 | `concepts/10-fan.html` | Fan deck — poker spread, hover fan-out, click to centre |
| 11 | `concepts/11-masonry.html` | Masonry gallery — FLIP-animated rearrange, filter chips, density toggle |
| 12 | `concepts/12-polaroid.html` | Polaroid wall — throw physics, wall bounce, dynamic shadows |
| 13 | `concepts/13-book.html` | Book flip — page rotation with backface, gutter shadow, drag-to-turn |
| 14 | `concepts/14-explosion.html` | Card explosion — vector burst, shockwave ripple, hero promotion |
| 15 | `concepts/15-cinematic.html` | Hero cinematic — Ken Burns, motion blur cut, ember canvas, letterbox |
| 16 | `concepts/bonus.html` | 20 bonus variations (below) |

### Bonus set (`concepts/bonus.html`)

Marquee · Wave · Arc · Honeycomb · Hexagon · Diamond · Sphere · Orbit · Wheel · Timeline ·
Accordion · Layered depth · Isometric · Parallax · Bento · Magazine · Comic panel ·
Floating island · Ribbon · Coverflow with reflections.

## Interaction & animation coverage

- **Motion:** spring physics, elastic bounce, smooth easing, fade, scale, rotate, 3D transform,
  motion blur, mouse parallax, magnetic hover, glow pulse, ripple click, floating movement,
  scroll-driven animation, inertia dragging.
- **Input:** pointer drag, touch swipe, wheel/trackpad, keyboard arrows, autoplay
  (pauses on hover and on hidden tab), infinite looping.
- **Navigation:** progress dots, thumbnail strips, segmented timers, hover previews,
  click-to-expand, shared fullscreen lightbox, lazy loading, responsive layouts,
  `prefers-reduced-motion` fallback.

## Project layout

```
index.html            hub / landing page
assets/theme.css      shared design system
assets/data.js        image + concept manifests
assets/lab.js         shared chrome, lightbox and interaction toolkit
concepts/*.html       generated concept pages
build/parts/*.part    concept sources (meta / css / html / js sections)
build/make.py         assembles parts into concepts/
images/*.jpg          the five illustrations
```

Edit a concept in `build/parts/`, then regenerate:

```bash
python3 build/make.py
```
