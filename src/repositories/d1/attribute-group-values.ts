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
import { attributeGroupValues } from '@/models';
import type { AttributeGroupValueDBRead } from '@/types';

export async function getAttributeGroupValuesByGroupId(groupId: string, logger: Logger): Promise<AttributeGroupValueDBRead[]> {
	if (!validateUuid(groupId)) {
		throw new InvalidUUIDError(groupId, 'AttributeGroup');
	}
	logger.debug(`Fetching attribute group values for group ${groupId}`);
	let result: AttributeGroupValueDBRead[];
	try {
		result = await db
			.select()
			.from(attributeGroupValues)
			.where(and(eq(attributeGroupValues.attributeGroupId, groupId), isNull(attributeGroupValues.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching attribute group values for group ${groupId}`, { error: err });
		throw new DatabaseOperationError(`fetching attribute group values for group ${groupId}`, err);
	}
	logger.debug(`Fetched ${result.length} attribute group values for group ${groupId}`);
	return result;
}

export async function createAttributeGroupValue(
	groupId: string,
	valueId: string,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupValueDBRead> {
	logger.debug(`Adding value ${valueId} to attribute group ${groupId}`);
	let result: AttributeGroupValueDBRead;
	try {
		// Upsert: if a record (even soft-deleted) already exists for this valueId,
		// revive it under the new groupId rather than failing the unique constraint.
		const [row] = await db
			.insert(attributeGroupValues)
			.values({ attributeGroupId: groupId, valueId, createdBy: actingUserId })
			.onConflictDoUpdate({
				target: attributeGroupValues.valueId,
				set: {
					attributeGroupId: groupId,
					deletedAt: null,
					deletedBy: null,
					updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`,
					updatedBy: actingUserId,
				},
			})
			.returning();
		result = row;
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error adding value ${valueId} to attribute group ${groupId}`, { error: err });
		throw new DatabaseOperationError(`adding value ${valueId} to attribute group ${groupId}`, err);
	}
	logger.info(`Added value ${valueId} to attribute group ${groupId} (${result.id})`);
	return result;
}

export async function deleteAttributeGroupValue(
	id: string,
	actingUserId: string,
	logger: Logger,
): Promise<AttributeGroupValueDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'AttributeGroupValue');
	}
	logger.debug(`Deleting attribute group value ${id}`);
	let deleted: AttributeGroupValueDBRead[];
	try {
		deleted = await db
			.update(attributeGroupValues)
			.set({ deletedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, deletedBy: actingUserId })
			.where(eq(attributeGroupValues.id, id))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error deleting attribute group value ${id}`, { error: err });
		throw new DatabaseOperationError(`deleting attribute group value ${id}`, err);
	}

	if (deleted.length === 0) {
		logger.warn(`AttributeGroupValue ${id} not found when deleting`);
		throw new NoRecordFoundError('AttributeGroupValue');
	}
	if (deleted.length !== 1) {
		logger.warn(`Found ${deleted.length} attribute group values with id ${id} when deleting, expected 1`);
		throw new TooManyRecordsFoundError('AttributeGroupValue', deleted.length, 1);
	}

	logger.info(`Deleted attribute group value ${id}`);
	return deleted[0];
}
