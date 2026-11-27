# Build an Interactive Prototype — Samsung Galaxy Z Flip AI Notifications

## 1. Your role

Act as a Senior UX/UI Designer, Creative Technologist, and Frontend Engineer specializing in Samsung Galaxy foldable interfaces, generative UI, motion design, and interactive prototyping.

Build a **high-fidelity, working prototype of an AI notification experience on the Samsung Galaxy Z Flip's external cover display**.

This is an experimental design workshop exploring future interactions, not a production-ready Samsung application.

The result must be visually polished, fluid, interactive, and suitable for a Samsung design presentation.

## 2. Project context

We're exploring how the Samsung Galaxy Z Flip could use its cover display for faster, more contextual, and more expressive experiences.

The existing Flip experience is often centered around launching applications and navigating simplified versions of full-screen interfaces.

Our design explores a different direction:

**The cover screen should anticipate what matters and help users act immediately.**

Instead of opening an application to complete a task, users receive contextual AI notifications that present relevant information and suggest useful actions.

### Core design principles

- **Glanceable:** Information should be understandable in two seconds.
- **Contextual:** Show the right information at the right moment.
- **Actionable:** Propose the most relevant next actions.
- **Expressive:** Use ambient colors, imagery, motion, and morphing components.
- **Minimal:** Prioritize one insight and a maximum of two immediate actions.
- **Continuous:** Allow users to unfold the phone and continue the same activity.

### Core interaction model

**One insight → Two suggested actions → One simple decision.**

## 3. Device and layout

Design specifically for the Galaxy Z Flip's external cover display.

Start by inspecting the available Samsung mockups and reference screenshots.

Use the actual device proportions and camera-cutout positions from the supplied hardware reference. Verify current specifications before treating any dimensions as official.

For the initial workshop canvas, a 474 × 524 px design frame can serve as an exploratory starting point, but it is not an official Android dp viewport.

The phone has a near-square external display with rounded corners and two physical camera lenses occupying part of the lower area.

### Layout structure

The interface contains three main regions:

**A. Main AI notification card**

A large, rounded, visually expressive card occupying the center of the cover display.

It presents:

- App or source
- Main insight
- Short contextual explanation
- Optional image or visual
- Optional time-sensitive indicator

**B. AI action pills**

Two small circular components near the bottom-right of the cover screen.

They represent relevant AI actions.

Initially, they can be compact circles. When needed, they expand into labeled pills.

**C. Conversational suggestion**

A floating, pill-shaped component near the bottom-left.

It contains a small AI avatar and a natural-language suggested action.

Example: "Move to 9:15?"

Respect camera cutouts and display safe areas. Important controls must not be obscured.

## 4. Visual direction

Use the original workshop's expressive visual language.

### Main visual characteristics

- Warm yellow-orange background.
- Large, extremely rounded notification cards.
- Soft turquoise, coral, pink, and warm yellow ambient gradients.
- Subtle glowing edges and diffused light.
- Premium typography with clear hierarchy.
- Minimal, editorial composition.
- Floating circular components.
- Soft transparency and blur.
- Smooth spatial transitions.

The card should feel like a living interface, not a conventional Android notification.

Visual references include the initial orange Calendar cover-screen concept and our later photographic Gallery, Travel, and Calendar cards.

Use Samsung One UI guidance where appropriate, but distinguish this experimental concept from official Samsung components.

Do not claim custom visual elements are native Samsung One UI components.

## 5. Notification scenarios

Implement four working demonstration scenarios.

### Card 01 — Calendar: Running Late

**Source:** Calendar

**Headline:** Leave by 8:20

**Description:** Traffic on Market St. Your 9:00 meeting is tight.

**Suggested actions:**
- Find faster route
- Move meeting

**Conversational pill:** Move to 9:15?

**Visual direction:** Original soft ambient gradient card with warm coral and teal lighting.

This should be the initial card.

### Card 02 — Travel: Return Flight

**Source:** Travel

**Headline:** Time to fly home?

**Description:** Your San Francisco trip ends in 3 days. Your return flight isn't booked.

**Suggested actions:**
- Find return flights
- Plan my return

**Conversational pill:** Find me a flight home.

**Visual direction:** Immersive San Francisco photography, large typography, and a subtle gradient to ensure legibility.

### Card 03 — Gallery: Trip Highlights

**Source:** Gallery

**Headline:** Your trip, in pictures.

**Description:** Your San Francisco highlights are ready.

**Suggested actions:**
- View highlights
- Create album

**Conversational pill:** Pick my best photos and create an album.

**Visual direction:** Golden Gate Bridge at sunset with white typography and a subtle dark gradient.

The photograph should feel like a personal memory rather than a travel advertisement.

### Card 04 — Calendar: Lunch with Jules

**Source:** Calendar

**Headline:** Lunch with Jules

**Description:** Starts in 20 min · 10 min walk away.

**Suggested actions:**
- Open Maps
- Remind me later

**Conversational pill:** Show me the way.

**Visual direction:** Photo-led card featuring the destination, with a large headline and minimal supporting information.

All content, times, and actions are fictional demo data.

## 6. Main interaction — Swipeable card carousel

The user should be able to move between notification cards naturally.

### Input methods

Support:

- Horizontal finger swipe on touch devices.
- Mouse drag on desktop.
- Trackpad or scroll navigation where appropriate.
- Keyboard arrow navigation.
- Small pagination indicators.

### Animation behavior

When swiping to the next card:

1. The current card follows the gesture.
2. It gently scales down and moves away.
3. The next card moves into focus.
4. The background transitions to match the new card's colors.
5. The notification text and action pills appear progressively.

Use smooth spring-like transitions with subtle scale, opacity, and blur.

Avoid abrupt cuts.

The motion should feel premium, tactile, and responsive, with an approximate 350–500 ms settling transition.

Support reduced-motion accessibility preferences.

## 7. AI action pills

Build three states for the bottom action components.

### State A — Idle

Two small floating circles.

They should feel ambient and unobtrusive.

### State B — Suggested

When a notification becomes active, the circles reveal the relevant suggestions.

They may expand into labeled pills.

Use a gentle scale and opacity transition.

### State C — Action selected

When a user taps an action, the component morphs into a contextual confirmation state.

Example:

"Move meeting to 9:15?"

Actions:
- Cancel
- Confirm

After confirmation, display brief success feedback.

Do not pretend that real calendar events, reservations, or bookings were modified. These interactions are simulated.

## 8. Conversational pill

The bottom-left component should feel like a small AI companion.

Structure:

- Circular avatar
- Natural-language suggested prompt
- Rounded pill background
- Expand/collapse behavior

When tapped, it should expand into a compact conversational interaction related to the current card.

The conversational pill must update when the user switches cards.

No real AI backend is required for the initial prototype.

## 9. Interactive states

Build the following:

**01 — Cover idle:** Main notification visible, actions compact.

**02 — Card switch:** Animated transition between notifications.

**03 — Actions suggested:** Contextual pills appear smoothly.

**04 — Action expanded:** One pill morphs into a larger interaction.

**05 — Confirmation:** The user reviews and confirms an action.

**06 — Completed:** Subtle success feedback, then return to the card.

**07 — Return:** User dismisses the interaction or returns to the notification.

All primary interactions must be functional, not decorative.

## 10. Animation quality

Pay particular attention to:

- Motion continuity between cards.
- Soft fade-in and fade-out.
- Blurred appearance of text.
- Staggered arrival of UI elements.
- Morphing between circles and pills.
- Ambient background changes.
- Smooth gesture tracking.
- Spring-based settling.
- Minimal visual distraction.

Avoid exaggerated bounces, excessive glow, or flashy effects.

The experience should feel calm, intelligent, and expressive.

## 11. Technical implementation

Use the existing project architecture if a repository is provided.

If the project is empty, create a lightweight prototype using:

- React
- TypeScript
- Vite
- CSS
- Motion for React or another suitable animation library

Use reusable components such as:

- `CoverScreen`
- `NotificationCarousel`
- `NotificationCard`
- `AmbientBackground`
- `AIActionPill`
- `ConversationalPill`
- `ActionConfirmation`
- `PaginationIndicator`

Keep notification content separate from component presentation.

Avoid hardcoding the entire experience into one oversized component.

Do not use a screenshot of the complete interface as the prototype. Rebuild the interactive elements so the content, positioning, states, and animations can be edited.

Use the supplied photography as individual assets where available.

## 12. Preview and presentation

The prototype should work in a desktop browser while accurately representing the cover-display experience.

Provide two preview options:

**Device View:** The interface inside a realistic Galaxy Z Flip cover-screen mockup.

**Interface View:** The cover-screen UI without the hardware, useful for inspecting components and animations.

Make the prototype responsive while preserving the original cover-display proportions.

A presentation viewer should be able to interact with every card, switch between scenarios, and test the suggested actions.

## 13. Quality and validation

Before finishing, verify:

- Card proportions match the reference.
- Text is readable without overwhelming the screen.
- Camera lenses don't obstruct important controls.
- Gestures work with touch and mouse.
- Cards transition smoothly in both directions.
- Backgrounds change coherently.
- All actions respond to user input.
- Confirmation and dismissal work.
- No unexpected layout shifts occur.
- Motion remains smooth on a normal laptop.
- Components are reusable and easy to modify.

## 14. Expected deliverable

Build the actual working prototype in the current repository.

Start by inspecting any available screenshots, UI assets, and existing project files.

Then implement the complete interactive experience.

Run the project, check it for visible problems, and fix those problems before finishing.

Provide:

1. The working application.
2. A local preview URL or clear run command.
3. A short description of the implemented interactions.
4. A list of any missing reference assets or remaining limitations.

Do not stop at an implementation plan.

**The final design should demonstrate how the Galaxy Z Flip's cover display can become a proactive, contextual, and expressive AI interface—not just a smaller application launcher.**