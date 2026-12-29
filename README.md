# Harshdeep Sharma

[View the portfolio](https://harshxox.github.io/Portfolio/) · [Projects](https://harshxox.github.io/Portfolio/#projects) · [Research](https://harshxox.github.io/Portfolio/#research) · [Résumé](https://harshxox.github.io/Portfolio/Harshdeep-Sharma-Resume.pdf)

A static, responsive portfolio for AI/ML engineering, software projects and research. The site runs on GitHub Pages without a build step, third-party scripts, tracking or API keys.

## Preview locally

Run `python -m http.server 8000` from the repository root and open [localhost](http://localhost:8000/). Publish by updating the main branch.

## Interactive 3D

[Robot](https://harshxox.github.io/Portfolio/#studio-robot) · [ErgoCare concept](https://harshxox.github.io/Portfolio/#studio-ergocare) · [Retrieval illustration](https://harshxox.github.io/Portfolio/#studio-retrieval)

Drag to spin the models or focus the scene and use the arrow keys. Home resets the view. The robot smiles, shows a brief burst of TV static and then displays Harshdeep’s portrait. Tap the robot or press Enter to switch faces. Select Robot again to replay the intro. Paused or reduced motion shows the portrait immediately. The wearable and retrieval models are illustrative.

- `assets/studio/geometry.js` generates the three scenes from parametric surfaces, joint transforms and per-frame poses.
- `assets/studio/render.js` uses WebGL, a shared studio lighting texture and a software depth buffer for browsers without WebGL. The scene stills serve as immediate previews.
- `assets/studio/television.js` uses the existing headshot to create the visor texture shared by the WebGL and software renderers.
- `studio.js` handles input, direct links, pause, reduced motion, offscreen suspension and adaptive resolution. The main site works independently of this file.

## Editing the portfolio

- `work.js` holds projects, research, experience, skills, credentials, honors and photo captions. The first three projects are featured. Each project and paper uses a stable ID for shareable links such as [ErgoCare AI](https://harshxox.github.io/Portfolio/#ergocare).
- `notes.js` contains the seven articles from the original site. Append new articles at the end to preserve links.
- `index.html` holds profile information, education, contacts, metadata, SVG icons and the accessible 3D controls.
- `style.css` defines typography, responsive layouts, dark theme and reduced-motion behavior.
- `script.js` renders trusted local content, manages the filters, photo gallery and case study dialogs. Add artwork there when changing the featured projects.
- `assets/images` contains photos and project graphics. Geist and Geist Mono are self-hosted under the [SIL Open Font License](assets/fonts/OFL.txt).
- Replace `Harshdeep-Sharma-Resume.pdf` with the next public résumé, keeping the same filename. Check contact details, credentials and links before publishing.

To test a release, check the résumé, menu, search, category filters, research summaries, gallery, keyboard navigation, direct project links, browser Back and both color schemes on mobile and desktop.
