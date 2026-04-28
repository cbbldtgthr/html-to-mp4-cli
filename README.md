# html-to-mp4

Convert an HTML file to an MP4 video using Puppeteer.

```
npm install
node index.js <input.html> [output.mp4] [options]
```

| Option | Default | Description |
|---|---|---|
| `-d, --duration <ms>` | `3000` | Recording duration |
| `-W, --width <px>` | `1280` | Viewport width |
| `-H, --height <px>` | `720` | Viewport height |
| `-f, --fps <fps>` | `60` | Frames per second |
| `--no-headless` | — | Show browser window |
