# Vertical card motion study

## Sources and scope

User request: reproduce the supplied recording's card movement vertically, at the closed Flip aspect ratio, using the linked Figma reference. Only the animation and reference composition are in scope.

- Figma: `E58LdU8bBcXNp27aRz0c8S`, node `6147:1119`, “Flip card”. Inspected through design context and screenshot.
- Device mockup: `kavIDrP83iYh8m7FOxObZC`, node `545:697`, “FlexWindow” (564 × 640). The original 1920 × 1280 PNG supplies the bezel, wallpaper, flash and camera lenses. Its crop is copied from the design context.
- Recording: “Enregistrement de l’écran 2026-11-29 à 15.32.43.mov”, 4.18 seconds, 762 × 852. Local frame analysis at 3 fps revealed overlapping perspective panels, with the central card facing forward and adjacent cards tilted behind it. The recording does not establish the exact input trigger or easing function.
- New recording: “Enregistrement de l’écran 2026-11-29 à 16.40.03.mov”, 8.45 seconds, 754 × 764. Scouted at 4 fps, then inspected the first transition at 25 fps from 3.60–4.24 s. This is the controlling reference for the current motion.
- No Figma files were modified. Original photography was downloaded through the asset URLs supplied by Figma. The recording is not committed.

## Implementation

`src/motion-study/VerticalCardStack.tsx` controls one continuous position for every card. The sign of the position drives vertical translation and `rotateX`, while depth, scale, dimming and stacking order keep adjacent cards behind the active card. This carries the reference's depth and overlap into a vertical movement; it does not rotate the content itself sideways.

The active card is 401 × 343 at (39, 38) in the logical 474 × 524 display. Mockup mode positions that display at (31, 58) in the 564 × 640 Figma device, scaled to a 496 px screen width. The original image is rendered at 340.43% width, 200% height, left −120.21%, top −50%, matching Figma. The complete device scales uniformly, with the logical card size retained at the default desktop size. Inside the mockup, the stack is scaled to 110% and centered at y=253.5, using almost the full screen width. Rear-card spacing is 36 logical pixels, and additional layers retain 94% and 88% of the front-card size so the Stack control does not make the whole composition too small. Cards can now extend into the camera area, as requested; matching mask cutouts in the card viewport and ambient backdrop reveal the original Figma camera rings and flash above the animation. All card bounds remain inside the screen at three layers and zero tilt. The unframed view retains the original size, 16% layer-size steps and 108px spacing. The blurred photo backdrop still fades with the selected card. Turning Mockup off removes the device and wallpaper and exposes the entire stack on white. All outer animation containers have visible overflow; individual cards retain their rounded clipping. Exposed cards beyond the former display boundary remain draggable. The fixed page itself remains non-scrolling, and toggling preserves the current card. The original Figma rear-card composition is normalized from 333 × 284.835 to the active-card size when brought forward.

### Motion structure observed in the new recording

- **Resting stack:** one full-size, face-on card; the cards above and below remain broad, approximately 90% of the front card's width. The exposed bands are around 20–25% of the active card's height. They are not near-edge-on panels.
- **Short slide:** the outgoing card shifts toward a rear position by roughly a quarter of a card height. The incoming card moves from the opposite rear position toward the center. Both remain substantially overlapped throughout.
- **Tilt direction:** the upper rear card's outer/top edge is wider, and the lower rear card's outer/bottom edge is wider. The inner edges tip away. The prior cylindrical model tilted the cards in the wrong direction and separated them.
- **Occlusion handoff:** around 4.00–4.04 s, the incoming card becomes frontmost. Images remain opaque; the source does not show a sustained cross-dissolve or a full card turning edge-on. Minor doubled edges in a few captured frames do not establish an intentional opacity animation.
- **Pacing:** a restrained lead-in, faster transfer of the front card, then settling. One observed transition occupies roughly 0.6 s. The exact source easing and implementation cannot be recovered from this recording.

### Applied parameters

The stack uses 108 px vertical spacing, 120 px depth recession, ±18° rear tilt, a small 4% scale reduction and 1500 px perspective. Combined perspective and scale make the rear cards about 90% as wide as the front. Cards share one continuous position; the nearest card becomes frontmost without dissolving the artwork. These values reconstruct the measured silhouettes and overlap, not an assumed physical cylinder.

Default settling is 600 ms with cubic Bézier `(0.65, 0, 0.65, 1)`, placing the frontmost-order change later in the transition. Half speed doubles that duration. Autoplay brings the upper card down into focus, matching the recording; manual navigation works in either direction. Dragging continuously scrubs the same path in either direction, with no one-card limit. A held gesture can cross any number of cards and reverse immediately. Release momentum uses the last 100 ms of movement, then aligns to the nearest projected card with a 280 ms decay constant; a held or cancelled release aligns at the current position. Grabbing during a glide catches it immediately. Trackpad input follows every vertical delta, including native momentum, and aligns only after 140 ms without further input. Button and keyboard turns keep the reference timing above.

### Live motion controls

The floating controller has three filled sliders inspired by the supplied dark translucent control reference. Each whole row is a native, keyboard-accessible range input, with a slim vertical marker, fill, and numeric value. Reset restores the reference defaults without changing the current card. The page is a fixed, non-scrolling canvas with no heading, branding, reference links, caption, or footer. Playback, speed, reset, and the mockup switch live in the same floating controller. On smaller screens the canvas reserves space for the controller and uniformly scales the complete prototype to fit; card geometry and gesture behavior are unchanged.

The grip moves the controller with mouse or touch. Arrow keys move the focused grip by 10 px (Shift: 40 px), and Home restores its default placement. The minus button collapses the panel to a small grip-and-settings tab. Reopening preserves the controls and current card. Dragging, reopening and viewport resize constrain the panel to the viewport. Collapsing also releases the reserved mobile space for the prototype.

The live embedded preview was observed with a valid frame width but a zero-scale prototype. Sizing now measures the rendered frame on mount and resize and refuses zero-width readings; a regression check supplies zero ResizeObserver content rectangles and verifies that the prototype still renders at the frame's size.

- **Stack (1–3 layers):** shows that many rear layers on each side and scales the card artwork from 100% to 94% to 88% in the mockup, or 100% to 84% to 68% in the unframed view. The cover canvas keeps its 474 × 524 aspect ratio.
- **Depth (0–45°):** changes the rear cards' tilt and proportional depth recession; default 18°.
- **Momentum (0–100%):** changes release projection and decay, from immediate alignment to an extended glide; default 40%. It does not add artificial momentum to trackpad scrolling, which already provides its own.

`ReferenceCard.tsx` contains editable text and image layers. Both compositions inherit one 51 px clipping radius; the city card no longer has a separate 86 px radius or white edge glow. `motion-study.css` owns reference geometry. The original four-notification experience is accessible at `/notifications`.

## Assets

| Local file                     | Figma layer                                            |
| ------------------------------ | ------------------------------------------------------ |
| `lunch-destination.png`        | `6147:1133`, also the blurred backdrop `6147:1130`     |
| `ambient-lighting.png`         | `6147:1132`, blurred lighting beneath lunch photograph |
| `san-francisco-background.png` | `6147:1123`                                            |
| `san-francisco-foreground.png` | `6147:1125`                                            |
| `explore.svg`                  | `6147:1127`                                            |
| `flex-window-source.png`       | `545:698` inside `545:697`, original device image      |

These are local project assets, not expiring runtime Figma links. No complete-interface screenshot is used as the UI. Samsung SS Body and One UI Sans GUI font files were not provided, so Arial is the current fallback. Card turns are intentionally different from the static rear-card arrangement in Figma.

## Validation

`tests/vertical-motion.spec.ts` checks reference dimensions and asset loading, vertical keyboard and wheel navigation, ignored horizontal wheel input, continuous mouse drag with a fixed horizontal center, short/cancelled drag recovery, emulated touch, autoplay/pause, live reduced-motion changes, and 390/320 px layouts with camera-mask alignment. The reference-structure test also checks broad rear panels, exposed bands, and sustained overlap at 25%, 45%, 50%, 55% and 75% of a turn. Desktop, transition and mobile screenshots were visually inspected. Continuous-input checks cover a three-card held drag, reversal without release, momentum in both directions, catching a glide, and sustained trackpad scrolling. The device-image crop and screen placement are checked against the Figma geometry. Safe-area checks cover all three layer counts at minimum and maximum depth, throughout forward and reverse turns. Neutral-mode hit testing verifies that an exposed card beyond the former screen boundary is painted and draggable. Physical Flip device testing is still outstanding.
