# Jira Description Diff Viewer

A Chrome extension that displays side-by-side differences between previous and current descriptions in Jira issue history.

## Problem Statement

When reviewing Jira issue history, users often need to see what changed in the description field. However, Jira's native interface only shows the old and new values separately, making it difficult to quickly identify what was added, removed, or modified. This extension solves this problem by providing a visual diff view directly in the activity feed.

## Challenges & Solutions

### Challenge 1: Dynamic CSS Classes
**Problem**: Jira uses CSS-in-JS libraries (like Emotion) that generate dynamic, hashed class names (e.g., `_16jlkb7n`, `_1reo1wug`). These class names are not stable and can change between page loads or Jira updates.

**Solution**: Instead of relying on specific class names, the extension uses:
- Semantic selectors like `[data-testid*="history-item"]` which are more stable
- DOM structure analysis to find description blocks based on content length and position
- Multiple fallback strategies to locate elements

### Challenge 2: Finding Description Blocks
**Problem**: Description content is nested deep in the DOM tree, and the structure varies. We need to reliably find two blocks: the previous description and the current description.

**Solution**: 
- Primary strategy: Find all `span._1reo1wug` elements (description text containers)
- Filter by content length (>100 characters) to exclude headers and metadata
- Fallback strategy: Search within `div._syazi7uo` containers if primary method fails
- Always take the first block as "previous" and last block as "current"

### Challenge 3: No API Access Needed
**Problem**: Initially considered using Jira's REST API to fetch change history, but this would require authentication and additional permissions.

**Solution**: Extract description content directly from the DOM. Jira already renders both old and new values in the activity feed, so we can parse them directly without API calls. This approach is:
- Faster (no network requests)
- More reliable (works even if API changes)
- Simpler (no authentication needed)

### Challenge 4: Real-time DOM Updates
**Problem**: Jira uses dynamic content loading. Activity items may be added to the page after initial load, so we need to detect and process new items.

**Solution**: Use `MutationObserver` to watch for DOM changes:
- Observe the entire document body with `subtree: true`
- Re-run the button injection logic when new nodes are added
- Check for existing buttons to avoid duplicates

### Challenge 5: Diff Visualization
**Problem**: Need to display a clear, readable diff view that highlights additions, deletions, and unchanged content.

**Solution**: 
- Use the `diff` library (jsdiff) to compute line-by-line differences
- Create a side-by-side layout with color coding:
  - Green background for additions
  - Red background for deletions
  - White background for unchanged content
- Use monospace font for better alignment

## Technical Decisions

### Why Content Scripts?
Content scripts allow us to inject functionality into Jira pages without modifying the original page code. They run in an isolated environment but can access the page's DOM.

### Why Not Use Diff2Html?
Initially tried Diff2Html, but it required a different API structure. Switched to jsdiff which provides a simpler, more direct API for computing diffs and allows full control over the HTML output.

### Internationalization
The extension detects the browser's language and displays UI text accordingly. Currently supports English (default) and Vietnamese. The i18n system is simple and extensible.

## How It Works

1. **Initialization**: When the page loads, the extension starts observing DOM changes
2. **Detection**: Scans for activity items containing "updated the Description"
3. **Button Injection**: Adds a "View Changes" button next to each description update
4. **Diff Calculation**: When clicked, extracts both description blocks from the DOM
5. **Visualization**: Computes line-by-line diff and displays in a modal with side-by-side view

## Installation

1. Clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `textjira-description-diff-extension` directory

## File Structure

```
textjira-description-diff-extension/
├── manifest.json          # Extension configuration
├── content-script.js      # Main script that injects buttons
├── diff.js                # Diff calculation and modal display
├── styles.css             # Styling for buttons and diff view
├── diff.min.js            # jsdiff library
├── icon.svg               # Extension icon (SVG source)
├── icon16.png             # 16x16 icon
├── icon48.png             # 48x48 icon
└── icon128.png            # 128x128 icon
```

## Browser Compatibility

- Chrome (Manifest V3)
- Edge (Chromium-based)

## License

MIT

