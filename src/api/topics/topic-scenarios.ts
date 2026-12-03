import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiErrorResponse, apiSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { scenariosSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('scenarios:read'), _getHandler] as const,
	post: [requireAuthentication, requirePermissions('scenarios:create'), _postHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const topicId = params.topicId;
	if (!validateUuid(topicId)) throw new InvalidUUIDError(topicId, 'Topic');

	try {
		const data = await d1.getScenariosByTopicId(topicId, ctx.logger);
		return apiSuccessResponse(data);
	} catch (err) {
		ctx.logger.error('Error fetching scenarios', { error: err });
		return apiErrorResponse(err, 'Error fetching scenarios', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _postHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const topicId = params.topicId;
	if (!validateUuid(topicId)) throw new InvalidUUIDError(topicId, 'Topic');

	try {
		const body = await request.json();
		const parsed = scenariosSchemas.apiInsert.parse(body);
		const scenario = await d1.createScenario({ ...parsed, topicId }, userId, ctx.logger);
		return apiSuccessResponse(scenario, 201);
	} catch (err) {
		ctx.logger.error('Error creating scenario', { error: err });
		return apiErrorResponse(err, 'Error creating scenario', import.meta.env.DEV);
	}
}
