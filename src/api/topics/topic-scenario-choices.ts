import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiErrorResponse, apiSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { scenarioChoicesSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('scenario-choices:read'), _getHandler] as const,
	post: [requireAuthentication, requirePermissions('scenario-choices:create'), _postHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const scenarioId = params.scenarioId;
	if (!validateUuid(scenarioId)) throw new InvalidUUIDError(scenarioId, 'Scenario');

	try {
		const data = await d1.getScenarioChoicesByScenarioId(scenarioId, ctx.logger);
		return apiSuccessResponse(data);
	} catch (err) {
		ctx.logger.error('Error fetching scenario choices', { error: err });
		return apiErrorResponse(err, 'Error fetching scenario choices', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _postHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const scenarioId = params.scenarioId;
	if (!validateUuid(scenarioId)) throw new InvalidUUIDError(scenarioId, 'Scenario');

	try {
		const body = await request.json();
		const parsed = scenarioChoicesSchemas.apiInsert.parse(body);
		const choice = await d1.createScenarioChoice({ ...parsed, scenarioId }, userId, ctx.logger);
		return apiSuccessResponse(choice, 201);
	} catch (err) {
		ctx.logger.error('Error creating scenario choice', { error: err });
		return apiErrorResponse(err, 'Error creating scenario choice', import.meta.env.DEV);
	}
}
