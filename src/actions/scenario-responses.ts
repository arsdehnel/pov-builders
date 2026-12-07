'use server';

import { env } from 'cloudflare:workers';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { type ActionState, actionErrorResponse, actionSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { requestInfo, serverAction } from 'rwsdk/worker';
import { d1 } from '@/repositories';
import type { ScenarioResponseDBRead } from '@/types';

// No requireAuthentication — guest user creation is handled inline.
export const saveScenarioResponse = serverAction([_saveScenarioResponse]);

/**
 * @private - exported for testing only, do not use directly
 */
export async function _saveScenarioResponse(data: {
	topicId: string;
	scenarioId: string;
	scenarioChoiceId: string;
}): Promise<ActionState<ScenarioResponseDBRead>> {
	const { ctx, request, response } = requestInfo;

	if (!ctx.user) {
		const guest = await d1.createGuestUser(ctx.logger);
		await saveSession(env, request.url, ctx.session?.sessionId ?? null, response.headers, { userId: guest.id, did: null });
		ctx.user = guest;
	}

	const { id: userId } = ctx.user;

	try {
		const view = await d1.upsertView({ topicId: data.topicId }, userId, ctx.logger);

		const scenarioResponse = await d1.upsertScenarioResponse(
			{ viewId: view.id, scenarioId: data.scenarioId, scenarioChoiceId: data.scenarioChoiceId },
			userId,
			ctx.logger,
		);

		return actionSuccessResponse<ScenarioResponseDBRead>(scenarioResponse);
	} catch (error) {
		ctx.logger.error('Failed to save scenario response', { error });
		return actionErrorResponse<ScenarioResponseDBRead>(error, 'Failed to save scenario response', import.meta.env.DEV);
	}
}
