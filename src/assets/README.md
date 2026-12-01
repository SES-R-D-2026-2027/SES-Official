# Code-imported assets

Reserve this directory for image or font files that are tightly coupled to a component and imported by TypeScript/JavaScript so the bundler can process them.

Do not place Pages CMS uploads, people portraits, event galleries, project covers, logos referenced by stable URL, or other publicly addressable content here. Those belong under `public/images/` and use root-relative `/images/...` references.

No current UI component requires a code-imported image asset; this directory documents the convention for future component-only assets.
