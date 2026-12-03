import { InvalidUUIDError, NoRecordFoundError, RepositoryError, TooManyRecordsFoundError } from '@arsdehnel/rwsdk-atp/errors';
import { createNoopLogger } from '@arsdehnel/rwsdk-atp/logger';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DatabaseOperationError } from '@/repositories/errors';
import {
	makeScenarioChoiceRow,
	makeSpyLogger,
	TEST_ID,
	TEST_ID_2,
	TEST_SCENARIO_ID,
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
	createScenarioChoice,
	deleteScenarioChoice,
	getScenarioChoiceById,
	getScenarioChoicesByScenarioId,
	updateScenarioChoice,
} from '../scenario-choices';

beforeEach(() => {
	selectFn.mockReset();
	insertFn.mockReset();
	updateFn.mockReset();
});

describe('getScenarioChoicesByScenarioId', () => {
	it('throws InvalidUUIDError for a non-UUID scenarioId without touching the DB', async () => {
		await expect(getScenarioChoicesByScenarioId('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns choices for a valid scenarioId', async () => {
		const choice = makeScenarioChoiceRow();
		selectFn.mockResolvedValue([choice]);
		expect(await getScenarioChoicesByScenarioId(TEST_SCENARIO_ID, createNoopLogger())).toEqual([choice]);
	});

	it('returns an empty array when the scenario has no choices', async () => {
		selectFn.mockResolvedValue([]);
		expect(await getScenarioChoicesByScenarioId(TEST_SCENARIO_ID, createNoopLogger())).toEqual([]);
	});

	it('calls logger.debug', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await getScenarioChoicesByScenarioId(TEST_SCENARIO_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getScenarioChoicesByScenarioId(TEST_SCENARIO_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getScenarioChoicesByScenarioId('bad-id', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getScenarioChoicesByScenarioId(TEST_SCENARIO_ID, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});

describe('getScenarioChoiceById', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(getScenarioChoiceById('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns the matching choice', async () => {
		const choice = makeScenarioChoiceRow();
		selectFn.mockResolvedValue([choice]);
		expect(await getScenarioChoiceById(TEST_ID, createNoopLogger())).toEqual(choice);
	});

	it('throws NoRecordFoundError when nothing is returned', async () => {
		selectFn.mockResolvedValue([]);
		await expect(getScenarioChoiceById(TEST_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws TooManyRecordsFoundError when multiple rows are returned', async () => {
		selectFn.mockResolvedValue([makeScenarioChoiceRow(), makeScenarioChoiceRow({ id: TEST_ID_2 })]);
		await expect(getScenarioChoiceById(TEST_ID, createNoopLogger())).rejects.toBeInstanceOf(TooManyRecordsFoundError);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await expect(getScenarioChoiceById(TEST_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError and logs error when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(getScenarioChoiceById(TEST_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

describe('createScenarioChoice', () => {
	const data = {
		scenarioId: TEST_SCENARIO_ID,
		stanceId: TEST_STANCE_ID,
		text: 'A test choice',
		order: 0,
	};

	it('returns the inserted choice', async () => {
		const choice = makeScenarioChoiceRow();
		insertFn.mockResolvedValue([choice]);
		expect(await createScenarioChoice(data, TEST_USER_ID, createNoopLogger())).toEqual(choice);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertFn.mockResolvedValue([makeScenarioChoiceRow()]);
		await createScenarioChoice(data, TEST_USER_ID, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		insertFn.mockRejectedValue(new Error('FOREIGN KEY constraint failed'));
		await expect(createScenarioChoice(data, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

describe('updateScenarioChoice', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(updateScenarioChoice('bad-id', {}, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the updated choice', async () => {
		const choice = makeScenarioChoiceRow({ text: 'Updated text' });
		updateFn.mockResolvedValue([choice]);
		expect(await updateScenarioChoice(TEST_ID, { text: 'Updated text' }, TEST_USER_ID, createNoopLogger())).toEqual(choice);
	});

	it('throws NoRecordFoundError when no rows are updated', async () => {
		updateFn.mockResolvedValue([]);
		await expect(updateScenarioChoice(TEST_ID, {}, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(updateScenarioChoice(TEST_ID, {}, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});

describe('deleteScenarioChoice', () => {
	it('throws InvalidUUIDError for a non-UUID id', async () => {
		await expect(deleteScenarioChoice('bad-id', TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
	});

	it('returns the soft-deleted choice', async () => {
		const choice = makeScenarioChoiceRow({ deletedAt: '2024-06-01T00:00:00Z' });
		updateFn.mockResolvedValue([choice]);
		expect(await deleteScenarioChoice(TEST_ID, TEST_USER_ID, createNoopLogger())).toEqual(choice);
	});

	it('throws NoRecordFoundError when the choice does not exist', async () => {
		updateFn.mockResolvedValue([]);
		await expect(deleteScenarioChoice(TEST_ID, TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(deleteScenarioChoice(TEST_ID, TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});
});
