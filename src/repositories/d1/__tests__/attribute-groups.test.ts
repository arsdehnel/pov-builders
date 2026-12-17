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
	makeAttributeGroupRow,
	makeAttributeGroupSnippetRow,
	makeAttributeGroupValueRow,
	makeSpyLogger,
	makeValueRow,
	TEST_ATTRIBUTE_GROUP_ID,
	TEST_ID_2,
	TEST_STANCE_ID,
	TEST_TOPIC_ID,
	TEST_USER_ID,
} from './helpers';

const { selectFn, insertFn, updateFn, queryFn } = vi.hoisted(() => ({
	selectFn: vi.fn(),
	insertFn: vi.fn(),
	updateFn: vi.fn(),
	queryFn: vi.fn(),
}));

vi.mock('@/db', () => ({
	default: {
		select: () => ({ from: () => ({ where: selectFn }) }),
		insert: () => ({ values: () => ({ returning: insertFn }) }),
		update: () => ({ set: () => ({ where: () => ({ returning: updateFn }) }) }),
		query: {
			attributeGroups: {
				findMany: queryFn,
			},
		},
	},
}));

import {
	createAttributeGroup,
	deleteAttributeGroup,
	getAttributeGroupById,
	getAttributeGroupsByTopicId,
	getAttributeGroupsWithDetailsByTopicId,
	updateAttributeGroup,
} from '../attribute-groups';

beforeEach(() => {
	selectFn.mockReset();
	insertFn.mockReset();
	updateFn.mockReset();
	queryFn.mockReset();
});

// ─── helpers ─────────────────────────────────────────────────────────────────

function makeQueryRow(
	groupOverrides?: Parameters<typeof makeAttributeGroupRow>[0],
	values: ReturnType<typeof makeValueRow>[] = [makeValueRow()],
	snippets: ReturnType<typeof makeAttributeGroupSnippetRow>[] = [makeAttributeGroupSnippetRow()],
) {
	return {
		...makeAttributeGroupRow(groupOverrides),
		attributeGroupValues: values.map(v => ({ ...makeAttributeGroupValueRow({ valueId: v.id }), value: v })),
		attributeGroupSnippets: snippets,
	};
}

// ─── getAttributeGroupsByTopicId ─────────────────────────────────────────────

describe('getAttributeGroupsByTopicId', () => {
	it('throws InvalidUUIDError for a non-UUID topicId without touching the DB', async () => {
		await expect(getAttributeGroupsByTopicId('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns groups for a valid topicId', async () => {
		const group = makeAttributeGroupRow();
		selectFn.mockResolvedValue([group]);
		expect(await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger())).toEqual([group]);
	});

	it('returns an empty array when the topic has no attribute groups', async () => {
		selectFn.mockResolvedValue([]);
		expect(await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger())).toEqual([]);
	});

	it('calls logger.debug', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await getAttributeGroupsByTopicId(TEST_TOPIC_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupsByTopicId(TEST_TOPIC_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getAttributeGroupsByTopicId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});

// ─── getAttributeGroupsWithDetailsByTopicId ───────────────────────────────────

describe('getAttributeGroupsWithDetailsByTopicId', () => {
	it('throws InvalidUUIDError for a non-UUID topicId without touching the DB', async () => {
		await expect(getAttributeGroupsWithDetailsByTopicId('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(
			InvalidUUIDError,
		);
		expect(queryFn).not.toHaveBeenCalled();
	});

	it('returns an empty array when the topic has no attribute groups', async () => {
		queryFn.mockResolvedValue([]);
		expect(await getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger())).toEqual([]);
	});

	it('returns groups with transformed values and snippets', async () => {
		const value = makeValueRow();
		const snippet = makeAttributeGroupSnippetRow();
		queryFn.mockResolvedValue([makeQueryRow(undefined, [value], [snippet])]);

		const [group] = await getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger());

		expect(group.values).toEqual([value]);
		expect(group.snippets).toEqual({ [TEST_STANCE_ID]: 'A test snippet' });
	});

	it('strips attributeGroupValues and attributeGroupSnippets from the returned shape', async () => {
		queryFn.mockResolvedValue([makeQueryRow()]);
		const [group] = await getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group).not.toHaveProperty('attributeGroupValues');
		expect(group).not.toHaveProperty('attributeGroupSnippets');
	});

	it('sorts groups by order ascending', async () => {
		queryFn.mockResolvedValue([
			makeQueryRow({ order: 1, name: 'Second' }),
			makeQueryRow({ id: TEST_ID_2, order: 0, name: 'First' }),
		]);
		const result = await getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(result[0].name).toBe('First');
		expect(result[1].name).toBe('Second');
	});

	it('sorts values within a group by their order ascending', async () => {
		const v1 = makeValueRow({ order: 2, label: 'Second' });
		const v2 = makeValueRow({ id: TEST_ID_2, order: 1, label: 'First' });
		queryFn.mockResolvedValue([makeQueryRow(undefined, [v1, v2])]);
		const [group] = await getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group.values[0].label).toBe('First');
		expect(group.values[1].label).toBe('Second');
	});

	it('returns empty values and snippets for a group with none', async () => {
		queryFn.mockResolvedValue([makeQueryRow(undefined, [], [])]);
		const [group] = await getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group.values).toEqual([]);
		expect(group.snippets).toEqual({});
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		queryFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getAttributeGroupsWithDetailsByTopicId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		queryFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupsWithDetailsByTopicId(TEST_TOPIC_ID, createNoopLogger())).rejects.toBeInstanceOf(
			RepositoryError,
		);
	});
});

// ─── getAttributeGroupById ────────────────────────────────────────────────────

describe('getAttributeGroupById', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(getAttributeGroupById('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns the matching group', async () => {
		const group = makeAttributeGroupRow();
		selectFn.mockResolvedValue([group]);
		expect(await getAttributeGroupById(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).toEqual(group);
	});

	it('throws NoRecordFoundError when nothing is returned', async () => {
		selectFn.mockResolvedValue([]);
		await expect(getAttributeGroupById(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws TooManyRecordsFoundError when multiple rows are returned', async () => {
		selectFn.mockResolvedValue([makeAttributeGroupRow(), makeAttributeGroupRow({ id: TEST_ID_2 })]);
		await expect(getAttributeGroupById(TEST_ATTRIBUTE_GROUP_ID, createNoopLogger())).rejects.toBeInstanceOf(
			TooManyRecordsFoundError,
		);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await expect(getAttributeGroupById(TEST_ATTRIBUTE_GROUP_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupById(TEST_ATTRIBUTE_GROUP_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

// ─── createAttributeGroup ────────────────────────────────────────────────────

describe('createAttributeGroup', () => {
	const data = { slug: 'test-group', name: 'Test Group', order: 0 };

	it('returns the inserted group', async () => {
		const group = makeAttributeGroupRow();
		insertFn.mockResolvedValue([group]);
		expect(await createAttributeGroup(TEST_TOPIC_ID, data, TEST_USER_ID, createNoopLogger())).toEqual(group);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertFn.mockResolvedValue([makeAttributeGroupRow()]);
		await createAttributeGroup(TEST_TOPIC_ID, data, TEST_USER_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when the DB throws (e.g. duplicate slug)', async () => {
		const logger = makeSpyLogger();
		insertFn.mockRejectedValue(new Error('UNIQUE constraint failed: attribute_groups.topic_id, attribute_groups.slug'));
		await expect(createAttributeGroup(TEST_TOPIC_ID, data, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

// ─── updateAttributeGroup ────────────────────────────────────────────────────

describe('updateAttributeGroup', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(updateAttributeGroup('bad-id', {}, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the updated group', async () => {
		const group = makeAttributeGroupRow({ name: 'Updated Name' });
		updateFn.mockResolvedValue([group]);
		expect(
			await updateAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, { name: 'Updated Name' }, TEST_USER_ID, createNoopLogger()),
		).toEqual(group);
	});

	it('throws NoRecordFoundError when no rows are updated', async () => {
		updateFn.mockResolvedValue([]);
		await expect(updateAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, {}, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(
			NoRecordFoundError,
		);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		updateFn.mockResolvedValue([]);
		await expect(updateAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, {}, TEST_USER_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(updateAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, {}, TEST_USER_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});
});

// ─── deleteAttributeGroup ────────────────────────────────────────────────────

describe('deleteAttributeGroup', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(deleteAttributeGroup('bad-id', TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the soft-deleted group', async () => {
		const group = makeAttributeGroupRow({ deletedAt: '2024-06-01T00:00:00Z' });
		updateFn.mockResolvedValue([group]);
		expect(await deleteAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, TEST_USER_ID, createNoopLogger())).toEqual(group);
	});

	it('throws NoRecordFoundError when the group does not exist', async () => {
		updateFn.mockResolvedValue([]);
		await expect(deleteAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(
			NoRecordFoundError,
		);
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(deleteAttributeGroup(TEST_ATTRIBUTE_GROUP_ID, TEST_USER_ID, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});
});
