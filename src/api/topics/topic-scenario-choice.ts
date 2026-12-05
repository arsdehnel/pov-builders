import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiErrorResponse, apiSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { scenarioChoicesSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('scenario-choices:read'), _getHandler] as const,
	put: [requireAuthentication, requirePermissions('scenario-choices:update'), _putHandler] as const,
	delete: [requireAuthentication, requirePermissions('scenario-choices:delete'), _deleteHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const id = params.choiceId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'ScenarioChoice');

	try {
		const choice = await d1.getScenarioChoiceById(id, ctx.logger);
		return apiSuccessResponse(choice);
	} catch (err) {
		ctx.logger.error('Error fetching scenario choice', { error: err });
		return apiErrorResponse(err, 'Error fetching scenario choice', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _putHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.choiceId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'ScenarioChoice');

	try {
		const body = await request.json();
		const parsed = scenarioChoicesSchemas.apiUpdate.parse(body);
		const choice = await d1.updateScenarioChoice(id, parsed, userId, ctx.logger);
		return apiSuccessResponse(choice);
	} catch (err) {
		ctx.logger.error('Error updating scenario choice', { error: err });
		return apiErrorResponse(err, 'Error updating scenario choice', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _deleteHandler({ ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.choiceId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'ScenarioChoice');

	try {
		const choice = await d1.deleteScenarioChoice(id, userId, ctx.logger);
		return apiSuccessResponse(choice);
	} catch (err) {
		ctx.logger.error('Error deleting scenario choice', { error: err });
		return apiErrorResponse(err, 'Error deleting scenario choice', import.meta.env.DEV);
	}
}
