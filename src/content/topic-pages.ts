// biome-ignore lint/suspicious/noExplicitAny: MDX component registry holds components with varying prop shapes
type AnyComponent = React.ComponentType<any>;

interface TopicIndexModule {
	default: React.ComponentType<{ components?: Record<string, AnyComponent> }>;
	frontmatter: { title: string; description?: string };
}

// Glob relative to this file: src/content/ → ../../ → project root → content/topics/*/index.mdx
const topicIndexModules = import.meta.glob<TopicIndexModule>('../../content/topics/*/index.mdx', { eager: true });

export function getTopicIndexComponent(
	subdomain: string,
): React.ComponentType<{ components?: Record<string, AnyComponent> }> | null {
	const key = `../../content/topics/${subdomain}/index.mdx`;
	return topicIndexModules[key]?.default ?? null;
}
