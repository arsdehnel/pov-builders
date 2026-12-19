import { existsSync, readFileSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk-template';
import matter from 'gray-matter';

class SyncError extends Error {
	public code: number | undefined;
	public data: Record<string, string[]> | undefined;

	constructor(code: number, message: string, data: Record<string, string[]>) {
		super();
		this.code = code;
		this.data = data;
		this.message = message;
	}
}

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const CONTENT_DIR = join(__dirname, '..', 'content', 'topics');

// Load an environment-specific .env file if --env <name> is passed.
// Must run before reading process.env constants below.
const envFlagIndex = process.argv.indexOf('--env');
if (envFlagIndex !== -1) {
	const envName = process.argv[envFlagIndex + 1];
	if (!envName || envName.startsWith('-')) {
		console.error('Error: --env requires an environment name (e.g., --env docker)');
		process.exit(1);
	}
	const envFile = join(__dirname, '..', `.env.${envName}.local`);
	if (!existsSync(envFile)) {
		console.error(`Error: env file not found: ${envFile}`);
		process.exit(1);
	}
	for (const line of readFileSync(envFile, 'utf-8').split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq === -1) continue;
		const key = trimmed.slice(0, eq).trim();
		let val = trimmed.slice(eq + 1).trim();
		if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
			val = val.slice(1, -1);
		}
		process.env[key] = val;
	}
	console.log(chalk`📂 Loaded {yellow ${envFile}}`);
}

const POV_BUILDERS_API_HOST = process.env.POV_BUILDERS_API_HOST ?? 'http://localhost:5173';
const POV_BUILDERS_API_KEY = process.env.POV_BUILDERS_API_KEY;

if (!POV_BUILDERS_API_KEY) {
	console.error('Error: API_KEY environment variable is required');
	process.exit(1);
}

interface ApiResponse<T> {
	data: T;
}

interface Topic {
	id: string;
	subdomain: string;
	title: string;
	description: string | null;
}

interface Stance {
	id: string;
	topicId: string;
	slug: string;
	label: string;
	order: number;
}

interface Value {
	id: string;
	topicId: string;
	slug: string;
	label: string;
	description: string;
	order: number;
}

interface Scenario {
	id: string;
	valueId: string;
	title: string;
	text: string;
	order: number;
}

interface ScenarioChoice {
	id: string;
	scenarioId: string;
	stanceId: string;
	text: string;
	order: number;
}

interface AttributeGroup {
	id: string;
	topicId: string;
	slug: string;
	name: string;
	order: number;
}

interface AttributeGroupValue {
	id: string;
	attributeGroupId: string;
	valueId: string;
}

interface AttributeGroupSnippet {
	id: string;
	attributeGroupId: string;
	stanceId: string;
	text: string;
}

function toTitleCase(str: string): string {
	return str
		.split('-')
		.map(word => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}

async function apiRequest<T>(method: string, path: string, body?: unknown): Promise<T> {
	const res = await fetch(`${POV_BUILDERS_API_HOST}/api${path}`, {
		method,
		headers: {
			Authorization: `Bearer ${POV_BUILDERS_API_KEY}`,
			'Content-Type': 'application/json',
		},
		body: body !== undefined ? JSON.stringify(body) : undefined,
	});

	if (!res.ok) {
		const text = await res.text();
		throw new SyncError(res.status, `API ${method} ${path} failed (${res.status})`, JSON.parse(text));
	}

	const data = (await res.json()) as ApiResponse<T>;
	return data.data;
}

async function readTopicIndex(topicDir: string): Promise<{ title?: string; description?: string }> {
	const indexPath = join(topicDir, 'index.mdx');
	try {
		const content = await readFile(indexPath, 'utf-8');
		return matter(content).data as { title?: string; description?: string };
	} catch {
		return {};
	}
}

async function syncValues(topic: Topic, topicDir: string): Promise<void> {
	console.log(chalk`\n  👉 Starting values sync from {yellow ${topicDir}}`);
	const valuesDir = join(topicDir, 'values');
	let filenames: string[];
	try {
		filenames = (await readdir(valuesDir)).filter(f => f.endsWith('.mdx'));
	} catch {
		filenames = [];
	}

	const existing = await apiRequest<Value[]>('GET', `/topics/${topic.id}/values`);
	const existingBySlug = new Map(existing.map(v => [v.slug, v]));
	const contentSlugs = new Set<string>();

	for (const filename of filenames) {
		const slug = basename(filename, '.mdx');
		console.log(chalk`\n    👉 Processing value slug {yellow ${slug}}`);
		contentSlugs.add(slug);

		const content = await readFile(join(valuesDir, filename), 'utf-8');
		const fm = matter(content).data;

		if (!fm.description) {
			throw new Error(`Missing description frontmatter in ${join(valuesDir, filename)}`);
		}

		const payload = {
			slug,
			label: String(fm.title),
			description: String(fm.description),
			order: Number(fm.order),
		};

		const current = existingBySlug.get(slug);
		if (current) {
			await apiRequest('PUT', `/topics/${topic.id}/values/${current.id}`, payload);
			console.log(chalk`      ✅ Updated value: ${slug}`);
		} else {
			await apiRequest('POST', `/topics/${topic.id}/values`, payload);
			console.log(chalk`     ✅ Created value: ${slug}`);
		}
	}

	for (const value of existing) {
		if (!contentSlugs.has(value.slug)) {
			await apiRequest('DELETE', `/topics/${topic.id}/values/${value.id}`);
			console.log(chalk`      ✅ Deleted value: ${value.slug}`);
		}
	}
}

async function syncStances(topic: Topic, topicDir: string): Promise<void> {
	console.log(chalk`\n  👉 Starting stances sync from {yellow ${topicDir}}`);
	const stancesDir = join(topicDir, 'stances');
	let filenames: string[];
	try {
		filenames = (await readdir(stancesDir)).filter(f => f.endsWith('.mdx'));
	} catch {
		filenames = [];
	}

	const existing = await apiRequest<Stance[]>('GET', `/topics/${topic.id}/stances`);
	const existingBySlug = new Map(existing.map(s => [s.slug, s]));
	const contentSlugs = new Set<string>();

	for (const filename of filenames) {
		const slug = basename(filename, '.mdx');
		console.log(chalk`\n    👉 Processing stance slug {yellow ${slug}}`);
		contentSlugs.add(slug);

		const content = await readFile(join(stancesDir, filename), 'utf-8');
		const fm = matter(content).data;

		const payload = {
			slug,
			label: String(fm.title),
			order: Number(fm.order),
			icon: String(fm.icon),
			color: String(fm.color),
			description: String(fm.description),
			example: String(fm.example),
			characterName: String(fm.characterName),
			characterTagline: String(fm.characterTagline),
			characterBio: String(fm.characterBio),
		};

		const current = existingBySlug.get(slug);
		if (current) {
			await apiRequest('PUT', `/topics/${topic.id}/stances/${current.id}`, payload);
			console.log(chalk`      ✅ Updated stance: ${slug}`);
		} else {
			await apiRequest('POST', `/topics/${topic.id}/stances`, payload);
			console.log(chalk`     ✅ Created stance: ${slug}`);
		}
	}

	for (const stance of existing) {
		if (!contentSlugs.has(stance.slug)) {
			await apiRequest('DELETE', `/topics/${topic.id}/stances/${stance.id}`);
			console.log(chalk`      ✅ Deleted stance: ${stance.slug}`);
		}
	}
}

async function syncScenarioChoices(
	topicId: string,
	scenarioId: string,
	mdxChoices: Array<{ text: string; stanceSlug: string }>,
	stanceBySlug: Map<string, Stance>,
	filename: string,
): Promise<void> {
	const existing = await apiRequest<ScenarioChoice[]>('GET', `/topics/${topicId}/scenarios/${scenarioId}/choices`);
	const existingByStanceId = new Map(existing.map(c => [c.stanceId, c]));
	const contentStanceIds = new Set<string>();

	for (let i = 0; i < mdxChoices.length; i++) {
		const mdxChoice = mdxChoices[i];
		const stance = stanceBySlug.get(mdxChoice.stanceSlug);
		if (!stance) {
			throw new Error(`Unknown stanceSlug "${mdxChoice.stanceSlug}" in ${filename}`);
		}
		contentStanceIds.add(stance.id);

		const payload = {
			stanceId: stance.id,
			text: mdxChoice.text,
			order: i,
		};

		const current = existingByStanceId.get(stance.id);
		if (current) {
			await apiRequest('PUT', `/topics/${topicId}/scenarios/${scenarioId}/choices/${current.id}`, payload);
			console.log(chalk`          ✅ Updated choice: ${mdxChoice.stanceSlug}`);
		} else {
			await apiRequest('POST', `/topics/${topicId}/scenarios/${scenarioId}/choices`, payload);
			console.log(chalk`         ✅ Created choice: ${mdxChoice.stanceSlug}`);
		}
	}

	for (const choice of existing) {
		if (!contentStanceIds.has(choice.stanceId)) {
			await apiRequest('DELETE', `/topics/${topicId}/scenarios/${scenarioId}/choices/${choice.id}`);
			console.log(chalk`          ✅ Deleted choice: ${choice.id}`);
		}
	}
}

async function syncScenarios(topic: Topic, topicDir: string): Promise<void> {
	console.log(chalk`\n  👉 Starting scenarios sync from {yellow ${topicDir}}`);
	const scenariosDir = join(topicDir, 'scenarios');
	let filenames: string[];
	try {
		filenames = (await readdir(scenariosDir)).filter(f => f.endsWith('.mdx')).sort();
	} catch {
		filenames = [];
	}

	if (filenames.length === 0) {
		console.log(chalk`      ℹ️  No scenario files found`);
		return;
	}

	const [existingScenarios, values, stances] = await Promise.all([
		apiRequest<Scenario[]>('GET', `/topics/${topic.id}/scenarios`),
		apiRequest<Value[]>('GET', `/topics/${topic.id}/values`),
		apiRequest<Stance[]>('GET', `/topics/${topic.id}/stances`),
	]);

	const valueBySlug = new Map(values.map(v => [v.slug, v]));
	const stanceBySlug = new Map(stances.map(s => [s.slug, s]));

	// Key: `${valueId ?? 'null'}:${order}` — stable natural key for a scenario
	const existingByKey = new Map(existingScenarios.map(s => [`${s.valueId ?? 'null'}:${s.order}`, s]));
	const contentKeys = new Set<string>();

	for (const filename of filenames) {
		console.log(chalk`\n    👉 Processing scenario {yellow ${filename}}`);
		const content = await readFile(join(scenariosDir, filename), 'utf-8');
		const fm = matter(content).data as {
			valueSlug: string;
			order: number;
			title: string;
			text: string;
			choices: Array<{ text: string; stanceSlug: string }>;
		};

		if (!fm.valueSlug) {
			throw new Error(`Missing valueSlug in ${filename}`);
		}
		const value = valueBySlug.get(fm.valueSlug);
		if (!value) {
			throw new Error(`Unknown valueSlug "${fm.valueSlug}" in ${filename}`);
		}
		const valueId = value.id;

		const key = `${valueId}:${fm.order}`;
		contentKeys.add(key);

		const payload = {
			title: fm.title,
			text: fm.text.trim(),
			order: fm.order,
			valueId,
		};

		let scenario: Scenario;
		const current = existingByKey.get(key);
		if (current) {
			scenario = await apiRequest<Scenario>('PUT', `/topics/${topic.id}/scenarios/${current.id}`, payload);
			console.log(chalk`      ✅ Updated scenario: ${filename}`);
		} else {
			scenario = await apiRequest<Scenario>('POST', `/topics/${topic.id}/scenarios`, payload);
			console.log(chalk`     ✅ Created scenario: ${filename}`);
		}

		if (fm.choices?.length) {
			await syncScenarioChoices(topic.id, scenario.id, fm.choices, stanceBySlug, filename);
		}
	}

	for (const scenario of existingScenarios) {
		const key = `${scenario.valueId}:${scenario.order}`;
		if (!contentKeys.has(key)) {
			await apiRequest('DELETE', `/topics/${topic.id}/scenarios/${scenario.id}`);
			console.log(chalk`      ✅ Deleted scenario: ${scenario.id}`);
		}
	}
}

async function syncAttributeGroupValues(
	topicId: string,
	groupId: string,
	valueSlugList: string[],
	valueBySlug: Map<string, Value>,
	filename: string,
): Promise<void> {
	const existing = await apiRequest<AttributeGroupValue[]>('GET', `/topics/${topicId}/attribute-groups/${groupId}/values`);
	const existingByValueId = new Map(existing.map(agv => [agv.valueId, agv]));
	const contentValueIds = new Set<string>();

	for (const valueSlug of valueSlugList) {
		const value = valueBySlug.get(valueSlug);
		if (!value) throw new Error(`Unknown valueSlug "${valueSlug}" in ${filename}`);
		contentValueIds.add(value.id);
		if (!existingByValueId.has(value.id)) {
			await apiRequest('POST', `/topics/${topicId}/attribute-groups/${groupId}/values`, { valueId: value.id });
			console.log(chalk`          ✅ Added value: ${valueSlug}`);
		}
	}

	for (const agv of existing) {
		if (!contentValueIds.has(agv.valueId)) {
			await apiRequest('DELETE', `/topics/${topicId}/attribute-groups/${groupId}/values/${agv.id}`);
			console.log(chalk`          ✅ Removed value: ${agv.valueId}`);
		}
	}
}

async function syncAttributeGroupSnippets(
	topicId: string,
	groupId: string,
	mdxSnippets: Record<string, string>,
	stanceBySlug: Map<string, Stance>,
	filename: string,
): Promise<void> {
	const existing = await apiRequest<AttributeGroupSnippet[]>('GET', `/topics/${topicId}/attribute-groups/${groupId}/snippets`);
	const existingByStanceId = new Map(existing.map(s => [s.stanceId, s]));
	const contentStanceIds = new Set<string>();

	for (const [stanceSlug, text] of Object.entries(mdxSnippets)) {
		const stance = stanceBySlug.get(stanceSlug);
		if (!stance) throw new Error(`Unknown stanceSlug "${stanceSlug}" in ${filename}`);
		contentStanceIds.add(stance.id);

		const current = existingByStanceId.get(stance.id);
		if (current) {
			await apiRequest('PUT', `/topics/${topicId}/attribute-groups/${groupId}/snippets/${current.id}`, { text });
			console.log(chalk`          ✅ Updated snippet: ${stanceSlug}`);
		} else {
			await apiRequest('POST', `/topics/${topicId}/attribute-groups/${groupId}/snippets`, {
				stanceId: stance.id,
				text,
			});
			console.log(chalk`          ✅ Created snippet: ${stanceSlug}`);
		}
	}

	for (const snippet of existing) {
		if (!contentStanceIds.has(snippet.stanceId)) {
			await apiRequest('DELETE', `/topics/${topicId}/attribute-groups/${groupId}/snippets/${snippet.id}`);
			console.log(chalk`          ✅ Deleted snippet: ${snippet.id}`);
		}
	}
}

async function syncAttributeGroups(topic: Topic, topicDir: string): Promise<void> {
	console.log(chalk`\n  👉 Starting attribute groups sync from {yellow ${topicDir}}`);
	const attributeGroupsDir = join(topicDir, 'attribute-groups');
	let filenames: string[];
	try {
		filenames = (await readdir(attributeGroupsDir)).filter(f => f.endsWith('.mdx')).sort();
	} catch {
		filenames = [];
	}

	if (filenames.length === 0) {
		console.log(chalk`      ℹ️  No attribute group files found`);
		return;
	}

	const [existingGroups, values, stances] = await Promise.all([
		apiRequest<AttributeGroup[]>('GET', `/topics/${topic.id}/attribute-groups`),
		apiRequest<Value[]>('GET', `/topics/${topic.id}/values`),
		apiRequest<Stance[]>('GET', `/topics/${topic.id}/stances`),
	]);

	// Clear all attribute-group-values for this topic before re-syncing.
	// The unique constraint on valueId means moving a value to a different group
	// would otherwise fail if the destination group is processed before the source.
	console.log(chalk`\n    🧹 Clearing attribute group values for topic`);
	for (const group of existingGroups) {
		const agvs = await apiRequest<AttributeGroupValue[]>('GET', `/topics/${topic.id}/attribute-groups/${group.id}/values`);
		for (const agv of agvs) {
			await apiRequest('DELETE', `/topics/${topic.id}/attribute-groups/${group.id}/values/${agv.id}`);
		}
	}

	const existingBySlug = new Map(existingGroups.map(g => [g.slug, g]));
	const valueBySlug = new Map(values.map(v => [v.slug, v]));
	const stanceBySlug = new Map(stances.map(s => [s.slug, s]));
	const contentSlugs = new Set<string>();

	for (const filename of filenames) {
		const slug = basename(filename, '.mdx');
		console.log(chalk`\n    👉 Processing attribute group {yellow ${slug}}`);
		contentSlugs.add(slug);

		const content = await readFile(join(attributeGroupsDir, filename), 'utf-8');
		const fm = matter(content).data as {
			name: string;
			order: number;
			values?: string[];
			snippets?: Record<string, string>;
		};

		const payload = { slug, name: fm.name, order: fm.order };

		let group: AttributeGroup;
		const current = existingBySlug.get(slug);
		if (current) {
			group = await apiRequest<AttributeGroup>('PUT', `/topics/${topic.id}/attribute-groups/${current.id}`, payload);
			console.log(chalk`      ✅ Updated attribute group: ${slug}`);
		} else {
			group = await apiRequest<AttributeGroup>('POST', `/topics/${topic.id}/attribute-groups`, payload);
			console.log(chalk`      ✅ Created attribute group: ${slug}`);
		}

		if (fm.values?.length) {
			await syncAttributeGroupValues(topic.id, group.id, fm.values, valueBySlug, filename);
		}

		if (fm.snippets && Object.keys(fm.snippets).length > 0) {
			await syncAttributeGroupSnippets(topic.id, group.id, fm.snippets, stanceBySlug, filename);
		}
	}

	for (const group of existingGroups) {
		if (!contentSlugs.has(group.slug)) {
			await apiRequest('DELETE', `/topics/${topic.id}/attribute-groups/${group.id}`);
			console.log(chalk`      ✅ Deleted attribute group: ${group.slug}`);
		}
	}
}

async function main(): Promise<void> {
	console.log(chalk`\n📖 Readings local topics from {yellow ${CONTENT_DIR}}`);
	const entries = await readdir(CONTENT_DIR, { withFileTypes: true });
	const topicDirs = entries.filter(e => e.isDirectory()).map(e => e.name);
	const contentSubdomains = new Set(topicDirs);

	const existingTopics = await apiRequest<Topic[]>('GET', '/topics');
	const topicsBySubdomain = new Map(existingTopics.map(t => [t.subdomain, t]));

	for (const subdomain of topicDirs) {
		console.log(chalk`\n👉 Starting topic {yellow ${subdomain}}`);

		const { title: indexTitle, description: indexDescription } = await readTopicIndex(join(CONTENT_DIR, subdomain));
		const title = indexTitle ?? toTitleCase(subdomain);
		const description = indexDescription ?? null;

		let topic = topicsBySubdomain.get(subdomain);
		if (!topic) {
			topic = await apiRequest<Topic>('POST', '/topics', {
				subdomain,
				title,
				description,
			});
			topicsBySubdomain.set(subdomain, topic);
			console.log(chalk`  ✅ Created topic (${topic.id})`);
		} else {
			// resaving so we re-sync the ATP
			topic = await apiRequest<Topic>('PUT', `/topics/${topic.id}`, {
				subdomain,
				title,
				description,
			});
			console.log(chalk`  ✅ Found topic (${topic.id})`);
		}

		await syncValues(topic, join(CONTENT_DIR, subdomain));
		await syncStances(topic, join(CONTENT_DIR, subdomain));
		await syncScenarios(topic, join(CONTENT_DIR, subdomain));
		await syncAttributeGroups(topic, join(CONTENT_DIR, subdomain));
	}

	for (const [subdomain, topic] of topicsBySubdomain) {
		if (!contentSubdomains.has(subdomain)) {
			await apiRequest('DELETE', `/topics/${topic.id}`);
			console.log(`Deleted topic: ${subdomain}`);
		}
	}
}

main()
	.then(() => console.log('\nSync complete'))
	.catch(err => {
		console.log(err);
		if (err.data) {
			console.error(chalk`\n🚨 Sync failed {red ${err.message}}:\n${JSON.stringify(err.data, null, 4)}`);
		} else {
			console.error(chalk`\n🚨 Sync failed {red ${err instanceof Error ? err.message : err}}`);
		}
		process.exit(1);
	});
