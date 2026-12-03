import { InvalidUUIDError, NoRecordFoundError, RepositoryError, TooManyRecordsFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import { and, eq, isNull, sql } from 'drizzle-orm';
import db from '@/db';
import { scenarios, values } from '@/models';
import { DatabaseOperationError } from '@/repositories/errors';
import type { ScenarioDBRead, ScenarioInsert } from '@/types';

export async function getScenariosByTopicId(topicId: string, logger: Logger): Promise<ScenarioDBRead[]> {
	if (!validateUuid(topicId)) {
		throw new InvalidUUIDError(topicId, 'Topic');
	}
	logger.debug(`Fetching scenarios for topic ${topicId}`);
	let rows: Awaited<ReturnType<typeof db.query.values.findMany<{ with: { scenarios: true } }>>>;
	try {
		rows = await db.query.values.findMany({
			where: { topicId },
			with: { scenarios: true },
		});
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching scenarios for topic ${topicId}`, { error: err });
		throw new DatabaseOperationError(`fetching scenarios for topic ${topicId}`, err);
	}
	const result = rows.flatMap(row => row.scenarios);
	logger.debug(`Fetched ${result.length} scenarios for topic ${topicId}`);
	return result;
}

export async function getScenarioById(id: string, logger: Logger): Promise<ScenarioDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'Scenario');
	}
	logger.debug(`Fetching scenario ${id}`);
	let matched: ScenarioDBRead[];
	try {
		matched = await db
			.select()
			.from(scenarios)
			.where(and(eq(scenarios.id, id), isNull(scenarios.deletedAt)));
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching scenario ${id}`, { error: err });
		throw new DatabaseOperationError(`fetching scenario ${id}`, err);
	}

	if (matched.length === 0) {
		logger.warn(`Scenario ${id} not found`);
		throw new NoRecordFoundError('Scenario');
	}
	if (matched.length !== 1) {
		logger.warn(`Found ${matched.length} scenarios with id ${id}, expected 1`);
		throw new TooManyRecordsFoundError('Scenario', matched.length, 1);
	}

	return matched[0];
}

export async function createScenario(data: ScenarioInsert, actingUserId: string, logger: Logger): Promise<ScenarioDBRead> {
	logger.debug(`Creating scenario for value ${data.valueId}`);
	let result: ScenarioDBRead;
	try {
		const [row] = await db
			.insert(scenarios)
			.values({ ...data, createdBy: actingUserId })
			.returning();
		result = row;
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error creating scenario for value ${data.valueId}`, { error: err });
		throw new DatabaseOperationError(`creating scenario for value ${data.valueId}`, err);
	}
	logger.info(`Created scenario ${result.id}`);
	return result;
}

export async function updateScenario(
	id: string,
	data: Partial<ScenarioInsert>,
	actingUserId: string,
	logger: Logger,
): Promise<ScenarioDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'Scenario');
	}
	logger.debug(`Updating scenario ${id}`);
	let updated: ScenarioDBRead[];
	try {
		updated = await db
			.update(scenarios)
			.set({ ...data, updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, updatedBy: actingUserId })
			.where(and(eq(scenarios.id, id), isNull(scenarios.deletedAt)))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error updating scenario ${id}`, { error: err });
		throw new DatabaseOperationError(`updating scenario ${id}`, err);
	}

	if (updated.length === 0) {
		logger.warn(`Scenario ${id} not found when updating`);
		throw new NoRecordFoundError('Scenario');
	}
	if (updated.length !== 1) {
		logger.warn(`Found ${updated.length} scenarios with id ${id} when updating, expected 1`);
		throw new TooManyRecordsFoundError('Scenario', updated.length, 1);
	}

	logger.info(`Updated scenario ${id}`);
	return updated[0];
}

export async function deleteScenario(id: string, actingUserId: string, logger: Logger): Promise<ScenarioDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'Scenario');
	}
	logger.debug(`Deleting scenario ${id}`);
	let deleted: ScenarioDBRead[];
	try {
		deleted = await db
			.update(scenarios)
			.set({ deletedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`, deletedBy: actingUserId })
			.where(eq(scenarios.id, id))
			.returning();
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error deleting scenario ${id}`, { error: err });
		throw new DatabaseOperationError(`deleting scenario ${id}`, err);
	}

	if (deleted.length === 0) {
		logger.warn(`Scenario ${id} not found when deleting`);
		throw new NoRecordFoundError('Scenario');
	}
	if (deleted.length !== 1) {
		logger.warn(`Found ${deleted.length} scenarios with id ${id} when deleting, expected 1`);
		throw new TooManyRecordsFoundError('Scenario', deleted.length, 1);
	}

	logger.info(`Deleted scenario ${id}`);
	return deleted[0];
}
