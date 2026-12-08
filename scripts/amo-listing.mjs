// Publish to AMO: texts from store/, homepage and version from the manifest.
//   npm run amo               preview only, sends nothing
//   npm run amo -- --upload   upload the built zip as a new version (npm run build first)
//   npm run amo -- --send     update the listing; translations absent from store/ are removed
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const API = 'https://addons.mozilla.org/api/v5/addons/addon/yadl-toggle/';
const LOCALES = {
	en: 'en-US', 'en-GB': 'en-GB', fr: 'fr', de: 'de', es: 'es-ES', it: 'it',
	ja: 'ja', ru: 'ru', uk: 'uk', 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW'
};
// Taken from the closed list at /api/v5/addons/tags/
const TAGS = ['dark mode', 'privacy'];
const FIELDS = { name: 'Name', summary: 'Summary', description: 'Description' };
const LIMITS = { name: 50, summary: 250 };
// AMO still returns this old translation but rejects any change to it.
const READ_ONLY = ['ar'];
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

function localTexts() {
	const texts = { name: {}, summary: {}, description: {} };
	for (const [file, locale] of Object.entries(LOCALES)) {
		const source = read(`store/${file}.md`);
		for (const [field, heading] of Object.entries(FIELDS)) {
			const match = source.match(new RegExp(`^## ${heading}[^\\n]*\\n\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``, 'm'));
			if (!match) throw new Error(`store/${file}.md: section "${heading}" not found`);
			if (match[1].length > LIMITS[field]) throw new Error(`store/${file}.md: ${field} is longer than ${LIMITS[field]} characters`);
			texts[field][locale] = match[1];
		}
	}
	return texts;
}

function token() {
	const env = Object.fromEntries(
		read('local_resources/amo.env').split('\n')
			.filter(line => line.includes('=') && !line.startsWith('#'))
			.map(line => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim()])
	);
	if (!env.AMO_API_KEY || !env.AMO_API_SECRET) throw new Error('Fill in local_resources/amo.env first.');
	const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
	const now = Math.floor(Date.now() / 1000);
	const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ iss: env.AMO_API_KEY, jti: randomUUID(), iat: now, exp: now + 60 })}`;
	return `${body}.${createHmac('sha256', env.AMO_API_SECRET).update(body).digest('base64url')}`;
}

async function request(options, url = API) {
	const response = await fetch(url, options);
	const text = await response.text();
	if (!response.ok) throw new Error(`AMO answered ${response.status}: ${text.slice(0, 500)}`);
	return JSON.parse(text);
}

const auth = () => ({ Authorization: `JWT ${token()}` });
const json = (method, body) => ({ method, headers: { ...auth(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

// Translations online that store/ does not provide.
const extraLocales = translations => Object.keys(translations || {})
	.filter(l => !l.startsWith('_') && !Object.values(LOCALES).includes(l) && !READ_ONLY.includes(l));

async function upload() {
	const zip = `local_resources/web-ext-artifacts/nexus_dark_mode_toggle-${manifest.version}.zip`;
	const form = new FormData();
	form.set('channel', 'listed');
	form.set('upload', new Blob([readFileSync(new URL(zip, root))]), zip.split('/').pop());
	const uploads = 'https://addons.mozilla.org/api/v5/addons/upload/';
	let result = await request({ method: 'POST', headers: auth(), body: form }, uploads);
	for (let tries = 0; !result.processed; tries++) {
		if (tries === 60) throw new Error(`Validation still running, upload ${result.uuid}`);
		await new Promise(resolve => setTimeout(resolve, 5000));
		result = await request({ headers: auth() }, `${uploads}${result.uuid}/`);
	}
	if (!result.valid) throw new Error(`AMO rejected the zip: ${JSON.stringify(result.validation?.messages).slice(0, 1500)}`);
	const version = await request(json('POST', {
		upload: result.uuid,
		release_notes: JSON.parse(read('store/release-notes.json'))
	}), `${API}versions/`);
	console.log(`Version ${version.version} submitted, status: ${version.file?.status}`);
}

const texts = localTexts();
const manifest = JSON.parse(read('src/manifest.json'));
const homepage = manifest.homepage_url;

if (process.argv.includes('--upload')) {
	await upload();
} else if (process.argv.includes('--send')) {
	const online = await request({ headers: auth() });
	for (const field of Object.keys(FIELDS)) {
		for (const locale of extraLocales(online[field])) texts[field][locale] = null;
	}
	await request(json('PATCH', { ...texts, homepage: { 'en-US': homepage }, tags: TAGS }));
	console.log(`Listing updated: ${Object.values(LOCALES).join(', ')}`);
} else {
	// The query string avoids a cached copy.
	const online = await request({}, `${API}?_=${Date.now()}`);
	for (const field of Object.keys(FIELDS)) {
		console.log(`\n== ${field}`);
		for (const locale of Object.values(LOCALES)) {
			const current = online[field]?.[locale];
			const next = texts[field][locale];
			if (current === next) {
				console.log(`${locale}: unchanged`);
			} else {
				console.log(`${locale}:\n  online: ${current ? current.split('\n')[0] : '(none)'}\n  new:    ${next.split('\n')[0]}`);
			}
		}
	}
	console.log(`\n== homepage\n  online: ${online.homepage?.url?.['en-US'] || '(none)'}\n  new:    ${homepage}`);
	console.log(`\n== tags\n  online: ${online.tags.join(', ') || '(none)'}\n  new:    ${TAGS.join(', ')}`);
	const others = new Set(Object.keys(FIELDS).flatMap(field => extraLocales(online[field])));
	if (others.size) console.log(`\nTranslations that --send removes: ${[...others].join(', ')}`);
	console.log('\nNothing was sent. To update the listing: npm run amo -- --send');
}
