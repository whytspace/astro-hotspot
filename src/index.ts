import type { AstroIntegration } from "astro";
import type { Hotspot } from "./types.js";

export type { Hotspot, HotspotCoord } from "./types.js";

/**
 * Registers the hotspot image service. Adds a `hotspot` prop to
 * `<Image>`, `<Picture>`, and `getImage()` that takes `{x, y}` or
 * `"<n>% <n>%"` coordinates and crops around that point.
 *
 * @example
 * ```js
 * // astro.config.js
 * import hotspot from "astro-hotspot";
 * export default defineConfig({ integrations: [hotspot()] });
 * ```
 *
 * @example
 * ```astro
 * <Image src={hero} alt="…" width={1200} height={1600} hotspot="70% 34%" />
 * <Image src={hero} alt="…" width={1200} height={1600} hotspot={{ x: 0.7, y: 0.34 }} />
 * ```
 */
const hotspot = (): AstroIntegration => ({
  name: "astro-hotspot",
  hooks: {
    "astro:config:setup": ({ updateConfig }) => {
      updateConfig({
        image: {
          service: { entrypoint: "astro-hotspot/service" },
        },
      });
    },
  },
});

export default hotspot;

/**
 * Surface `hotspot` as a known prop on `<Image>`, `<Picture>`, and
 * `getImage()`. Without this, the service still works but call sites
 * lose autocomplete + type-checking for the prop.
 */
declare global {
  namespace Astro {
    interface CustomImageProps {
      hotspot?: Hotspot;
    }
  }
}
