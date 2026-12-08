![Nexus Dark Mode Toggle](src/icons/icon_96x96.png)

# Nexus Dark Mode Toggle [![Mozilla Add-on](https://img.shields.io/amo/v/yadl-toggle)](https://addons.mozilla.org/firefox/addon/yadl-toggle/)

Switch websites between dark mode, light mode and system theme in one click.

**[Install from Firefox Add-ons](https://addons.mozilla.org/firefox/addon/yadl-toggle/)** · Firefox 95 or later · formerly *Yet Another Dark-Light Toggle*

![One click switches Wikipedia between light, dark and system mode, and a popup names the active mode](docs/screenshots/demo.gif)

**[User guide](docs/user-guide.md)**

## How it works

Click the toolbar icon (or press `Ctrl+Shift+L`, `Cmd+Shift+L` on macOS) to move to the next mode. A small popup confirms it, and the icon shows the active mode.

| Icon | Mode |
|:---:|---|
| ![Dark mode icon](src/icons/dark_48x48.png) | **Dark** |
| ![Light mode icon](src/icons/light_48x48.png) | **Light** |
| ![System mode icon](src/icons/system_48x48.png) | **System**: follows your operating system |

By default the button alternates between dark and light. Enable system mode in the settings: right-click the button, then **Settings**.

## What it does and doesn't do

- It only affects websites that offer both a dark and a light theme. It does **not** recolour pages.
- Some websites also need their own theme setting set to "system" or "auto".
- The choice applies to all websites, not site by site.
- It uses Firefox's native `overrideContentColorScheme` setting, with no CSS injection.
- It asks for `storage`, `browserSettings` and `menus` only, has no access to your pages and collects no data.

## License and Credits

This project is licensed under the MIT License.  
Based on [Toggle Dark Mode](https://github.com/Cimbali/toggle-dark-mode) by Cimbali, originally licensed under the WTFPL.
