# Classroom Seat Planner

A lightweight, dependency-free web app for teachers to build and manage classroom
seating charts — drag & drop students, auto-assign seats, lock places, theme it,
and export to PDF. Runs entirely in the browser: no server, no build step, no
internet required.

**🔗 Live demo: [seatplanner.vercel.app](https://seatplanner.vercel.app)**

<!-- Tip: drop a screenshot or GIF here for instant impact:
![Classroom Seat Planner](screenshots/demo.png) -->

## Features

- 👥 **Student management** — add, remove, and track students with duplicate-name protection
- 🪑 **Flexible layouts** — any grid from 1×1 up to 10×10 (100 seats)
- 🖱️ **Drag & drop** — assign students to seats or swap two seats; touch-friendly
- 🎲 **Smart random assignment** — three modes (Random All, Random One, Click-to-Assign) backed by a Fisher–Yates shuffle
- 🔒 **Seat locking** — pin students in place; locks are respected by random assignment
- 🎨 **6 color themes** — Default, Ocean, Forest, Sunset, Night, Candy
- 📝 **Class labeling** — name the room (e.g. "Math 101")
- 📄 **PDF export** — print-optimized seating chart with date stamp
- 💾 **Auto-save** — state persists in `localStorage` and restores on reload
- 📱 **Responsive** — desktop, tablet, and mobile
- ♿ **Accessible** — semantic HTML, ARIA roles, keyboard-friendly
- 🌐 **Offline-first** — zero dependencies, no backend

## Tech stack

- Vanilla JavaScript (ES6+) — no frameworks, no libraries
- Semantic HTML5 + CSS3 (CSS Grid, custom properties for theming)
- HTML5 Drag and Drop API
- `localStorage` for persistence
- `window.print()` for PDF export

## Getting started

No build step required. Clone and open `index.html`:

```bash
git clone https://github.com/<your-username>/classroom-seat-planner.git
cd classroom-seat-planner
# open index.html in any modern browser
```

Or serve it with any static file server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Click **Load Demo** inside the app to populate sample data and try every feature.

## Project structure

```
classroom-seat-planner/
├── index.html        # Main application
├── css/
│   └── styles.css    # Styles — CSS Grid layout, themes via custom properties
├── js/
│   └── app.js        # App logic (single ClassroomSeatPlanner class)
├── docs/
│   └── index.html    # Full user documentation & FAQ
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Browser support

Chrome 90+ · Firefox 88+ · Safari 14+ · Edge 90+ · Opera 76+

## License

Released under the [MIT License](LICENSE) — free to use, modify, and distribute.
