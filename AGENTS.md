# AGENTS.md

This repo is a **Sharkord plugin** built from the official
[plugin-example](https://github.com/Sharkord/plugin-example) scaffold.

- `src/server/index.ts` runs inside the Sharkord server: the actions and slash
  commands that disconnect and server-mute, all behind `MOVE_MEMBERS`.
- `src/client/` holds the native voice participant menu, the card and popover
  components, and a local mic prompt in `Background`.
- `src/types.ts` is the contract both halves share; `src/i18n.ts` holds every
  user-facing string in English and Brazilian Portuguese.

## Things to keep in mind

- Use the SDK v3 `voice_participant_context_menu` for the sidebar. The host
  keeps its own volume controls. Only the call screen card needs a DOM anchor.
  Keep markup assumptions in `src/client/dom.ts`.
- Mic restoration requires a user gesture. Keep it in the local toast action
  using `useVoiceControls`. Never click the host's mic button programmatically.
- Any string shown to people goes in `src/i18n.ts`, in both languages.

The plugin SDK lives in the Sharkord monorepo, cloned into `.repos/sharkord` by
`bun run setup`. Read [.repos/sharkord/AGENTS.md](.repos/sharkord/AGENTS.md) if
present.
