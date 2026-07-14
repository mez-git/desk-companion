# Sip — Architecture (v2)

## Product idea

**Sip** is a one-window desk roommate (Tamagotchi vibes + Clippy interruption timing).

- Idle dock: mood + countdown + one action
- Ritual: Sip walks in and asks about water
- Karma: confirmed `npm uninstall` only after Skip + user OK
- Nest: settings

## Hard constraints

1. **One Electron window** for UI (no second reminder process)
2. **No 3D / network avatars** — CSS pixel roommate (reliable)
3. **Fresh store name** `sip-v2` (ignores broken v1 state)
4. Single-instance lock; second launch focuses existing window

## Stack

Electron + electron-vite + React + TypeScript + electron-store + Electron Notification

## Layout

```
src/
  main/          window, tray, ipc, services
  preload/       typed bridge
  renderer/      React UI
  shared/        types, ipc channels, defaults
```

## Flow

```
timer / summon
    → expand ritual mode (walk-in animation)
    → drink → mood↑ health↑
    → skip  → mood↓ health↓
            → if karma on → confirm → npm uninstall one package
```
