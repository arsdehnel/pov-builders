import {
	DatabaseOperationError,
	InvalidUUIDError,
	NoRecordFoundError,
	RepositoryError,
	TooManyRecordsFoundError,
} from '@arsdehnel/rwsdk-atp/errors';
import { createNoopLogger } from '@arsdehnel/rwsdk-atp/logger';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	makeAttributeGroupValueRow,
	makeSpyLogger,
	TEST_ATTRIBUTE_GROUP_ID,
	TEST_ATTRIBUTE_GROUP_VALUE_ID,
	TEST_ID_2,
	TEST_USER_ID,
	TEST_VALUE_ID,
} from './helpers';

const { selectFn, insertFn, updateFn } = vi.hoisted(() => ({
	selectFn: vi.fn(),
	insertFn: vi.fn(),
	updateFn: vi.fn(),
}));

vi.mock('@/db', () => ({
	default: {
		select: () => ({ from: () => ({ where: selectFn }) }),
		insert: () => ({ values: () => ({ returning: insertFn, onConflictDoUpdate: () => ({ returning: insertFn }) }) }),
		update: () => ({ set: () => ({ where: () => ({ returning: updateFn }) }) }),
	},
}));

import {
	createAttributeGroupValue,
	deleteAttributeGroupValue,
	getAttributeGroupValuesByGroupId,
} from '../attribute-group-values';

beforeEach(() => {
	selectFn.mockReset();
	insertFn.mockReset();
	updateFn.mockReset();
});

// ─── getAttributeGroupValuesByGroupId ────────────────────────────────────────

describe('getAttributeGroupValuesByGroupId', () => {
	it('throws InvalidUUIDError for a non-UUID groupId without touching the DB', async () => {
		await expect(getAttributeGroupValuesByGroupId('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns value memberships for a valid groupId', async () => {
		const row = makeAttributeGroupValueRow();
		selectFn.mockResolvedValue([row]);
		expect(await getAttributeGroupValuesByGroupId(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).toEqual([row]);
	});

	it('returns an empty array when the group has no values', async () => {
		selectFn.mockResolvedValue([]);
		expect(await getAttributeGroupValuesByGroupId(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).toEqual([]);
	});

	it('calls logger.debug', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await getAttributeGroupValuesByGroupId(TEST_ATTRIBUTE_GROUP_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupValuesByGroupId(TEST_ATTRIBUTE_GROUP_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getAttributeGroupValuesByGroupId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupValuesByGroupId(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).rejects.toBeInstanceOf(
			RepositoryError,
		);
	});
});

// ─── createAttributeGroupValue ───────────────────────────────────────────────

describe('createAttributeGroupValue', () => {
	it('returns the inserted membership row', async () => {
		const row = makeAttributeGroupValueRow();
		insertFn.mockResolvedValue([row]);
		expect(await createAttributeGroupValue(TEST_ATTRIBUTE_GROUP_ID, TEST_VALUE_ID, TEST_USER_ID, createNoopLogger())).toEqual(
			row,
		);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertFn.mockResolvedValue([makeAttributeGroupValueRow()]);
		await createAttributeGroupValue(TEST_ATTRIBUTE_GROUP_ID, TEST_VALUE_ID, TEST_USER_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws (e.g. value already in a group)', async () => {
		const logger = makeSpyLogger();
		insertFn.mockRejectedValue(new Error('UNIQUE constraint failed: attribute_group_values.value_id'));
		await expect(createAttributeGroupValue(TEST_ATTRIBUTE_GROUP_ID, TEST_VALUE_ID, TEST_USER_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});
});

// ─── deleteAttributeGroupValue ───────────────────────────────────────────────

describe('deleteAttributeGroupValue', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(deleteAttributeGroupValue('bad-id', TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the soft-deleted membership row', async () => {
		const row = makeAttributeGroupValueRow({ deletedAt: '2024-06-01T00:00:00Z' });
		updateFn.mockResolvedValue([row]);
		expect(await deleteAttributeGroupValue(TEST_ATTRIBUTE_GROUP_VALUE_ID, TEST_USER_ID, createNoopLogger())).toEqual(row);
	});

	it('throws NoRecordFoundError when the membership does not exist', async () => {
		updateFn.mockResolvedValue([]);
		await expect(
			deleteAttributeGroupValue(TEST_ATTRIBUTE_GROUP_VALUE_ID, TEST_USER_ID, createNoopLogger()),
		).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws TooManyRecordsFoundError when multiple rows are returned', async () => {
		updateFn.mockResolvedValue([makeAttributeGroupValueRow(), makeAttributeGroupValueRow({ id: TEST_ID_2 })]);
		await expect(
			deleteAttributeGroupValue(TEST_ATTRIBUTE_GROUP_VALUE_ID, TEST_USER_ID, createNoopLogger()),
		).rejects.toBeInstanceOf(TooManyRecordsFoundError);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		updateFn.mockResolvedValue([]);
		await expect(deleteAttributeGroupValue(TEST_ATTRIBUTE_GROUP_VALUE_ID, TEST_USER_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(deleteAttributeGroupValue(TEST_ATTRIBUTE_GROUP_VALUE_ID, TEST_USER_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});
});
