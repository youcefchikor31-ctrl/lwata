# Tekhyat
[![GitHub Stars](https://img.shields.io/github/stars/esslm/Tekhyat?style=for-the-badge)](https://github.com/esslm/Tekhyat/stargazers)
[![GitHub Release](https://img.shields.io/github/v/release/esslm/Tekhyat?style=for-the-badge)](https://github.com/esslm/Tekhyat/releases/tag/ESSO)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
---
Play and explore the **Tekhyat** game source code — playable directly in your browser on **PC or mobile**, or downloadable as a **PC release**.

> ⭐ **Enjoying this repo?** If you find this project useful or fun to explore, please give it a **Star** at the top of the page to support future updates!

---

## Play & Download

* **Play on Web (PC & Mobile):** [Play Now!](https://takhyat.pages.dev/)
* **Download for PC (Releases):** [Tekhyat Release `v2`](https://github.com/esslm/Tekhyat/releases/tag/v2)

### Activation Code

```txt
ESSS0122

```

---

## Repository Structure & Local Setup

1. Clone the repository:
```bash
git clone https://github.com/esslm/Tekhyat.git
cd Tekhyat

```


2. Open the project files or serve them locally with any static server (or check the `ESSO` release assets for prebuilt PC binaries).

---

## Building with Electron

The desktop build wraps the web game inside an **Electron** shell using CommonJS modules (`*.cjs`):

| Path / File | Role in the Build |
| :--- | :--- |
| `main.cjs` | Electron main process — creates the app window, lifecycle hooks, and IPC wiring |
| `preload.cjs` | Preload bridge — safely exposes controlled APIs between Electron and the renderer |
| `game/` | Core game files and web assets loaded by the app |
| `shell/` | Desktop shell UI, wrappers, or supporting views |
| `activation.cjs` | Activation flow logic (use `ESSS0122` when prompted) |
| `licence.cjs` | License validation and state handling |
| `machine.cjs` | Machine/device identification helpers for desktop builds |
| `public-key.json` | Public key data used for verification checks |
| `icon` (`.ico`) | Windows application icon |
| `package.json` | Project metadata, scripts, and Electron / packager configuration |

### How to Run & Package Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the Electron app in development / unpacked mode:
   ```bash
   npx electron .
   ```
3. Build a distributable PC package (check the scripts inside `package.json` for your configured builder, e.g. `electron-builder` or `electron-forge`):
   ```bash
   npm run build
   ```


---

## Credits & Attribution

* **Repository & Maintainer:** [esslm](https://github.com/esslm/)
* **Official Developer:** Full credit also goes to the official developer behind [Tekhyat](https://tekhyat.pages.dev/) for the original game and experience.

---

## Contributing & Support

Issues, pull requests, and feedback are welcome. If you share or mirror this project, please keep both credits intact and consider starring the repository.
