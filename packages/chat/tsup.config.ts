import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import { defineConfig } from "tsup";

const cssFiles = [
  "styles.css",
  "markdown.css",
  "chat.css",
  "chat.select.css",
  "blocks.css",
  "chips.css",
  "widgets.css",
  "theme/typography.css",
  "theme/tokens.css",
];

export default defineConfig({
  entry: { index: "src/index.ts", widgets: "src/widgets/index.ts", "generative-ui": "src/generative-ui.tsx" },
  banner: { js: '"use client";' },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    "@json-render/react",
    "@ui-sdk/react/agent",
    "react",
    "react-dom",
    "react/jsx-runtime",
    "@sarchauhan/adapter",
    "@sarchauhan/protocol",
  ],
  async onSuccess() {
    for (const file of cssFiles) {
      mkdirSync(dirname(`dist/${file}`), { recursive: true });
      cpSync(`src/${file}`, `dist/${file}`);
    }

    mkdirSync("dist/theme", { recursive: true });
    cpSync("src/theme/tokens.css", "dist/theme/tokens.css");

    mkdirSync("dist/motion", { recursive: true });
    for (const file of readdirSync("src/motion")) {
      if (file.endsWith(".css")) {
        cpSync(`src/motion/${file}`, `dist/motion/${file}`);
      }
    }
  },
});
