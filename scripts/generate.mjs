// Writes the Clair node's resources and operations from catalog.json, the
// Clair API's own tool list (one entry per endpoint: path, title,
// description, input schema, and whether it returns a `results` list).
//
//   npm run generate
//
// Refresh catalog.json from the Clair worker (`npm run mcp:export`) when an
// endpoint or a parameter changes, then run this and commit both.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'nodes', 'Clair', 'resources');
const tools = JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8'));

/** Words written in capitals or a fixed spelling wherever they appear in a label. */
const WORDS = {
	ap: 'AP',
	asin: 'ASIN',
	gtin: 'GTIN',
	id: 'ID',
	url: 'URL',
	zip: 'ZIP',
};

/** Parameter labels that a word-by-word rewrite of the name gets wrong. */
const LABELS = {
	q: 'Query',
	radius_km: 'Radius (Kilometers)',
	newer_than: 'Newer Than',
};

/**
 * Operation names are actions (n8n's UX guidelines). Catalog titles name the
 * data ("Reviews"), so most become "Get Reviews"; these read better as written.
 */
const OPERATION_NAMES = {
	'/v1/amazon/lookup': 'Look Up by GTIN',
	'/v1/contacts': 'Get',
	'/v1/google-maps/area': 'Search Area',
	'/v1/youtube/search': 'Search',
	'/v1/tiktok/search': 'Search',
	'/v1/instagram/search': 'Search Reels',
	'/v1/linkedin/jobs': 'Search Jobs',
	'/v1/linkedin/posts': 'Search Posts',
	'/v1/reddit/search': 'Search',
	'/v1/twitter/search': 'Search Posts',
	'/v1/twitter/users': 'Search Accounts',
	'/v1/glassdoor/companies': 'Search Companies',
	'/v1/indeed/companies': 'Search Companies',
	'/v1/trustpilot/search': 'Search Businesses',
	'/v1/crunchbase/search': 'Search',
	'/v1/google-search': 'Search',
	'/v1/google-trends': 'Get Trends',
	'/v1/chatgpt': 'Ask',
	'/v1/google-ai-mode': 'Ask',
	'/v1/google-ai-overview': 'Get AI Overview',
	'/v1/scrape': 'Scrape Page',
	'/v1/amazon/search': 'Search Products',
	'/v1/google-shopping': 'Search Products',
	'/v1/google-maps/search': 'Search Places',
	'/v1/glassdoor/jobs': 'Search Jobs',
	'/v1/indeed/jobs': 'Search Jobs',
	// One record each, though the catalog titles name the kind in the plural.
	'/v1/amazon/seller': 'Get Seller',
	'/v1/ap/article': 'Get Article',
	'/v1/bloomberg/article': 'Get Article',
	'/v1/reuters/article': 'Get Article',
	'/v1/crunchbase/organization': 'Get Organization',
	'/v1/crunchbase/person': 'Get Person',
	'/v1/facebook/page': 'Get Page',
	'/v1/facebook/post': 'Get Post',
	'/v1/glassdoor/company': 'Get Company',
	'/v1/indeed/company': 'Get Company',
	'/v1/instagram/post': 'Get Post',
	'/v1/instagram/profile': 'Get Profile',
	'/v1/instagram/contact': 'Get Contact Details',
	'/v1/linkedin/profile': 'Get Profile',
	'/v1/linkedin/company': 'Get Company',
	'/v1/reddit/post': 'Get Post',
	'/v1/tiktok/video': 'Get Video',
	'/v1/tiktok/profile': 'Get Profile',
	'/v1/twitter/post': 'Get Post',
	'/v1/twitter/profile': 'Get Profile',
	'/v1/youtube/transcript': 'Get Transcript',
	'/v1/youtube/video': 'Get Video',
	'/v1/indeed/job': 'Get Job',
	'/v1/glassdoor/job': 'Get Job',
	'/v1/linkedin/job': 'Get Job',
	'/v1/google-maps/place': 'Get Place',
	'/v1/amazon/product': 'Get Product',
	'/v1/google-shopping/product': 'Get Product',
};

/**
 * Action lines are sentence case with no capitals after the first word
 * (n8n's lint), so "Get Product" reads "Get product". These names hold an
 * acronym or need an object.
 */
const ACTIONS = {
	'/v1/amazon/lookup': 'Look up a product by barcode',
	'/v1/contacts': 'Get website contacts',
	'/v1/chatgpt': 'Ask a question',
	'/v1/google-ai-mode': 'Ask a question',
	'/v1/google-ai-overview': 'Get the overview for a search',
	'/v1/google-search': 'Search the web',
	'/v1/youtube/search': 'Search videos',
	'/v1/tiktok/search': 'Search videos',
	'/v1/reddit/search': 'Search posts',
	'/v1/crunchbase/search': 'Search organizations and people',
};

const actionFor = (path, name) => ACTIONS[path] ?? name.charAt(0) + name.slice(1).toLowerCase();

/** Catalog wording that n8n's lint or the node's own labels want said another way. */
const TEXT_FIXES = [
	['Posts returns it as results[].url.', "Get Posts returns it as each result's link."],
	["`true` or `false`. Adds Indeed's remote filter.", "Whether to apply Indeed's remote filter."],
	[/^`true` for (.+?) only\./, 'Whether to return only $1.'],
	[/^`true` to /, 'Whether to '],
	[/ Default (`false`|false)(\.|, )/, (_, __, end) => (end === '.' ? '' : ' Default:')],
];

const camel = (text) => text.replace(/[-_ ]+([a-z0-9])/gi, (_, c) => c.toUpperCase());

const titleCase = (name) =>
	LABELS[name] ??
	name
		.split(/[_-]/)
		.map((word) => WORDS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

/**
 * Catalog text as an n8n description: backticks become <code> (n8n renders
 * HTML), "id" and "url" are written ID and URL as n8n's lint asks (the URL
 * parameter is labelled URL in the node), and a single sentence drops its
 * final period.
 */
function html(text) {
	let out = text;
	for (const [from, to] of TEXT_FIXES) out = out.replace(from, to);
	out = out
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/`url`/g, 'URL')
		.split(/(`[^`]+`)/)
		.map((part) =>
			part.startsWith('`')
				? `<code>${part.slice(1, -1)}</code>`
				: part.replace(/\bid(s?)\b/g, 'ID$1').replace(/\burl\b/g, 'URL'),
		)
		.join('');
	const sentences = out.replace(/\b(e\.g|i\.e)\. /g, '').split(/\.\s/).length;
	return sentences > 1 ? out : out.replace(/\.$/, '');
}

const firstParagraph = (text) => text.split('\n\n')[0].trim();

/** The schema without its description, a boolean for the enums that only spell true and false. */
function kind(schema) {
	const variants = schema.anyOf ?? [schema];
	if (variants.some((v) => v.type === 'boolean')) return { type: 'boolean' };
	const enumOf = variants.find((v) => v.enum)?.enum;
	if (enumOf && enumOf.every((v) => ['0', '1', 'true', 'false'].includes(v)))
		return { type: 'boolean' };
	if (enumOf) return { type: 'options', values: enumOf };
	const numeric = variants.find((v) => v.type === 'integer' || v.type === 'number');
	if (numeric)
		return {
			type: 'number',
			integer: numeric.type === 'integer',
			min: numeric.minimum,
			max: numeric.maximum,
		};
	return { type: 'string' };
}

function optionName(value) {
	if (/^\d/.test(value)) return value;
	return titleCase(value.replace(/-/g, '_'));
}

/** One n8n property for a query parameter, routed into the query string. */
function field(name, schema, { required, show }) {
	const k = kind(schema);
	const property = {
		displayName: titleCase(name),
		name: camel(name),
		type: k.type,
	};
	if (required) property.required = true;
	if (k.type === 'options') {
		property.options = k.values
			.map((value) => ({ name: optionName(value), value }))
			.sort((a, b) => a.name.localeCompare(b.name));
		property.default = schema.default ?? k.values[0];
	} else if (k.type === 'number') {
		const typeOptions = {};
		if (k.min !== undefined) typeOptions.minValue = k.min;
		if (k.max !== undefined) typeOptions.maxValue = k.max;
		if (!k.integer) typeOptions.numberPrecision = 6;
		if (Object.keys(typeOptions).length) property.typeOptions = typeOptions;
		property.default = schema.default ?? k.min ?? 0;
	} else if (k.type === 'boolean') {
		property.default =
			schema.default === true || schema.default === 'true' || schema.default === '1';
	} else {
		property.default = schema.default ?? '';
	}
	if (show) property.displayOptions = { show };
	property.description = html(schema.description ?? '');
	if (k.type === 'boolean' && !property.description.startsWith('Whether')) {
		throw new Error(
			`${name}: a boolean's description must start with "Whether" (add a TEXT_FIXES entry): ${property.description}`,
		);
	}
	property.routing = { send: { type: 'query', property: name } };
	return property;
}

function resourceFile(resource) {
	const show = (operation) => ({ resource: [resource.value], operation: [operation] });
	const operations = resource.tools
		.map((tool) => {
			const operation = {
				name: tool.operationName,
				value: tool.operation,
				action: tool.action,
				description: html(firstParagraph(tool.description)),
				routing: { request: { method: 'GET', url: tool.path } },
			};
			if (tool.list) {
				operation.routing.output = {
					postReceive: [
						{
							type: 'rootProperty',
							enabled: '={{ $parameter.splitResults }}',
							properties: { property: 'results' },
						},
					],
				};
			}
			return operation;
		})
		.sort((a, b) => a.name.localeCompare(b.name));

	const properties = [
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { resource: [resource.value] } },
			options: operations,
			default: operations[0].value,
		},
	];

	for (const tool of resource.tools) {
		const schema = tool.inputSchema;
		const required = new Set(schema.required);
		const entries = Object.entries(schema.properties);
		for (const [name, parameter] of entries.filter(([name]) => required.has(name))) {
			properties.push(field(name, parameter, { required: true, show: show(tool.operation) }));
		}
		const optional = entries.filter(([name]) => !required.has(name));
		if (optional.length) {
			properties.push({
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: show(tool.operation) },
				options: optional
					.map(([name, parameter]) => field(name, parameter, { required: false }))
					.sort((a, b) => a.displayName.localeCompare(b.displayName)),
			});
		}
		if (tool.list) {
			properties.push({
				displayName: 'Split Results Into Items',
				name: 'splitResults',
				type: 'boolean',
				default: true,
				displayOptions: { show: show(tool.operation) },
				description:
					'Whether to output one item per result. Turn off to get the whole response, with <code>next_cursor</code> for the next page.',
			});
		}
	}

	const tokens = resource.tools.some((tool) =>
		Object.keys(tool.inputSchema.properties).some((n) => n.endsWith('_token')),
	);
	return [
		'// Generated by scripts/generate.mjs from catalog.json. Do not edit by hand.',
		...(tokens
			? [
					'/* eslint-disable n8n-nodes-base/node-param-type-options-password-missing -- the *_token parameters are public page identifiers from URLs, not secrets */',
				]
			: []),
		'',
		"import type { INodeProperties } from 'n8n-workflow';",
		'',
		`export const ${resource.value}Description: INodeProperties[] = ${JSON.stringify(properties, null, '\t')};`,
		'',
	].join('\n');
}

const resources = new Map();
for (const tool of tools) {
	const [resourceName, dataName] = tool.title.split(/: (.+)/);
	const operationName = OPERATION_NAMES[tool.path] ?? `Get ${dataName}`;
	const value = camel(tool.api);
	if (!resources.has(value)) resources.set(value, { name: resourceName, value, tools: [] });
	resources.get(value).tools.push({
		...tool,
		operationName,
		operation: camel(operationName.toLowerCase()),
		action: actionFor(tool.path, operationName),
	});
}

for (const resource of resources.values()) {
	const values = resource.tools.map((tool) => tool.operation);
	const repeated = values.filter((value, i) => values.indexOf(value) !== i);
	if (repeated.length)
		throw new Error(`${resource.name} has two operations named ${repeated.join(', ')}`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const sorted = [...resources.values()].sort((a, b) => a.name.localeCompare(b.name));
for (const resource of sorted) {
	writeFileSync(join(OUT, `${resource.value}.ts`), resourceFile(resource));
}

const index = [
	'// Generated by scripts/generate.mjs from catalog.json. Do not edit by hand.',
	'/* eslint-disable n8n-nodes-base/node-param-resource-with-plural-option -- resources are product names, and "Google Maps" is one */',
	'',
	"import type { INodeProperties } from 'n8n-workflow';",
	...sorted.map((r) => `import { ${r.value}Description } from './${r.value}';`),
	'',
	`export const resourceProperty: INodeProperties = ${JSON.stringify(
		{
			displayName: 'Resource',
			name: 'resource',
			type: 'options',
			noDataExpression: true,
			options: sorted.map((r) => ({ name: r.name, value: r.value })),
			default: 'googleSearch',
		},
		null,
		'\t',
	)};`,
	'',
	'export const resourceProperties: INodeProperties[] = [',
	...sorted.map((r) => `\t...${r.value}Description,`),
	'];',
	'',
].join('\n');
writeFileSync(join(OUT, 'index.ts'), index);

console.log(`${tools.length} operations in ${sorted.length} resources`);

// The README's Operations list, between its operations markers.
const README = join(ROOT, 'README.md');
const list = sorted
	.map(
		(r) =>
			`- **${r.name}**: ${r.tools
				.map((t) => t.operationName)
				.sort()
				.join(', ')}`,
	)
	.join('\n');
const readme = readFileSync(README, 'utf8').replace(
	/<!-- operations:start -->[\s\S]*<!-- operations:end -->/,
	`<!-- operations:start -->\n${list}\n<!-- operations:end -->`,
);
writeFileSync(README, readme);
