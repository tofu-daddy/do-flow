# do.flow Chrome Extension

Minimal monochrome task + notes extension built with React and Vite.

## Development

```bash
npm install
npm run dev
```

## Build Extension Package

```bash
npm run build
```

The build outputs a loadable extension package in `dist/` (including `dist/manifest.json`).

## Load In Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `dist/` folder in this project

## Privacy

do.flow stores tasks, notes, and settings locally in the browser. It does not send user data to external servers.

## Release Checklist

1. Run `npm run lint`
2. Run `npm run build`
3. Reload extension in `chrome://extensions`
4. Zip the contents of `dist/` for submission
