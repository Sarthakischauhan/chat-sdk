# Dropmark

Dropmark is a music sketchpad built for a short screen recording. Describe a track, edit the arrangement in chat, generate audio, and jump to the drop.

## Run locally

From the repository root with Node 22 or newer:

```sh
npm ci
npm run dev:dropmark
```

Open http://localhost:3000. Without a key, the app uses a sample arrangement and synthesizes a local WAV that follows the section durations. To use live music generation, copy `examples/dropmark/.env.example` to `examples/dropmark/.env.local`, set `ELEVENLABS_API_KEY` to a key with Music access, and restart. The key is server-side. Run the keyed app locally for the recording.

## Record the demo

1. Send **Make a 20-second synthwave track with a slow intro and a punchy drop.**
2. Send **Set the intro to 4 seconds.** The duration control changes on screen.
3. Click **Generate audio** (or **Generate preview** in sample mode).
4. Send **Play from the drop.** If a live composition uses a different name for the drop, use the visible section name or a timestamp.

## How it works

The Chat SDK adapter calls ElevenLabs Music for the structured arrangement and audio. The app builds a json-render spec from the returned section list and renders it as a Chat SDK widget. The Vercel UI SDK bridge discovers the mounted controls, and the adapter dispatches duration and playback actions through it. The demo recognizes a small vocabulary of chat commands and needs no second model provider or Symphony runtime.

The example uses the local Chat SDK workspace build. [`app/studio.tsx`](app/studio.tsx) shows the renderer registration, the JSON spec, and the browser action dispatch. [`app/api/music/route.ts`](app/api/music/route.ts) keeps the provider key on the server and supplies the keyless preview.

To run the browser smoke from the repository root:

```sh
npm run build:chat
npm run build -w @sarchauhan/example-dropmark
npx playwright install chromium
node examples/dropmark/smoke.cjs
```
