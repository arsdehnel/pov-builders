import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiFailure, apiSuccess } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { attributeGroupsSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('attribute-groups:read'), _getHandler] as const,
	put: [requireAuthentication, requirePermissions('attribute-groups:update'), _putHandler] as const,
	delete: [requireAuthentication, requirePermissions('attribute-groups:delete'), _deleteHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const id = params.groupId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'AttributeGroup');

	try {
		const group = await d1.getAttributeGroupById(id, ctx.logger);
		return apiSuccess(group);
	} catch (err) {
		ctx.logger.error('Error fetching attribute group', { error: err });
		return apiFailure(err, 'Error fetching attribute group', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _putHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.groupId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'AttributeGroup');

	try {
		const body = await request.json();
		const parsed = attributeGroupsSchemas.apiUpdate.parse(body);
		const group = await d1.updateAttributeGroup(id, parsed, userId, ctx.logger);
		return apiSuccess(group);
	} catch (err) {
		ctx.logger.error('Error updating attribute group', { error: err });
		return apiFailure(err, 'Error updating attribute group', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _deleteHandler({ ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.groupId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'AttributeGroup');

	try {
		const group = await d1.deleteAttributeGroup(id, userId, ctx.logger);
		return apiSuccess(group);
	} catch (err) {
		ctx.logger.error('Error deleting attribute group', { error: err });
		return apiFailure(err, 'Error deleting attribute group', import.meta.env.DEV);
	}
}
