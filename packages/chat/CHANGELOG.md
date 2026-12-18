# Changelog

## Unreleased

## 0.0.3

- Render generic tools as consistent result-only rows, without dumping their input or repeating errors.
- Hide empty tool-row bodies and chevrons.
- Add compact web search source rows and automatic web-search tool rendering, with safe links, source expansion, shared tool states, and Storybook examples.
- Add the orb thinking state with a live reasoning popover.
- Render subagents as compact tool rows that open a chronological activity modal.
- Depend on `@sarchauhan/protocol@0.0.3` and `@sarchauhan/adapter@0.0.1`.

## 0.0.2

- Add Symphony protocol 3 tool widget support, including `ask_user` question and answer rendering.
- Improve file, search, patch, and subagent tool rows and their running, completed, approval, and error states.
- Improve composer host integration, attachment handling, message wrapping, and scroll behavior.
- Add artifact cards with safe file/image previews and integrated subagent activity inspection.
- Include this changelog in the published package.
- Require protocol `0.0.3` for artifact, subagent, context, and usage helpers; verify packed ESM and CommonJS consumers in CI.

## 0.0.1

- Initial public release of the embeddable React chat UI and widget package.
