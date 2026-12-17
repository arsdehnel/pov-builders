import {
	DatabaseOperationError,
	InvalidUUIDError,
	NoRecordFoundError,
	RepositoryError,
	TooManyRecordsFoundError,
} from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import { and, eq, isNull, sql } from 'drizzle-orm';
import db from '@/db';
import { attributeGroups } from '@/models';
import type { AttributeGroupDBRead, AttributeGroupInsert, ValueDBRead } from '@/types';

export type AttributeGroupWithDetails = AttributeGroupDBRead & {
	values: ValueDBRead[];
	snippets: Record<string, string>;
};

export async function getAttributeGroupsByTopicId(topicId: string, logger: Logger): Promise<AttributeGroupDBRead[]> {
	if (!validateUuid(topicId)) {
		throw new InvalidUUIDError(topicId, 'Topic');
	}
	logger.debug(`Fetching attribute groups for topic ${topicId}`);
	let result: AttributeGroupDBRead[];
	try {
		result = await db
			.select()
			.from(attributeGroups)
			.where(and(eq(attributeGroups.topicId, topicId), isNull(attributeGroups.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching attribute groups for topic ${topicId}`, { error: err });
		throw new DatabaseOperationError(`fetching attribute groups for topic ${topicId}`, err);
	}
	logger.debug(`Fetched ${result.length} attribute groups for topic ${topicId}`);
	return result;
}

export async function getAttributeGroupsWithDetailsByTopicId(
	topicId: string,
	logger: Logger,
): Promise<AttributeGroupWithDetails[]> {
	if (!validateUuid(topicId)) {
		throw new InvalidUUIDError(topicId, 'Topic');
	}
	logger.debug(`Fetching attribute groups with details for topic ${topicId}`);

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
		logger.error(`Error fetching attribute groups with details for topic ${topicId}`, { error: err });
		throw new DatabaseOperationError(`fetching attribute groups with details for topic ${topicId}`, err);
	}

	const result = rows
		.sort((a, b) => a.order - b.order)
		.map(({ attributeGroupValues, attributeGroupSnippets, ...group }) => ({
			...group,
			values: attributeGroupValues.map(agv => agv.value).sort((a, b) => a.order - b.order),
			snippets: Object.fromEntries(attributeGroupSnippets.map(s => [s.stanceId, s.text])),
		}));

	logger.debug(`Fetched ${result.length} attribute groups with details for topic ${topicId}`);
	return result;
}

export async function getAttributeGroupById(id: string, logger: Logger): Promise<AttributeGroupDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'AttributeGroup');
	}
	logger.debug(`Fetching attribute group ${id}`);
	let matched: AttributeGroupDBRead[];
	try {
		matched = await db
			.select()
			.from(attributeGroups)
			.where(and(eq(attributeGroups.id, id), isNull(attributeGroups.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching attribute group ${id}`, { error: err });
		throw new DatabaseOperationError(`fetching attribute group ${id}`, err);
	}

	if (matched.length === 0) {
		logger.warn(`AttributeGroup ${id} not found`);
		throw new NoRecordFoundError('AttributeGroup');
	}
	if (matched.length !== 1) {
		logger.warn(`Found ${matched.length} attribute groups with id ${id}, expected 1`);
		throw new TooManyRecordsFoundError('AttributeGroup', matched.length, 1);
	}

	return matched[0];
}

export async function createAttributeGroup(
	topicId: string,
	data: AttributeGroupInsert,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupDBRead> {
	logger.debug(`Creating attribute group ${data.slug} for topic ${topicId}`);
	let result: AttributeGroupDBRead;
	try {
		const [row] = await db
			.insert(attributeGroups)
			.values({ ...data, topicId, createdBy: actingUserId })
			.returning();
		result = row;
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error creating attribute group ${data.slug} for topic ${topicId}`, { error: err });
		throw new DatabaseOperationError(`creating attribute group ${data.slug} for topic ${topicId}`, err);
	}
	logger.info(`Created attribute group ${result.id}`);
	return result;
}

export async function updateAttributeGroup(
	id: string,
	data: Partial<AttributeGroupInsert>,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'AttributeGroup');
	}
	logger.debug(`Updating attribute group ${id}`);
	let updated: AttributeGroupDBRead[];
	try {
		updated = await db
			.update(attributeGroups)
			.set({ ...data, updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, updatedBy: actingUserId })
			.where(and(eq(attributeGroups.id, id), isNull(attributeGroups.deletedAt)))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error updating attribute group ${id}`, { error: err });
		throw new DatabaseOperationError(`updating attribute group ${id}`, err);
	}

	if (updated.length === 0) {
		logger.warn(`AttributeGroup ${id} not found when updating`);
		throw new NoRecordFoundError('AttributeGroup');
	}
	if (updated.length !== 1) {
		logger.warn(`Found ${updated.length} attribute groups with id ${id} when updating, expected 1`);
		throw new TooManyRecordsFoundError('AttributeGroup', updated.length, 1);
	}

	logger.info(`Updated attribute group ${id}`);
	return updated[0];
}

export async function deleteAttributeGroup(id: string, actingUserId: string, logger: Logger): Promise<AttributeGroupDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'AttributeGroup');
	}
	logger.debug(`Deleting attribute group ${id}`);
	let deleted: AttributeGroupDBRead[];
	try {
		deleted = await db
			.update(attributeGroups)
			.set({ deletedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, deletedBy: actingUserId })
			.where(eq(attributeGroups.id, id))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error deleting attribute group ${id}`, { error: err });
		throw new DatabaseOperationError(`deleting attribute group ${id}`, err);
	}

	if (deleted.length === 0) {
		logger.warn(`AttributeGroup ${id} not found when deleting`);
		throw new NoRecordFoundError('AttributeGroup');
	}
	if (deleted.length !== 1) {
		logger.warn(`Found ${deleted.length} attribute groups with id ${id} when deleting, expected 1`);
		throw new TooManyRecordsFoundError('AttributeGroup', deleted.length, 1);
	}

	logger.info(`Deleted attribute group ${id}`);
	return deleted[0];
}
