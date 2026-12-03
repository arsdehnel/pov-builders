import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiErrorResponse, apiSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { scenariosSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('scenarios:read'), _getHandler] as const,
	put: [requireAuthentication, requirePermissions('scenarios:update'), _putHandler] as const,
	delete: [requireAuthentication, requirePermissions('scenarios:delete'), _deleteHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const id = params.scenarioId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'Scenario');

	try {
		const scenario = await d1.getScenarioById(id, ctx.logger);
		return apiSuccessResponse(scenario);
	} catch (err) {
		ctx.logger.error('Error fetching scenario', { error: err });
		return apiErrorResponse(err, 'Error fetching scenario', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _putHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.scenarioId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'Scenario');

	try {
		const body = await request.json();
		const parsed = scenariosSchemas.apiUpdate.parse(body);
		const scenario = await d1.updateScenario(id, parsed, userId, ctx.logger);
		return apiSuccessResponse(scenario);
	} catch (err) {
		ctx.logger.error('Error updating scenario', { error: err });
		return apiErrorResponse(err, 'Error updating scenario', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _deleteHandler({ ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.scenarioId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'Scenario');

	try {
		const scenario = await d1.deleteScenario(id, userId, ctx.logger);
		return apiSuccessResponse(scenario);
	} catch (err) {
		ctx.logger.error('Error deleting scenario', { error: err });
		return apiErrorResponse(err, 'Error deleting scenario', import.meta.env.DEV);
	}
}
