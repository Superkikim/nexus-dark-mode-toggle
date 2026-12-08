'use strict';

// default_color_schemes and detectDarkScheme come from utils.js,
// which is loaded first via the manifest background.scripts array.

const VALID_SCHEMES = ['dark', 'light', 'system'];
let color_schemes = [];
let current_scheme = 'system';

function setSchemes(include) {
	color_schemes = Object.keys(include).filter(
		scheme => VALID_SCHEMES.includes(scheme) && include[scheme] === true
	);
}

function updatePrefs(message) {
	if (
		!message ||
		typeof message !== 'object' ||
		typeof message.include !== 'object' ||
		message.include === null
	) {
		return;
	}
	setSchemes(message.include);
	setBadge();
}

// The mode the next click selects. Mirrors the cycling logic of popup.js.
function nextScheme() {
	let index = color_schemes.indexOf(current_scheme);
	if (index < 0) index = color_schemes.indexOf(detectDarkScheme() ? 'dark' : 'light');
	if (index < 0) index = 0;
	return color_schemes[(index + 1) % color_schemes.length];
}

function setBadge() {
	browser.browserAction.setTitle({
		title: `Change color scheme to ${nextScheme()}`
	});

	browser.browserAction.setIcon({
		path: {
			48:  `icons/${current_scheme}_48x48.png`,
			96:  `icons/${current_scheme}_96x96.png`,
			128: `icons/${current_scheme}_128x128.png`,
			256: `icons/${current_scheme}_256x256.png`
		}
	});
}

// Firefox reports "auto" for the system setting.
function updateScheme({ value }) {
	current_scheme = value === 'dark' || value === 'light' ? value : 'system';
	setBadge();
}

// Initialise: read preferences and current scheme, then listen for changes and messages
browser.storage.local.get({ include: default_color_schemes })
	.then(({ include }) => {
		setSchemes(include);
		return browser.browserSettings.overrideContentColorScheme.get({});
	})
	.then(result => {
		updateScheme(result);
		browser.browserSettings.overrideContentColorScheme.onChange.addListener(updateScheme);
		browser.runtime.onMessage.addListener(updatePrefs);
	})
	.catch(console.error);

// "Settings" entry in the toolbar button's context menu
browser.menus.create({
	id: 'open-settings',
	title: browser.i18n.getMessage('menuSettings'),
	contexts: ['browser_action']
});
browser.menus.onClicked.addListener(({ menuItemId }) => {
	if (menuItemId === 'open-settings') {
		browser.runtime.openOptionsPage().catch(console.error);
	}
});

// Set default color schemes on install
browser.runtime.onInstalled.addListener(({ reason }) => {
	if (reason === 'install') {
		browser.storage.local.set({ include: default_color_schemes }).catch(console.error);
	}
});
