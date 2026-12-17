import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiFailure, apiSuccess } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { attributeGroupSnippetsSchemas } from '@/schemas';

export default {
	get: [requireAuthentication, requirePermissions('attribute-group-snippets:read'), _getHandler] as const,
	post: [requireAuthentication, requirePermissions('attribute-group-snippets:create'), _postHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _getHandler({ ctx, params }: RequestInfo): Promise<Response> {
	const groupId = params.groupId;
	if (!validateUuid(groupId)) throw new InvalidUUIDError(groupId, 'AttributeGroup');

	try {
		const data = await d1.getAttributeGroupSnippetsByGroupId(groupId, ctx.logger);
		return apiSuccess(data);
	} catch (err) {
		ctx.logger.error('Error fetching attribute group snippets', { error: err });
		return apiFailure(err, 'Error fetching attribute group snippets', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _postHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const groupId = params.groupId;
	if (!validateUuid(groupId)) throw new InvalidUUIDError(groupId, 'AttributeGroup');

	try {
		const body = await request.json();
		const { stanceId, text } = attributeGroupSnippetsSchemas.apiInsert.parse(body);
		const snippet = await d1.createAttributeGroupSnippet(groupId, stanceId, text, userId, ctx.logger);
		return apiSuccess(snippet, 201);
	} catch (err) {
		ctx.logger.error('Error creating attribute group snippet', { error: err });
		return apiFailure(err, 'Error creating attribute group snippet', import.meta.env.DEV);
	}
}
