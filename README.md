# Stride Lab

[Try the live demo](https://hamouda-10.github.io/stride-password-field/)

An independent interaction study inspired by [RenderLoop's Stride reel](https://www.instagram.com/reel/Dgzgk-gvH1o/). In the original, the bottom of a password field becomes a floor. In Stride Lab, that floor is a 3D bridge that flexes, fractures or holds under a simulated impact.

Pick a weak, fair or strong sample, then run the stress test. No text entry, account creation, analytics or credential collection. There is an Arabic RTL mode, a reduced-motion mode, and a CSS fallback when WebGL is unavailable. The bridge is built procedurally in Three.js. The page bundles its runtime and Arabic font; no services or API keys are needed.

## Files

- `index.html`: complete static site, with HTML, CSS and a gzip-compressed Three.js bundle. This is what GitHub Pages serves.
- `stride-source.js`: readable source for the interface, bridge simulation and fallback. Three.js version `0.187.0`.

Run the demo locally with `python3 -m http.server 8000`, then visit `http://localhost:8000`. You can edit the source and bundle it with esbuild (`npx esbuild stride-source.js --bundle --format=esm --target=es2020 --minify --legal-comments=eof --outfile=stride.js`, after installing Three.js). To test an uncompressed build, remove the inline module loader at the end of `index.html` and use `<script type="module" src="./stride.js"></script>` in its place.

The bundled Three.js (MIT) and Alexandria font (OFL) notices are included in `index.html`.
