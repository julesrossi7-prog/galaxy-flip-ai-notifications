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

## Vertical card animation study

The default route now shows the focused motion study requested on November 29. The original four-scenario notification demo remains at `/notifications`.

- Uses the [supplied Figma frame](https://www.figma.com/design/E58LdU8bBcXNp27aRz0c8S/Paris-NOD---SF-NGEPT?node-id=6147-1119) and its local image/SVG assets.
- Fixed 474 × 524 cover-display composition, 401 × 343 front card, and the reference's lower-right camera positions. Scales proportionally on smaller screens.
- Reinterprets the recording's overlapping perspective cards vertically: drag up/down, scroll over the display, or use ↑/↓. Horizontal gestures do not change cards.
- A **Mockup** switch shows or hides the cover display and cameras, keeping the same card on a white neutral background.
- Previous/next, autoplay/pause and half-speed controls. The active card stays upright, with adjacent cards tilting around the horizontal axis.
- Reduced-motion preferences replace the perspective turn with a short dissolve and disable autoplay, including when the preference changes during the session.

See [motion notes](docs/VERTICAL-MOTION.md) for the geometry, source evidence and tuning points. Samsung's proprietary typefaces were not supplied; the reference text currently uses Arial. The study demonstrates only the card animation; the city CTA is part of the supplied composition.

## Original notification demo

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

The supplied attachment contained the written brief only. At initial implementation, original workshop screenshots, Samsung hardware mockups and personal photographs were **not supplied**. The later vertical motion study uses the newly supplied Figma reference instead. The device is an editable CSS approximation; camera placement has not been measured against the missing hardware reference.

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
