# Nexus Dark Mode Toggle: user guide

Switch websites between dark mode, light mode and system theme in one click.

Formerly *Yet Another Dark-Light Toggle*.

## Install

[Install from Firefox Add-ons](https://addons.mozilla.org/firefox/addon/yadl-toggle/). Requires Firefox 95 or later on desktop.

## Switch mode

Click the toolbar button, or press `Ctrl+Shift+L` (`Cmd+Shift+L` on macOS). Each click moves to the next mode, and a small popup names it before closing on its own.

![Dark mode](screenshots/dark.png)

| Icon | Mode | What websites receive |
|:---:|---|---|
| ![Dark icon](../src/icons/dark_48x48.png) | Dark | A preference for dark colors |
| ![Light icon](../src/icons/light_48x48.png) | Light | A preference for light colors |
| ![System icon](../src/icons/system_48x48.png) | System | Your operating system's setting |

If you don't see the button, open the extensions menu (puzzle piece) and pin it to the toolbar.

## Choose the modes

By default the button alternates between dark and light. To add system mode, or to change the cycle:

1. Right-click the toolbar button, then choose **Settings**.
2. Check the modes you want. At least two are needed.

![Preferences](screenshots/options.png)

## Change the keyboard shortcut

Open `about:addons`, click the gear icon, then **Manage Extension Shortcuts**.

## Which websites change

The add-on only affects websites that offer both a dark and a light theme and follow the browser's preference. It does not recolor pages.

Some websites have their own theme setting, which must be set to "system" or "automatic". On Wikipedia articles, for example, set **Appearance → Color** to **Automatic**.

The choice applies to all websites at once, not site by site.

## Troubleshooting

**Nothing changes on a website.** Check the site's own theme setting. If it has no dark theme, the add-on cannot create one.

**The button is missing in private windows.** In `about:addons`, select the add-on and allow **Run in Private Windows**.

## Privacy

The add-on collects no data and has no access to the pages you visit. It uses three permissions:

- `browserSettings`: to change Firefox's color scheme preference for websites.
- `storage`: to remember your chosen modes.
- `menus`: to add **Settings** to the button's right-click menu.

## Source and credits

[Source code](https://github.com/Superkikim/nexus-dark-mode-toggle). MIT License. Based on [Toggle Dark Mode](https://github.com/Cimbali/toggle-dark-mode) by Cimbali, originally licensed under the WTFPL.
