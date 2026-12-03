import { InvalidUUIDError, NoRecordFoundError, RepositoryError, TooManyRecordsFoundError } from '@arsdehnel/rwsdk-atp/errors';
import { createNoopLogger } from '@arsdehnel/rwsdk-atp/logger';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DatabaseOperationError } from '@/repositories/errors';
import { makeScenarioRow, makeSpyLogger, TEST_ID, TEST_ID_2, TEST_TOPIC_ID, TEST_USER_ID, TEST_VALUE_ID } from './helpers';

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

import { createScenario, deleteScenario, getScenarioById, getScenariosByTopicId, updateScenario } from '../scenarios';

beforeEach(() => {
	selectFn.mockReset();
	insertFn.mockReset();
	updateFn.mockReset();
});

describe('getScenariosByTopicId', () => {
	it('throws InvalidUUIDError for a non-UUID topicId without touching the DB', async () => {
		await expect(getScenariosByTopicId('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns scenarios for a valid topicId', async () => {
		const scenario = makeScenarioRow();
		selectFn.mockResolvedValue([scenario]);
		expect(await getScenariosByTopicId(TEST_TOPIC_ID, createNoopLogger())).toEqual([scenario]);
	});

	it('returns an empty array when the topic has no scenarios', async () => {
		selectFn.mockResolvedValue([]);
		expect(await getScenariosByTopicId(TEST_TOPIC_ID, createNoopLogger())).toEqual([]);
	});

	it('returns HOT_TAKE scenarios when present', async () => {
		const hotTake = makeScenarioRow({ type: 'HOT_TAKE', valueId: null });
		const specialist = makeScenarioRow({ id: TEST_ID_2, type: 'SCENARIO', valueId: TEST_VALUE_ID });
		selectFn.mockResolvedValue([hotTake, specialist]);
		const result = await getScenariosByTopicId(TEST_TOPIC_ID, createNoopLogger());
		expect(result).toHaveLength(2);
	});

	it('calls logger.debug', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await getScenariosByTopicId(TEST_TOPIC_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getScenariosByTopicId(TEST_TOPIC_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getScenariosByTopicId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getScenariosByTopicId(TEST_TOPIC_ID, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});

describe('getScenarioById', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(getScenarioById('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns the matching scenario', async () => {
		const scenario = makeScenarioRow();
		selectFn.mockResolvedValue([scenario]);
		expect(await getScenarioById(TEST_ID, createNoopLogger())).toEqual(scenario);
	});

	it('throws NoRecordFoundError when nothing is returned', async () => {
		selectFn.mockResolvedValue([]);
		await expect(getScenarioById(TEST_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws TooManyRecordsFoundError when multiple rows are returned', async () => {
		selectFn.mockResolvedValue([makeScenarioRow(), makeScenarioRow({ id: TEST_ID_2 })]);
		await expect(getScenarioById(TEST_ID, createNoopLogger())).rejects.toBeInstanceOf(TooManyRecordsFoundError);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await expect(getScenarioById(TEST_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getScenarioById(TEST_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

describe('createScenario', () => {
	const data = {
		topicId: TEST_TOPIC_ID,
		type: 'SCENARIO' as const,
		text: 'A test scenario',
		order: 0,
		valueId: TEST_VALUE_ID,
	};

	it('returns the inserted scenario', async () => {
		const scenario = makeScenarioRow();
		insertFn.mockResolvedValue([scenario]);
		expect(await createScenario(data, TEST_USER_ID, createNoopLogger())).toEqual(scenario);
	});

	it('accepts a HOT_TAKE scenario with no valueId', async () => {
		const scenario = makeScenarioRow({ type: 'HOT_TAKE', valueId: null });
		insertFn.mockResolvedValue([scenario]);
		expect(await createScenario({ ...data, type: 'HOT_TAKE', valueId: null }, TEST_USER_ID, createNoopLogger())).toEqual(
			scenario,
		);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertFn.mockResolvedValue([makeScenarioRow()]);
		await createScenario(data, TEST_USER_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		insertFn.mockRejectedValue(new Error('UNIQUE constraint failed'));
		await expect(createScenario(data, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

describe('updateScenario', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(updateScenario('bad-id', {}, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the updated scenario', async () => {
		const scenario = makeScenarioRow({ text: 'Updated text' });
		updateFn.mockResolvedValue([scenario]);
		expect(await updateScenario(TEST_ID, { text: 'Updated text' }, TEST_USER_ID, createNoopLogger())).toEqual(scenario);
	});

	it('throws NoRecordFoundError when no rows are updated', async () => {
		updateFn.mockResolvedValue([]);
		await expect(updateScenario(TEST_ID, {}, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(updateScenario(TEST_ID, {}, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

describe('deleteScenario', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(deleteScenario('bad-id', TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the soft-deleted scenario', async () => {
		const scenario = makeScenarioRow({ deletedAt: '2024-06-01T00:00:00Z' });
		updateFn.mockResolvedValue([scenario]);
		expect(await deleteScenario(TEST_ID, TEST_USER_ID, createNoopLogger())).toEqual(scenario);
	});

	it('throws NoRecordFoundError when the scenario does not exist', async () => {
		updateFn.mockResolvedValue([]);
		await expect(deleteScenario(TEST_ID, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(deleteScenario(TEST_ID, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});
