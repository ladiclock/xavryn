# Xavryn

**OKLab region segmentation & Bézier gradient fitting.**

Xavryn is a browser-based tool that converts raster images (PNG, JPG, WebP, GIF, BMP, AVIF) into clean, compact SVGs. Instead of tracing a fixed palette, it segments the image into perceptually uniform regions in the OKLab color space, fits flat colors or linear/radial gradients to each region, and outlines them with smooth cubic Bézier curves and exact straight lines.

Everything runs locally in your browser. Images are never uploaded anywhere.

## Features

- **Perceptual segmentation**: regions are found in OKLab, so color differences match what the eye sees.
- **Automatic fill selection**: each region becomes a flat color, a linear gradient, or a radial gradient, whichever is the simplest that explains it.
- **Dedicated ink layer**: dark outlines and spots are traced separately from a soft coverage field and drawn on top, which keeps line art crisp.
- **Clean curves**: outlines are fitted with the fewest cubic Béziers that stay within tolerance, with real straight lines where the outline is straight and exact joins at corners.
- **Transparency support**: pixels below an alpha cutoff are left empty.
- **Live tuning**: adjust parameters and re-render, with side-by-side, SVG-only, original-only and markup views.
- **Off-main-thread**: conversion runs in a Web Worker so the UI stays responsive.
- **Accessible UI**: keyboard-navigable dropzone and tabs, screen-reader status announcements, skip link, and a light/dark theme toggle.
- **Export**: copy the SVG markup or download it as a `.svg` file.

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm (or pnpm / yarn)

### Install and run

```bash
git clone https://github.com/ladiclock/xavryn.git
cd xavryn
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Build for production

```bash
npm run build
npm start
```

## Usage

1. Drop an image onto the workspace, or click **Choose Image**.
2. The image is vectorized automatically with the default parameters.
3. Tweak the sliders in the sidebar and click **Re-render SVG** to apply them.
4. Switch between **Side by Side**, **Vector SVG**, **Original** and **SVG Markup** views.
5. Use **Copy SVG** or **Download SVG** to export the result.

SVG files are not accepted as input; upload a raster image.

## Parameters

| Option        | Default | Range      | What it does                                                                                                                                                                                                                    |
| ------------- | ------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Max size      | 1600    | 64 to 8192 | Longest side, in pixels, of the working image. Larger inputs are box-downscaled before analysis. The SVG `viewBox` follows the working size while `width`/`height` keep the original size. Higher means more detail but slower. |
| Alpha cutoff  | 128     | 1 to 255   | Pixels with alpha below this value are treated as transparent. Raise it to cut semi-transparent fringes, lower it to keep faint edges.                                                                                          |
| Ink lightness | 0.3     | 0 to 0.6   | OKLab lightness below which a pixel counts as solid ink (outlines, black spots). Set to 0 to disable the ink layer.                                                                                                             |
| Detail        | 0.5     | 0 to 1     | Low gives fewer regions, flatter fills and fewer gradient stops (small files). High gives more regions and subtle shading (larger files). Edge sensitivity and color tolerances derive from this.                               |
| Smoothness    | 0.5     | 0 to 1     | Low makes paths hug the pixels (more curves). High gives rounder, simpler paths with far fewer curves.                                                                                                                          |

Pixel-based tolerances scale with the working image size, so the same settings behave similarly on a small icon and a large scan.

## How it works

The conversion lives in `lib/img-to-svg` (`imageDataToSVG`) and runs in `workers/svg.worker.ts`.

1. **Prepare**: box-downscale to `maxSize` if needed, convert pixels from sRGB to OKLab, and mask out transparent pixels.
2. **Ink detection**: pixels darker than `inkL` form the ink mask; tiny specks are discarded.
3. **Edge map**: the OKLab gradient magnitude is computed per pixel, with an adaptive edge threshold that rises for noisy images.
4. **Region cores**: low-gradient pixels are grouped into connected components, and small ones are dropped.
5. **Region growth**: leftover edge pixels are absorbed by the nearest-colored neighboring region.
6. **Fill fitting**: for each region's interior pixels, Xavryn compares a flat color against a linear gradient (principal gradient direction) and a radial gradient (center optimized with Nelder-Mead). Gradient stops are then pruned to the fewest that stay within tolerance.
7. **Outlines**: region masks are slightly expanded and blurred, then contoured with marching squares. Ink is contoured from a soft coverage field for anti-aliased edges.
8. **Curve fitting**: rings are split at detected corners, smoothed, and fitted with straight lines where very straight and Schneider-style least-squares cubic Béziers elsewhere, refined by minimizing worst-case distance. Joins are polished so axis-aligned lines and line-to-line corners are exact.
9. **Compose**: larger regions are painted first, with ink on top, inside a single `fill-rule="evenodd"` group.

## Contributing

Issues and pull requests are welcome at [github.com/ladiclock/xavryn](https://github.com/ladiclock/xavryn).

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
