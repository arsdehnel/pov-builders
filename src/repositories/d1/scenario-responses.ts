import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { and, eq, sql } from 'drizzle-orm';
import db from '@/db';
import { scenarioChoices, scenarioResponses, scenarios } from '@/models';
import type { ScenarioResponseDBRead } from '@/types';

export async function upsertScenarioResponse(
	data: { viewId: string; scenarioId: string; scenarioChoiceId: string },
	actingUserId: string,
	logger: Logger,
): Promise<ScenarioResponseDBRead> {
	logger.debug(`Upserting scenario response for view ${data.viewId} scenario ${data.scenarioId}`);

	const [result] = await db
		.insert(scenarioResponses)
		.values({
			viewId: data.viewId,
			scenarioId: data.scenarioId,
			scenarioChoiceId: data.scenarioChoiceId,
			createdBy: actingUserId,
		})
		.onConflictDoUpdate({
			target: [scenarioResponses.viewId, scenarioResponses.scenarioId],
			set: {
				scenarioChoiceId: data.scenarioChoiceId,
				updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`,
				updatedBy: actingUserId,
			},
		})
		.returning();

	logger.info(`Upserted scenario response ${result.id}`);
	return result;
}

export async function getScenarioResponseStancesByViewId(viewId: string, logger: Logger): Promise<string[]> {
	logger.debug(`Fetching scenario response stances for view ${viewId}`);
	const results = await db.query.scenarioResponses.findMany({
		where: { viewId },
		with: { scenarioChoice: { columns: { stanceId: true } } },
	});
	return results.map(r => r.scenarioChoice.stanceId);
}

export async function getAnsweredScenarioIdsByViewId(viewId: string, logger: Logger): Promise<string[]> {
	logger.debug(`Fetching answered scenario IDs for view ${viewId}`);
	const results = await db
		.select({ scenarioId: scenarioResponses.scenarioId })
		.from(scenarioResponses)
		.where(eq(scenarioResponses.viewId, viewId));
	return results.map(r => r.scenarioId);
}

export async function getScenarioResponseStanceIdsByViewIdAndValueId(
	viewId: string,
	valueId: string,
	logger: Logger,
): Promise<string[]> {
	logger.debug(`Fetching scenario response stance IDs for view ${viewId} value ${valueId}`);
	const results = await db
		.select({ stanceId: scenarioChoices.stanceId })
		.from(scenarioResponses)
		.innerJoin(scenarioChoices, eq(scenarioResponses.scenarioChoiceId, scenarioChoices.id))
		.innerJoin(scenarios, eq(scenarioResponses.scenarioId, scenarios.id))
		.where(and(eq(scenarioResponses.viewId, viewId), eq(scenarios.valueId, valueId)));
	return results.map(r => r.stanceId);
}

export async function getScenarioResponsesWithDetailsByViewId(
	viewId: string,
	logger: Logger,
): Promise<
	(ScenarioResponseDBRead & {
		scenario: { title: string };
		scenarioChoice: { text: string; stance: { label: string; color: string; icon: string } };
	})[]
> {
	logger.debug(`Fetching detailed scenario responses for view ${viewId}`);
	return db.query.scenarioResponses.findMany({
		where: { viewId },
		with: {
			scenario: { columns: { title: true } },
			scenarioChoice: {
				columns: { text: true },
				with: { stance: { columns: { label: true, color: true, icon: true } } },
			},
		},
	});
}

export async function getScenarioResponseForViewAndScenario(
	viewId: string,
	scenarioId: string,
	logger: Logger,
): Promise<ScenarioResponseDBRead | null> {
	logger.debug(`Fetching scenario response for view ${viewId} scenario ${scenarioId}`);
	const result = await db
		.select()
		.from(scenarioResponses)
		.where(and(eq(scenarioResponses.viewId, viewId), eq(scenarioResponses.scenarioId, scenarioId)))
		.limit(1);
	return result[0] ?? null;
}
