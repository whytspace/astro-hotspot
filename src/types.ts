/**
 * Hotspot coordinates within the source image, normalized to [0, 1].
 * `{x: 0, y: 0}` is top-left; `{x: 1, y: 1}` is bottom-right.
 */
export type HotspotCoord = { x: number; y: number };

/**
 * Anything the hotspot image service accepts as `hotspot`.
 *
 * Both forms route through the service's extract+resize path. Sharp's
 * built-in anchor strings (`"center"`, `"top"`, `"attention"`, …) are
 * not part of this type — pass those via Astro's regular `position`
 * prop instead; the hotspot service doesn't intercept them.
 *
 * Values outside `[0, 1]` are clamped (negatives snap to `0`, `> 1`
 * snaps to `1`).
 */
export type Hotspot = HotspotCoord | `${number}% ${number}%`;
