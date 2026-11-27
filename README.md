# Flip AI — little moments, more possibility

An interactive Galaxy Z Flip cover-display concept. Four fictional notifications explore one insight, two suggested actions, and a simple next step.

**Experimental workshop prototype, not an official Samsung application.** All calendar changes, routes, reminders, albums and flight selections are simulated in memory. No personal data, bookings, calendar or AI services are connected.

## Run

Requires Node.js 22.12+ (tested with Node 24).

```sh
npm ci
npm run dev
```

Open the local address printed by Vite (normally http://127.0.0.1:5173).

```sh
npm run build   # TypeScript check and production bundle
npm run preview # Serve the production build locally
```

## Explore

- Calendar: running late; Travel: return flight; Gallery: trip highlights; Calendar: lunch with Jules.
- Swipe, mouse-drag, use horizontal trackpad scrolling, press the arrow keys, click pagination, or choose a scenario.
- Action circles expand into suggestions after 1.5 seconds. Tap either suggestion to review and confirm a simulated action.
- Tap the conversational suggestion for a contextual, scripted exchange. Cancel, close, Escape, or confirm to return; completion feedback also closes after five seconds.
- Switch between Device View and Interface View. The layout scales to mobile screens.
- Keyboard focus is contained in the confirmation dialog. Reduced-motion preferences disable substantial carousel motion and CSS transitions.

## Project structure

- `src/scenarios.ts`: editable notification text, sample images, suggested actions and scripted outcomes.
- `src/components/NotificationCarousel.tsx`: cards, gesture navigation, ambient background and pagination.
- `src/components/Actions.tsx`: action circles/pills, conversation entry and confirmation dialogs.
- `src/components/CoverScreen.tsx`: the cover display, hardware illustration and interaction state.
- `src/App.tsx`: presentation shell, scenarios and view controls.
- `docs/PROJECT-BRIEF.md`: supplied project brief.

## References and limitations

The supplied attachment contained the written brief only. Original workshop screenshots, Samsung hardware mockups and personal photographs were **not supplied**. The device is an editable CSS approximation; camera placement has not been measured against the missing hardware reference.

The 474 × 524 CSS canvas follows the brief's exploratory design frame. Samsung's [Galaxy Z Flip7 launch specifications](https://news.samsung.com/global/samsung-galaxy-z-flip7-a-pocket-sized-ai-powerhouse-with-a-new-edge-to-edge-flexwindow) list a 4.1-inch, 948 × 1048 cover display. The workshop canvas is not an official Android dp viewport. Custom controls are experimental components, not native One UI components.

Sample photographs load from Unsplash and fonts from Google Fonts; network access is needed for those assets, with CSS/font fallbacks available. Replace them with the workshop's approved assets before presentation. Photo references: San Francisco (image ID `photo-1501594907352-04cda38ebc29`), image ID `photo-1474302770737-173ee21bab63` for the bridge, and image ID `photo-1554118811-1e0d58224f24` for the café. The café and travel details are illustrative, not verified locations or itineraries.

There is no real AI, device unfolding, native Android integration, flight search, map rendering, photo-library access or generated album. The prototype demonstrates review and confirmation flows using fictional results. Actual hardware performance and physical touch testing remain to be validated.

## Marked MCP

The requested connection is configured locally in Codex, not bundled into the browser app:

```sh
codex mcp add marked --url https://marked.dev/api/mcp
```

Complete the OAuth browser authorization when prompted. Do not commit access tokens or personal Codex configuration.

## Browser verification

```sh
npm test
```

The Playwright suite uses locally installed Google Chrome and starts Vite automatically. It exercises all eight action flows, conversations and dismissal, keyboard, mouse drag, horizontal wheel navigation, emulated touch, view switching, reduced motion, responsive widths and camera clearance. It also checks that the remote sample photos load. Real device testing is still needed.
