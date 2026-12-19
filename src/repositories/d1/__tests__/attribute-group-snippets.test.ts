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
	makeAttributeGroupSnippetRow,
	makeSpyLogger,
	TEST_ATTRIBUTE_GROUP_ID,
	TEST_ATTRIBUTE_GROUP_SNIPPET_ID,
	TEST_ID_2,
	TEST_STANCE_ID,
	TEST_USER_ID,
} from './helpers';

const { selectFn, insertFn, updateFn } = vi.hoisted(() => ({
	selectFn: vi.fn(),
	insertFn: vi.fn(),
	updateFn: vi.fn(),
}));

vi.mock('@/db', () => ({
	default: {
		select: () => ({ from: () => ({ where: selectFn }) }),
		insert: () => ({ values: () => ({ returning: insertFn }) }),
		update: () => ({ set: () => ({ where: () => ({ returning: updateFn }) }) }),
	},
}));

import {
	createAttributeGroupSnippet,
	deleteAttributeGroupSnippet,
	getAttributeGroupSnippetsByGroupId,
	updateAttributeGroupSnippet,
} from '../attribute-group-snippets';

beforeEach(() => {
	selectFn.mockReset();
	insertFn.mockReset();
	updateFn.mockReset();
});

// ─── getAttributeGroupSnippetsByGroupId ──────────────────────────────────────

describe('getAttributeGroupSnippetsByGroupId', () => {
	it('throws InvalidUUIDError for a non-UUID groupId without touching the DB', async () => {
		await expect(getAttributeGroupSnippetsByGroupId('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns snippets for a valid groupId', async () => {
		const snippet = makeAttributeGroupSnippetRow();
		selectFn.mockResolvedValue([snippet]);
		expect(await getAttributeGroupSnippetsByGroupId(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).toEqual([snippet]);
	});

	it('returns an empty array when the group has no snippets', async () => {
		selectFn.mockResolvedValue([]);
		expect(await getAttributeGroupSnippetsByGroupId(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).toEqual([]);
	});

	it('calls logger.debug', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await getAttributeGroupSnippetsByGroupId(TEST_ATTRIBUTE_GROUP_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupSnippetsByGroupId(TEST_ATTRIBUTE_GROUP_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getAttributeGroupSnippetsByGroupId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupSnippetsByGroupId(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).rejects.toBeInstanceOf(
			RepositoryError,
		);
	});
});

// ─── createAttributeGroupSnippet ─────────────────────────────────────────────

describe('createAttributeGroupSnippet', () => {
	it('returns the inserted snippet', async () => {
		const snippet = makeAttributeGroupSnippetRow();
		insertFn.mockResolvedValue([snippet]);
		expect(
			await createAttributeGroupSnippet(
				TEST_ATTRIBUTE_GROUP_ID,
				TEST_STANCE_ID,
				'A test snippet',
				TEST_USER_ID,
				createNoopLogger(),
			),
		).toEqual(snippet);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertFn.mockResolvedValue([makeAttributeGroupSnippetRow()]);
		await createAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_ID, TEST_STANCE_ID, 'text', TEST_USER_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws (e.g. duplicate group+stance)', async () => {
		const logger = makeSpyLogger();
		insertFn.mockRejectedValue(
			new Error('UNIQUE constraint failed: attribute_group_snippets.attribute_group_id, attribute_group_snippets.stance_id'),
		);
		await expect(
			createAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_ID, TEST_STANCE_ID, 'text', TEST_USER_ID, logger),
		).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

// ─── updateAttributeGroupSnippet ─────────────────────────────────────────────

describe('updateAttributeGroupSnippet', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(updateAttributeGroupSnippet('bad-id', 'new text', TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(
			InvalidUUIDError,
		);
	});

	it('returns the updated snippet', async () => {
		const snippet = makeAttributeGroupSnippetRow({ text: 'Updated text' });
		updateFn.mockResolvedValue([snippet]);
		expect(
			await updateAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, 'Updated text', TEST_USER_ID, createNoopLogger()),
		).toEqual(snippet);
	});

	it('throws NoRecordFoundError when no rows are updated', async () => {
		updateFn.mockResolvedValue([]);
		await expect(
			updateAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, 'text', TEST_USER_ID, createNoopLogger()),
		).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws TooManyRecordsFoundError when multiple rows are returned', async () => {
		updateFn.mockResolvedValue([makeAttributeGroupSnippetRow(), makeAttributeGroupSnippetRow({ id: TEST_ID_2 })]);
		await expect(
			updateAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, 'text', TEST_USER_ID, createNoopLogger()),
		).rejects.toBeInstanceOf(TooManyRecordsFoundError);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		updateFn.mockResolvedValue([]);
		await expect(updateAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, 'text', TEST_USER_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(
			updateAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, 'text', TEST_USER_ID, logger),
		).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

// ─── deleteAttributeGroupSnippet ─────────────────────────────────────────────

describe('deleteAttributeGroupSnippet', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(deleteAttributeGroupSnippet('bad-id', TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(
			InvalidUUIDError,
		);
	});

	it('returns the soft-deleted snippet', async () => {
		const snippet = makeAttributeGroupSnippetRow({ deletedAt: '2024-06-01T00:00:00Z' });
		updateFn.mockResolvedValue([snippet]);
		expect(await deleteAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, TEST_USER_ID, createNoopLogger())).toEqual(snippet);
	});

	it('throws NoRecordFoundError when the snippet does not exist', async () => {
		updateFn.mockResolvedValue([]);
		await expect(
			deleteAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, TEST_USER_ID, createNoopLogger()),
		).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws TooManyRecordsFoundError when multiple rows are returned', async () => {
		updateFn.mockResolvedValue([makeAttributeGroupSnippetRow(), makeAttributeGroupSnippetRow({ id: TEST_ID_2 })]);
		await expect(
			deleteAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, TEST_USER_ID, createNoopLogger()),
		).rejects.toBeInstanceOf(TooManyRecordsFoundError);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		updateFn.mockResolvedValue([]);
		await expect(deleteAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, TEST_USER_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(deleteAttributeGroupSnippet(TEST_ATTRIBUTE_GROUP_SNIPPET_ID, TEST_USER_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});
});
