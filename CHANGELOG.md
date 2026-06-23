# Changelog

All notable changes to Classroom Seat Planner will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-03-08

### Initial Release

#### Added
- **Student Management System**
  - Add students with unique names
  - Remove students with confirmation dialog
  - Visual indicators for seated vs unseated students
  - Real-time student count statistics

- **Dynamic Classroom Layout**
  - Configurable grid system (1-10 rows × 1-10 columns)
  - Support for up to 100 seats
  - Automatic seat numbering
  - Responsive classroom grid layout
  - "Front of Classroom" orientation indicator

- **Drag and Drop Functionality**
  - Drag students from list to seats
  - Drag between seats to swap or move
  - Visual feedback during drag operations
  - Highlighted drop zones
  - Smooth animations and transitions

- **Seat Management**
  - Individual seat clearing
  - Clear all seats with confirmation
  - Seat numbering for easy reference
  - Visual distinction between empty and occupied seats

- **Seat Locking System**
  - Lock individual seats to prevent changes
  - Visual lock indicators (icon and border)
  - Locked seats respected in random assignment
  - Toggle lock/unlock functionality
  - Different styling for locked seats

- **Smart Random Assignment System**
  - Multiple randomization modes:
    - **Random All** - Assigns all unseated students to random seats
    - **Random One** - Assigns one random student to one random seat
    - **Click-to-Assign** - Click any empty seat to assign a random student
  - True randomization using Fisher-Yates shuffle algorithm
  - Shuffles both students AND seats for fair distribution
  - Respects locked seats
  - Alerts when insufficient seats available

- **Class Name Feature**
  - Add custom class names (e.g., "Math 101", "Room 5A")
  - Displays current class name prominently in sidebar
  - Persists across sessions with localStorage
  - Helps organize multiple classroom layouts

- **Color Customization System**
  - 6 built-in color schemes: Default, Ocean, Forest, Sunset, Night, Candy
  - One-click color scheme switching
  - Dynamically updates all seat colors
  - Color scheme persists across sessions
  - CSS variable-based system for smooth transitions

- **Export Functionality**
  - Print to PDF capability
  - Professional print layout
  - Automatic date stamping
  - Print-optimized CSS
  - Support for various paper sizes
  - Landscape and portrait orientation

- **Data Persistence**
  - Automatic localStorage saving
  - Manual save option
  - Saves students, seats, layout configuration, class name, and color scheme
  - Preserves locked seat states
  - Data restoration on page load

- **Demo Data**
  - Pre-loaded sample classroom
  - 20 realistic student names
  - Partially filled classroom example
  - Locked seat examples
  - Quick feature demonstration

- **User Interface**
  - Modern purple gradient theme
  - Fully responsive design (desktop, tablet, mobile)
  - Touch-friendly interface with 44px+ touch targets (iOS standard)
  - Optimized layouts for 1024px, 768px, 480px, and 360px breakpoints
  - Landscape mode optimization
  - Clean, intuitive layout
  - Clear visual hierarchy
  - Smooth hover effects and transitions
  - Professional color scheme
  - Accessible contrast ratios

- **Documentation**
  - Comprehensive README.md
  - Detailed user guide (docs/index.html)
  - CHANGELOG.md with version history
  - LICENSE with clear terms
  - Code comments throughout

#### Technical Features
- Pure vanilla JavaScript (no dependencies)
- HTML5 drag and drop API
- CSS Grid for responsive layout
- LocalStorage API for data persistence
- Print media queries for PDF export
- XSS protection with HTML escaping
- Mobile-friendly touch support
- iOS/Android web app meta tags
- Font-size 16px on inputs to prevent iOS zoom
- Smooth scrolling and touch action optimizations
- Cross-browser compatibility
- Semantic HTML5 structure
- Modern ES6+ JavaScript

#### Browser Support
- Google Chrome 90+
- Mozilla Firefox 88+
- Safari 14+
- Microsoft Edge 90+
- Opera 76+

#### Security
- XSS prevention with input sanitization
- No external API dependencies
- No data transmission
- Local-only data storage
- No tracking or analytics
- Secure by default

## [Unreleased]

### Planned Features (Future Versions)
- Multiple classroom management
- Student photos support
- Group/table seating layouts
- Seating history tracking
- Classroom templates
- Import/export student lists (CSV)
- Color-coding for student groups
- Notes field for individual students
- Accessibility improvements
- Keyboard shortcuts
- Undo/redo functionality
- Dark mode theme
- Additional export formats (PNG, Excel)
- Behavioral grouping tools

---

## Version History Summary

| Version | Date | Status | Description |
|---------|------|--------|-------------|
| 1.0.0 | 2026-03-08 | Released | Initial public release with comprehensive features |

---

## Support

For bug reports, feature requests, or support:
- Open an issue on GitHub
- Documentation: see docs/index.html

---

## License

This project is licensed under the MIT License.
See LICENSE for details.

---

**Note to Users**: This changelog will be updated with each new version release. Check back regularly for updates and new features.
