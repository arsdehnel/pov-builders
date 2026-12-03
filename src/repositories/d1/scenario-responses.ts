import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { and, eq, isNull, sql } from 'drizzle-orm';
import db from '@/db';
import { scenarioResponses } from '@/models';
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

export async function getScenarioResponsesByViewId(viewId: string, logger: Logger): Promise<ScenarioResponseDBRead[]> {
	logger.debug(`Fetching scenario responses for view ${viewId}`);
	return db
		.select()
		.from(scenarioResponses)
		.where(and(eq(scenarioResponses.viewId, viewId), isNull(scenarioResponses.deletedAt)));
}
