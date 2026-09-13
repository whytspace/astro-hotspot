# Changelog

## Unreleased

## 0.3.0 - 2026-09-13

- Added support for Astro 7.3 — the new `logger` argument of the image-service hooks is passed through to the base Sharp service

## 0.2.1 - 2026-07-31

- Fixed `hotspot` being forwarded to the rendered `<img>`, where it showed up as `hotspot="70% 34%"` (or `hotspot="[object Object]"` for the coordinate form)

## 0.2.0 - 2026-07-31

- Added Astro 7 support — `astro` peer range is now `>=5.0.0 <8.0.0`
- Fixed Sharp 0.35 compatibility — the removed `failOnError` option is now `failOn: "none"`

## 0.1.0 - 2026-05-22

- Initial release
