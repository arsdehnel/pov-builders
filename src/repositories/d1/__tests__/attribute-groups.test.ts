import { DatabaseOperationError, InvalidUUIDError, RepositoryError } from '@arsdehnel/rwsdk-atp/errors';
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
	TEST_VALUE_ID,
} from './helpers';

const { queryFn } = vi.hoisted(() => ({ queryFn: vi.fn() }));

vi.mock('@/db', () => ({
	default: {
		query: {
			attributeGroups: {
				findMany: queryFn,
			},
		},
	},
}));

import { getAttributeGroupsByTopicId } from '../attribute-groups';

beforeEach(() => {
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
		expect(queryFn).not.toHaveBeenCalled();
	});

	it('returns an empty array when the topic has no attribute groups', async () => {
		queryFn.mockResolvedValue([]);
		expect(await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger())).toEqual([]);
	});

	it('returns groups with transformed values and snippets', async () => {
		const value = makeValueRow();
		const snippet = makeAttributeGroupSnippetRow();
		queryFn.mockResolvedValue([makeQueryRow(undefined, [value], [snippet])]);

		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());

		expect(group.values).toEqual([value]);
		expect(group.snippets).toEqual({ [TEST_STANCE_ID]: 'A test snippet' });
	});

	it('strips attributeGroupValues and attributeGroupSnippets from the returned shape', async () => {
		queryFn.mockResolvedValue([makeQueryRow()]);
		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group).not.toHaveProperty('attributeGroupValues');
		expect(group).not.toHaveProperty('attributeGroupSnippets');
	});

	it('sorts groups by order ascending', async () => {
		const second = makeQueryRow({ order: 1, name: 'Second' });
		const first = makeQueryRow({ id: TEST_ID_2, order: 0, name: 'First' });
		queryFn.mockResolvedValue([second, first]);

		const result = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());

		expect(result[0].name).toBe('First');
		expect(result[1].name).toBe('Second');
	});

	it('sorts values within a group by their order ascending', async () => {
		const v1 = makeValueRow({ order: 2, label: 'Second Value' });
		const v2 = makeValueRow({ id: TEST_ID_2, order: 1, label: 'First Value' });
		queryFn.mockResolvedValue([makeQueryRow(undefined, [v1, v2])]);

		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());

		expect(group.values[0].label).toBe('First Value');
		expect(group.values[1].label).toBe('Second Value');
	});

	it('keys snippets by stanceId', async () => {
		const s1 = makeAttributeGroupSnippetRow({ stanceId: TEST_STANCE_ID, text: 'Snippet A' });
		const s2 = makeAttributeGroupSnippetRow({ id: TEST_ID_2, stanceId: TEST_ID_2, text: 'Snippet B' });
		queryFn.mockResolvedValue([makeQueryRow(undefined, [], [s1, s2])]);

		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());

		expect(group.snippets[TEST_STANCE_ID]).toBe('Snippet A');
		expect(group.snippets[TEST_ID_2]).toBe('Snippet B');
	});

	it('returns an empty values array for a group with no values', async () => {
		queryFn.mockResolvedValue([makeQueryRow(undefined, [])]);
		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group.values).toEqual([]);
	});

	it('returns an empty snippets record for a group with no snippets', async () => {
		queryFn.mockResolvedValue([makeQueryRow(undefined, [], [])]);
		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group.snippets).toEqual({});
	});

	it('preserves the scalar group fields on each returned row', async () => {
		queryFn.mockResolvedValue([makeQueryRow()]);
		const [group] = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(group.id).toBe(TEST_ATTRIBUTE_GROUP_ID);
		expect(group.topicId).toBe(TEST_TOPIC_ID);
		expect(group.slug).toBe('test-group');
		expect(group.name).toBe('Test Group');
	});

	it('handles multiple groups each with their own values and snippets', async () => {
		const value1 = makeValueRow({ id: TEST_VALUE_ID, label: 'Value A' });
		const value2 = makeValueRow({ id: TEST_ID_2, label: 'Value B' });
		const snippet1 = makeAttributeGroupSnippetRow({ text: 'Snippet for group 1' });
		const snippet2 = makeAttributeGroupSnippetRow({ id: TEST_ID_2, text: 'Snippet for group 2' });
		queryFn.mockResolvedValue([
			makeQueryRow({ id: TEST_ATTRIBUTE_GROUP_ID, order: 0 }, [value1], [snippet1]),
			makeQueryRow({ id: TEST_ID_2, order: 1 }, [value2], [snippet2]),
		]);

		const result = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger());

		expect(result).toHaveLength(2);
		expect(result[0].values[0].label).toBe('Value A');
		expect(result[1].values[0].label).toBe('Value B');
		expect(result[0].snippets[TEST_STANCE_ID]).toBe('Snippet for group 1');
		expect(result[1].snippets[TEST_STANCE_ID]).toBe('Snippet for group 2');
	});

	it('calls logger.debug on entry and exit', async () => {
		const logger = makeSpyLogger();
		queryFn.mockResolvedValue([]);
		await getAttributeGroupsByTopicId(TEST_TOPIC_ID, logger);
		expect(logger.debug).toHaveBeenCalledTimes(2);
	});

	it('throws DatabaseOperationError and logs error when the DB throws', async () => {
		const logger = makeSpyLogger();
		queryFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupsByTopicId(TEST_TOPIC_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('re-throws RepositoryError subclasses without wrapping', async () => {
		const original = new InvalidUUIDError('x', 'Topic');
		queryFn.mockRejectedValue(original);
		const thrown = await getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger()).catch(e => e);
		expect(thrown).toBe(original);
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getAttributeGroupsByTopicId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		queryFn.mockRejectedValue(new Error('DB error'));
		await expect(getAttributeGroupsByTopicId(TEST_TOPIC_ID, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});
