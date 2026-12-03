import { InvalidUUIDError, NoRecordFoundError, RepositoryError, TooManyRecordsFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import { and, eq, isNull, sql } from 'drizzle-orm';
import db from '@/db';
import { scenarioChoices } from '@/models';
import { DatabaseOperationError } from '@/repositories/errors';
import type { ScenarioChoiceDBRead, ScenarioChoiceFormInput } from '@/types';

export async function getScenarioChoicesByScenarioId(scenarioId: string, logger: Logger): Promise<ScenarioChoiceDBRead[]> {
	if (!validateUuid(scenarioId)) {
		throw new InvalidUUIDError(scenarioId, 'Scenario');
	}
	logger.debug(`Fetching choices for scenario ${scenarioId}`);
	let result: ScenarioChoiceDBRead[];
	try {
		result = await db
			.select()
			.from(scenarioChoices)
			.where(and(eq(scenarioChoices.scenarioId, scenarioId), isNull(scenarioChoices.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching choices for scenario ${scenarioId}`, { error: err });
		throw new DatabaseOperationError(`fetching choices for scenario ${scenarioId}`, err);
	}
	logger.debug(`Fetched ${result.length} choices for scenario ${scenarioId}`);
	return result;
}

export async function getScenarioChoiceById(id: string, logger: Logger): Promise<ScenarioChoiceDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'ScenarioChoice');
	}
	logger.debug(`Fetching scenario choice ${id}`);
	let matched: ScenarioChoiceDBRead[];
	try {
		matched = await db
			.select()
			.from(scenarioChoices)
			.where(and(eq(scenarioChoices.id, id), isNull(scenarioChoices.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching scenario choice ${id}`, { error: err });
		throw new DatabaseOperationError(`fetching scenario choice ${id}`, err);
	}

	if (matched.length === 0) {
		logger.warn(`ScenarioChoice ${id} not found`);
		throw new NoRecordFoundError('ScenarioChoice');
	}
	if (matched.length !== 1) {
		logger.warn(`Found ${matched.length} scenario choices with id ${id}, expected 1`);
		throw new TooManyRecordsFoundError('ScenarioChoice', matched.length, 1);
	}

	return matched[0];
}

export async function createScenarioChoice(
	data: ScenarioChoiceFormInput & { scenarioId: string },
	actingUserId: string,
	logger: Logger,
): Promise<ScenarioChoiceDBRead> {
	logger.debug(`Creating choice for scenario ${data.scenarioId}`);
	let result: ScenarioChoiceDBRead;
	try {
		const [row] = await db
			.insert(scenarioChoices)
			.values({ ...data, createdBy: actingUserId })
			.returning();
		result = row;
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error creating choice for scenario ${data.scenarioId}`, { error: err });
		throw new DatabaseOperationError(`creating choice for scenario ${data.scenarioId}`, err);
	}
	logger.info(`Created scenario choice ${result.id}`);
	return result;
}

export async function updateScenarioChoice(
	id: string,
	data: Partial<ScenarioChoiceFormInput>,
	actingUserId: string,
	logger: Logger,
): Promise<ScenarioChoiceDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'ScenarioChoice');
	}
	logger.debug(`Updating scenario choice ${id}`);
	let updated: ScenarioChoiceDBRead[];
	try {
		updated = await db
			.update(scenarioChoices)
			.set({ ...data, updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, updatedBy: actingUserId })
			.where(and(eq(scenarioChoices.id, id), isNull(scenarioChoices.deletedAt)))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error updating scenario choice ${id}`, { error: err });
		throw new DatabaseOperationError(`updating scenario choice ${id}`, err);
	}

	if (updated.length === 0) {
		logger.warn(`ScenarioChoice ${id} not found when updating`);
		throw new NoRecordFoundError('ScenarioChoice');
	}
	if (updated.length !== 1) {
		logger.warn(`Found ${updated.length} scenario choices with id ${id} when updating, expected 1`);
		throw new TooManyRecordsFoundError('ScenarioChoice', updated.length, 1);
	}

	logger.info(`Updated scenario choice ${id}`);
	return updated[0];
}

export async function deleteScenarioChoice(id: string, actingUserId: string, logger: Logger): Promise<ScenarioChoiceDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'ScenarioChoice');
	}
	logger.debug(`Deleting scenario choice ${id}`);
	let deleted: ScenarioChoiceDBRead[];
	try {
		deleted = await db
			.update(scenarioChoices)
			.set({ deletedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, deletedBy: actingUserId })
			.where(eq(scenarioChoices.id, id))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error deleting scenario choice ${id}`, { error: err });
		throw new DatabaseOperationError(`deleting scenario choice ${id}`, err);
	}

	if (deleted.length === 0) {
		logger.warn(`ScenarioChoice ${id} not found when deleting`);
		throw new NoRecordFoundError('ScenarioChoice');
	}
	if (deleted.length !== 1) {
		logger.warn(`Found ${deleted.length} scenario choices with id ${id} when deleting, expected 1`);
		throw new TooManyRecordsFoundError('ScenarioChoice', deleted.length, 1);
	}

	logger.info(`Deleted scenario choice ${id}`);
	return deleted[0];
}
