const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright");

const origin = "http://127.0.0.1:3097";

async function waitForStudio(server) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error("Dropmark exited before starting.");
    const response = await fetch(origin, { signal: AbortSignal.timeout(1000) }).catch(() => null);
    if (response?.ok) return;
    await delay(100);
  }
  throw new Error("Dropmark did not start.");
}

async function main() {
  const server = spawn(process.execPath, [
    require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "3097",
  ], {
    cwd: __dirname,
    env: { ...process.env, ELEVENLABS_API_KEY: "" },
    stdio: "inherit",
  });
  const exited = once(server, "exit");
  let browser;
  try {
    await waitForStudio(server);
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(origin);
    const composer = page.getByRole("textbox");
    async function send(text) {
      await composer.fill(text);
      await composer.press("Enter");
    }

    await send("Make a 20-second synthwave track with a slow intro and a punchy drop.");
    const intro = page.getByRole("slider", { name: "Intro seconds" });
    await intro.waitFor();
    assert.equal(await intro.inputValue(), "6");
    await intro.press("ArrowLeft");
    assert.equal(await intro.inputValue(), "5");

    await send("Set the intro to 4 seconds.");
    await page.getByText("Set intro to 4 seconds.", { exact: true }).last().waitFor();
    assert.equal(await intro.inputValue(), "4");

    await page.getByRole("button", { name: "Generate preview" }).click();
    await page.getByText("Audio ready.", { exact: true }).waitFor();
    await send("Play from the drop.");
    await page.getByText("Playing from 10s.", { exact: true }).waitFor();
    const audio = await page.locator("audio").evaluate((player) => ({
      paused: player.paused, position: player.currentTime, duration: player.duration,
    }));
    assert.equal(audio.duration, 18);
    assert.equal(audio.paused, false);
    assert.ok(audio.position >= 10);
    assert.deepEqual(errors, []);
    console.log("Dropmark smoke passed: generated widget, manual and agent edits, audio rendering, and agent playback.");
  } finally {
    await browser?.close();
    if (server.exitCode === null) server.kill();
    await exited;
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
