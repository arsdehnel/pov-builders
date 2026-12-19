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
import { attributeGroupSnippets } from '@/models';
import type { AttributeGroupSnippetDBRead } from '@/types';

export async function getAttributeGroupSnippetsByGroupId(
	groupId: string,
	logger: Logger,
): Promise<AttributeGroupSnippetDBRead[]> {
	if (!validateUuid(groupId)) {
		throw new InvalidUUIDError(groupId, 'AttributeGroup');
	}
	logger.debug(`Fetching attribute group snippets for group ${groupId}`);
	let result: AttributeGroupSnippetDBRead[];
	try {
		result = await db
			.select()
			.from(attributeGroupSnippets)
			.where(and(eq(attributeGroupSnippets.attributeGroupId, groupId), isNull(attributeGroupSnippets.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching attribute group snippets for group ${groupId}`, { error: err });
		throw new DatabaseOperationError(`fetching attribute group snippets for group ${groupId}`, err);
	}
	logger.debug(`Fetched ${result.length} attribute group snippets for group ${groupId}`);
	return result;
}

export async function createAttributeGroupSnippet(
	groupId: string,
	stanceId: string,
	text: string,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupSnippetDBRead> {
	logger.debug(`Creating snippet for attribute group ${groupId} and stance ${stanceId}`);
	let result: AttributeGroupSnippetDBRead;
	try {
		const [row] = await db
			.insert(attributeGroupSnippets)
			.values({ attributeGroupId: groupId, stanceId, text, createdBy: actingUserId })
			.returning();
		result = row;
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error creating snippet for attribute group ${groupId} and stance ${stanceId}`, { error: err });
		throw new DatabaseOperationError(`creating snippet for attribute group ${groupId} and stance ${stanceId}`, err);
	}
	logger.info(`Created attribute group snippet ${result.id}`);
	return result;
}

export async function updateAttributeGroupSnippet(
	id: string,
	text: string,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupSnippetDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'AttributeGroupSnippet');
	}
	logger.debug(`Updating attribute group snippet ${id}`);
	let updated: AttributeGroupSnippetDBRead[];
	try {
		updated = await db
			.update(attributeGroupSnippets)
			.set({ text, updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, updatedBy: actingUserId })
			.where(and(eq(attributeGroupSnippets.id, id), isNull(attributeGroupSnippets.deletedAt)))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error updating attribute group snippet ${id}`, { error: err });
		throw new DatabaseOperationError(`updating attribute group snippet ${id}`, err);
	}

	if (updated.length === 0) {
		logger.warn(`AttributeGroupSnippet ${id} not found when updating`);
		throw new NoRecordFoundError('AttributeGroupSnippet');
	}
	if (updated.length !== 1) {
		logger.warn(`Found ${updated.length} attribute group snippets with id ${id} when updating, expected 1`);
		throw new TooManyRecordsFoundError('AttributeGroupSnippet', updated.length, 1);
	}

	logger.info(`Updated attribute group snippet ${id}`);
	return updated[0];
}

export async function deleteAttributeGroupSnippet(
	id: string,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupSnippetDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'AttributeGroupSnippet');
	}
	logger.debug(`Deleting attribute group snippet ${id}`);
	let deleted: AttributeGroupSnippetDBRead[];
	try {
		deleted = await db
			.update(attributeGroupSnippets)
			.set({ deletedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, deletedBy: actingUserId })
			.where(eq(attributeGroupSnippets.id, id))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error deleting attribute group snippet ${id}`, { error: err });
		throw new DatabaseOperationError(`deleting attribute group snippet ${id}`, err);
	}

	if (deleted.length === 0) {
		logger.warn(`AttributeGroupSnippet ${id} not found when deleting`);
		throw new NoRecordFoundError('AttributeGroupSnippet');
	}
	if (deleted.length !== 1) {
		logger.warn(`Found ${deleted.length} attribute group snippets with id ${id} when deleting, expected 1`);
		throw new TooManyRecordsFoundError('AttributeGroupSnippet', deleted.length, 1);
	}

	logger.info(`Deleted attribute group snippet ${id}`);
	return deleted[0];
}
