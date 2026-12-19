import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiFailure, apiSuccess } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { attributeGroupsSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('attribute-groups:read'), _getHandler] as const,
	post: [requireAuthentication, requirePermissions('attribute-groups:create'), _postHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const topicId = params.topicId;
	if (!validateUuid(topicId)) throw new InvalidUUIDError(topicId, 'Topic');

	try {
		const data = await d1.getAttributeGroupsByTopicId(topicId, ctx.logger);
		return apiSuccess(data);
	} catch (err) {
		ctx.logger.error('Error fetching attribute groups', { error: err });
		return apiFailure(err, 'Error fetching attribute groups', import.meta.env.DEV);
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
		const parsed = attributeGroupsSchemas.apiInsert.parse(body);
		const group = await d1.createAttributeGroup(topicId, parsed, userId, ctx.logger);
		return apiSuccess(group, 201);
	} catch (err) {
		ctx.logger.error('Error creating attribute group', { error: err });
		return apiFailure(err, 'Error creating attribute group', import.meta.env.DEV);
	}
}
