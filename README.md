# Automa Tales 📚✨

An interactive storytelling app for children featuring branching narratives, beautiful illustrations, and a minimalistic UI. Built with vanilla JavaScript, designed for seamless AI integration.

## Features

- **Interactive Branching Stories** - Make choices that shape the story
- **Beautiful Visuals** - Colorful illustrations for every story page
- **Smooth Animations** - Fade transitions and delightful effects
- **Auto-Save** - Your progress is automatically saved
- **Keyboard Navigation** - Navigate with keyboard shortcuts
- **Responsive Design** - Works on tablets and desktops
- **AI-Ready Architecture** - Built to integrate with AI text and image generation

## Demo Story

The Magic Garden Adventure - Explore an enchanted garden, meet friendly creatures, and discover magical treasures! Multiple endings based on your choices.

## Quick Start

### Option 1: Open Directly in Browser

1. Clone this repository
2. Open [index.html](index.html) in your web browser
3. Start reading!

No build tools or server required - just open and enjoy!

### Option 2: With Live Server (Recommended for Development)

```bash
# Using Python
python -m http.server 8000

# Using Node.js http-server
npx http-server

# Using VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

Then visit `http://localhost:8000` in your browser.

## Usage

### Reading a Story

1. **Read** the current page (1-2 sentences + illustration)
2. **Choose** an option by clicking a button (1-3 choices)
3. **Continue** through the branching narrative
4. **Reach** one of multiple endings!

### Controls

**Mouse/Touch:**
- Click choice buttons to continue
- Click "Back" button to go to previous page
- Click "Restart" button to start over

**Keyboard Shortcuts:**
- `1`, `2`, `3` - Select choice 1, 2, or 3
- `Alt + ←` - Go back one page
- `Alt + R` - Restart story

### Auto-Save

Your progress is automatically saved to localStorage. Close and reopen the app to continue where you left off!

## Project Structure

```
automa-tales/
├── index.html              # Main entry point
├── package.json            # Dev dependencies
├── css/
│   ├── main.css           # Core layout and styles
│   └── story.css          # Story-specific styles
├── js/
│   ├── app.js             # Application initialization
│   ├── story-engine.js    # Story logic and navigation
│   ├── story-renderer.js  # UI rendering
│   ├── ai-connector.js    # AI integration (future)
│   └── pre-renderer.js    # Pre-rendering (future)
├── assets/
│   ├── images/            # Story illustrations
│   └── stories/
│       └── demo-story.json  # Demo story data
└── tests/                 # Unit and E2E tests (future)
```

## Creating Your Own Stories

Stories are defined in JSON format. See [assets/stories/demo-story.json](assets/stories/demo-story.json) for an example.

### Story Format

```json
{
  "metadata": {
    "title": "Your Story Title",
    "author": "Your Name"
  },
  "startNode": "intro",
  "nodes": {
    "intro": {
      "id": "intro",
      "text": "Your story begins here...",
      "image": "your-image.svg",
      "choices": [
        {
          "text": "First choice",
          "nextNode": "next-page"
        }
      ]
    },
    "next-page": {
      "id": "next-page",
      "text": "The story continues...",
      "image": "another-image.svg",
      "choices": []
    }
  }
}
```

### Story Node Properties

- `id` - Unique identifier for this page
- `text` - Story text (1-2 sentences recommended)
- `image` - Image filename or URL
- `choices` - Array of choice objects (0-3 choices)
  - Empty array = story ending
- `isEnding` - Optional boolean to mark endings

## Development

### Installing Dependencies

```bash
npm install
```

### Running Tests

```bash
# Unit tests
npm test

# Unit tests in watch mode
npm run test:watch

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

## Future Features (AI Integration)

This app is designed for future AI integration:

### Phase 1: Current (Static Stories)
- ✅ Core story engine
- ✅ UI rendering
- ✅ Branching narratives
- ✅ Demo story

### Phase 2: AI Integration (Coming Soon)
- 🔄 AI text generation
- 🔄 AI image generation
- 🔄 Pre-rendering for seamless UX
- 🔄 Hybrid static + AI stories

### Phase 3: Advanced Features (Future)
- 📋 Story library
- 📋 User profiles
- 📋 Progress tracking
- 📋 Audio narration
- 📋 Share stories

### Pre-Rendering Strategy

When AI is enabled, the app will pre-render all possible next pages while the child reads the current page:

```
User reads → App generates 3 possible next pages in background
          → User clicks choice → Instant page load (already generated!)
```

This ensures zero perceived loading time, creating a seamless reading experience even with AI generation delays.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader support
- High contrast mode support
- Reduced motion support

## Technologies

- **JavaScript ES6+** - Modern vanilla JavaScript with modules
- **CSS Grid & Flexbox** - Responsive layout
- **CSS Custom Properties** - Theming system
- **localStorage API** - State persistence
- **Vitest** - Unit testing (future)
- **Playwright** - E2E testing (future)

## Contributing

Contributions welcome! Areas for improvement:

- Additional demo stories
- More illustration styles
- UI themes (dark mode, etc.)
- Accessibility enhancements
- Performance optimizations
- AI integration implementation

## License

MIT License - Feel free to use this for your own projects!

## Credits

Created with ❤️ for children who love magical stories.

Built by Claude Code as a demonstration of clean, maintainable vanilla JavaScript architecture with future AI integration in mind.
