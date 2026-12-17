import { DatabaseOperationError, InvalidUUIDError, RepositoryError } from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import db from '@/db';
import type { AttributeGroupDBRead, ValueDBRead } from '@/types';

export type AttributeGroupWithDetails = AttributeGroupDBRead & {
	values: ValueDBRead[];
	snippets: Record<string, string>;
};

export async function getAttributeGroupsByTopicId(topicId: string, logger: Logger): Promise<AttributeGroupWithDetails[]> {
	if (!validateUuid(topicId)) {
		throw new InvalidUUIDError(topicId, 'Topic');
	}
	logger.debug(`Fetching attribute groups for topic ${topicId}`);

	let rows: Awaited<
		ReturnType<
			typeof db.query.attributeGroups.findMany<{
				with: {
					attributeGroupValues: { with: { value: true } };
					attributeGroupSnippets: true;
				};
			}>
		>
	>;

	try {
		rows = await db.query.attributeGroups.findMany({
			where: { topicId },
			with: {
				attributeGroupValues: {
					with: { value: true },
				},
				attributeGroupSnippets: true,
			},
		});
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching attribute groups for topic ${topicId}`, { error: err });
		throw new DatabaseOperationError(`fetching attribute groups for topic ${topicId}`, err);
	}

	const result = rows
		.sort((a, b) => a.order - b.order)
		.map(({ attributeGroupValues, attributeGroupSnippets, ...group }) => ({
			...group,
			values: attributeGroupValues.map(agv => agv.value).sort((a, b) => a.order - b.order),
			snippets: Object.fromEntries(attributeGroupSnippets.map(s => [s.stanceId, s.text])),
		}));

	logger.debug(`Fetched ${result.length} attribute groups for topic ${topicId}`);
	return result;
}
