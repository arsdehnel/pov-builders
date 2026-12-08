'use server';

import { env } from 'cloudflare:workers';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { type ActionState, actionErrorResponse, actionSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { requestInfo, serverAction } from 'rwsdk/worker';
import { d1 } from '@/repositories';

type SaveScenarioResponseResult = { redirect: string };

function getMostCommonStanceId(stanceIds: string[]): string | null {
	if (stanceIds.length === 0) return null;
	const counts = new Map<string, number>();
	for (const id of stanceIds) {
		counts.set(id, (counts.get(id) ?? 0) + 1);
	}
	let best: string | null = null;
	let bestCount = 0;
	for (const [id, count] of counts.entries()) {
		if (count > bestCount) {
			best = id;
			bestCount = count;
		}
	}
	return best;
}

// No requireAuthentication — guest user creation is handled inline.
export const saveScenarioResponse = serverAction([_saveScenarioResponse]);

/**
 * @private - exported for testing only, do not use directly
 */
export async function _saveScenarioResponse(data: {
	topicId: string;
	scenarioId: string;
	scenarioChoiceId: string;
}): Promise<ActionState<SaveScenarioResponseResult>> {
	const { ctx, request, response } = requestInfo;

	if (!ctx.user) {
		const guest = await d1.createGuestUser(ctx.logger);
		await saveSession(env, request.url, ctx.session?.sessionId ?? null, response.headers, { userId: guest.id, did: null });
		ctx.user = guest;
	}

	const { id: userId } = ctx.user;

	try {
		const view = await d1.upsertView({ topicId: data.topicId }, userId, ctx.logger);

		await d1.upsertScenarioResponse(
			{ viewId: view.id, scenarioId: data.scenarioId, scenarioChoiceId: data.scenarioChoiceId },
			userId,
			ctx.logger,
		);

		const scenario = await d1.getScenarioById(data.scenarioId, ctx.logger);
		const stanceIdsForValue = await d1.getScenarioResponseStanceIdsByViewIdAndValueId(view.id, scenario.valueId, ctx.logger);
		const valueStanceId = getMostCommonStanceId(stanceIdsForValue);
		if (valueStanceId) {
			await d1.upsertViewValue({ viewId: view.id, valueId: scenario.valueId, stanceId: valueStanceId }, userId, ctx.logger);
		}

		if (!view.overallStanceId) {
			const [stanceIds, answeredIds] = await Promise.all([
				d1.getScenarioResponseStancesByViewId(view.id, ctx.logger),
				d1.getAnsweredScenarioIdsByViewId(view.id, ctx.logger),
			]);

			const counts = new Map<string, number>();
			for (const stanceId of stanceIds) {
				counts.set(stanceId, (counts.get(stanceId) ?? 0) + 1);
			}
			const dominantStanceId = [...counts.entries()].find(([, count]: [string, number]) => count >= 2)?.[0] ?? null;
			if (dominantStanceId) {
				await d1.upsertView({ topicId: data.topicId, overallStanceId: dominantStanceId }, userId, ctx.logger);
				return actionSuccessResponse<SaveScenarioResponseResult>({ redirect: '/builders/choose-your-own-adventure/reflect' });
			}

			const allScenarios = await d1.getScenariosByTopicId(data.topicId, ctx.logger);
			const answeredSet = new Set(answeredIds);
			const unanswered = allScenarios.filter(s => !answeredSet.has(s.id));
			if (unanswered.length > 0) {
				const next = unanswered[Math.floor(Math.random() * unanswered.length)];
				return actionSuccessResponse<SaveScenarioResponseResult>({
					redirect: `/builders/choose-your-own-adventure/scenario/${next.id}`,
				});
			}

			// All scenarios answered but no dominant stance yet — go to reflect
			return actionSuccessResponse<SaveScenarioResponseResult>({ redirect: '/builders/choose-your-own-adventure/reflect' });
		}

		return actionSuccessResponse<SaveScenarioResponseResult>({ redirect: '/builders/choose-your-own-adventure' });
	} catch (error) {
		ctx.logger.error('Failed to save scenario response', { error });
		return actionErrorResponse<SaveScenarioResponseResult>(error, 'Failed to save scenario response', import.meta.env.DEV);
	}
}
