import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiFailure, apiSuccess } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';

export default {
	delete: [requireAuthentication, requirePermissions('attribute-group-values:delete'), _deleteHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _deleteHandler({ ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.agvId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'AttributeGroupValue');

	try {
		const row = await d1.deleteAttributeGroupValue(id, userId, ctx.logger);
		return apiSuccess(row);
	} catch (err) {
		ctx.logger.error('Error removing value from attribute group', { error: err });
		return apiFailure(err, 'Error removing value from attribute group', import.meta.env.DEV);
	}
}
