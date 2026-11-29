# Vertical card motion study

## Sources and scope

User request: reproduce the supplied recording's card movement vertically, at the closed Flip aspect ratio, using the linked Figma reference. Only the animation and reference composition are in scope.

- Figma: `E58LdU8bBcXNp27aRz0c8S`, node `6147:1119`, “Flip card”. Inspected through design context and screenshot.
- Recording: “Enregistrement de l’écran 2026-11-29 à 15.32.43.mov”, 4.18 seconds, 762 × 852. Local frame analysis at 3 fps revealed overlapping perspective panels, with the central card facing forward and adjacent cards tilted behind it. The recording does not establish the exact input trigger or easing function.
- No Figma files were modified. Original photography was downloaded through the asset URLs supplied by Figma. The recording is not committed.

## Implementation

`src/motion-study/VerticalCardStack.tsx` controls one continuous position for every card. The sign of the position drives vertical translation and `rotateX`, while depth, scale, dimming and stacking order keep adjacent cards behind the active card. This carries the reference's depth and overlap into a vertical movement; it does not rotate the content itself sideways.

The active frame is 401 × 343 at (39, 38) in a 474 × 524 display. The entire display scales uniformly; camera assets retain their intrinsic 87 × 87 and 32 × 32 sizes. Card movement is clipped above the camera region in Mockup view. Turning the Mockup switch off removes the hardware and ambient background, centers the same cards in the same 474 × 524 canvas, and uses a neutral white background without resetting the current card. The original Figma rear-card composition is normalized from 333 × 284.835 to the active-card size when brought forward.

Default settling is 760 ms with cubic Bézier `(0.25, 0.75, 0.2, 1)`. Cards follow a shared 215 px cylinder with a 78° turn per step and 1600 px perspective. Native 3D depth sorting replaces the earlier midpoint z-index switch, keeping the overlap continuous. Half speed doubles that duration. Values are a perceptual reconstruction, not source animation data. Dragging continuously scrubs the turn; releasing settles to the previous or next card. Interrupted turns retarget from the current position. Trackpad momentum is grouped into one navigation gesture.

`ReferenceCard.tsx` contains editable text and image layers. Both compositions inherit one 51 px clipping radius; the city card no longer has a separate 86 px radius or white edge glow. `motion-study.css` owns reference geometry. The original four-notification experience is accessible at `/notifications`.

## Assets

| Local file                     | Figma layer                                            |
| ------------------------------ | ------------------------------------------------------ |
| `lunch-destination.png`        | `6147:1133`, also the blurred backdrop `6147:1130`     |
| `ambient-lighting.png`         | `6147:1132`, blurred lighting beneath lunch photograph |
| `san-francisco-background.png` | `6147:1123`                                            |
| `san-francisco-foreground.png` | `6147:1125`                                            |
| `explore.svg`                  | `6147:1127`                                            |
| `camera.svg`                   | `6147:1139` and `6147:1140`                            |
| `flash.svg`                    | `6147:1141`                                            |

These are local project assets, not expiring runtime Figma links. No complete-interface screenshot is used as the UI. Samsung SS Body and One UI Sans GUI font files were not provided, so Arial is the current fallback. Card turns are intentionally different from the static rear-card arrangement in Figma.

## Validation

`tests/vertical-motion.spec.ts` checks reference dimensions and asset loading, vertical keyboard and wheel navigation, ignored horizontal wheel input, continuous mouse drag with a fixed horizontal center, short/cancelled drag recovery, emulated touch, autoplay/pause, live reduced-motion changes, and 390/320 px layouts with camera clearance. Desktop, mid-turn and mobile screenshots were visually inspected. Physical Flip device testing is still outstanding.
