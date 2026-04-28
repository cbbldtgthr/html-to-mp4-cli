#!/usr/bin/env node
import { program } from 'commander';
import puppeteer from 'puppeteer';
import { PuppeteerScreenRecorder } from 'puppeteer-screen-recorder';
import path from 'path';
import { existsSync } from 'fs';
import { pathToFileURL } from 'url';

program
  .name('html-to-mp4')
  .description('Convert an HTML file to an MP4 video')
  .argument('<input>', 'Path to the HTML file')
  .argument('[output]', 'Path to the output MP4 file (default: <input>.mp4)')
  .option('-d, --duration <ms>', 'Recording duration in milliseconds', '3000')
  .option('-W, --width <px>', 'Viewport width', '1280')
  .option('-H, --height <px>', 'Viewport height', '720')
  .option('-f, --fps <fps>', 'Frames per second', '60')
  .option('--no-headless', 'Show the browser window during recording')
  .action(async (input, output, opts) => {
    const inputPath = path.resolve(input);
    if (!existsSync(inputPath)) {
      console.error(`Error: File not found: ${inputPath}`);
      process.exit(1);
    }

    const outputPath = output
      ? path.resolve(output)
      : inputPath.replace(/\.html?$/i, '') + '.mp4';

    const duration = parseInt(opts.duration, 10);
    const width = parseInt(opts.width, 10);
    const height = parseInt(opts.height, 10);
    const fps = parseInt(opts.fps, 10);

    console.log(`Input:    ${inputPath}`);
    console.log(`Output:   ${outputPath}`);
    console.log(`Duration: ${duration}ms`);
    console.log(`Size:     ${width}x${height} @ ${fps}fps`);
    console.log('');

    const browser = await puppeteer.launch({
      headless: opts.headless,
    });

    try {
      const page = await browser.newPage();
      await page.setViewport({ width, height });

      const recorder = new PuppeteerScreenRecorder(page, {
        fps,
        videoFrame: { width, height },
        recordDurationLimit: Math.ceil(duration / 1000) + 5,
      });

      console.log('Starting recording...');
      await recorder.start(outputPath);

      const fileUrl = pathToFileURL(inputPath).href;
      await page.goto(fileUrl, { waitUntil: 'networkidle0' });

      console.log(`Waiting ${duration}ms...`);
      await new Promise((resolve) => setTimeout(resolve, duration));

      console.log('Stopping recording...');
      await recorder.stop();

      console.log(`Done! Saved to: ${outputPath}`);
    } finally {
      await browser.close();
    }
  });

program.parse();
