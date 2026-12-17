import { InvalidUUIDError } from '@arsdehnel/rwsdk-atp/errors';
import { apiFailure, apiSuccess } from '@arsdehnel/rwsdk-atp/response';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import type { RequestInfo } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1 } from '@/repositories';
import { attributeGroupSnippetsSchemas } from '@/schemas';

export default {
	put: [requireAuthentication, requirePermissions('attribute-group-snippets:update'), _putHandler] as const,
	delete: [requireAuthentication, requirePermissions('attribute-group-snippets:delete'), _deleteHandler] as const,
};

/**
 * @private - exported for testing only, do not use directly
 */
export async function _putHandler({ request, ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.snippetId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'AttributeGroupSnippet');

	try {
		const body = await request.json();
		const { text } = attributeGroupSnippetsSchemas.apiUpdate.parse(body);
		const snippet = await d1.updateAttributeGroupSnippet(id, text, userId, ctx.logger);
		return apiSuccess(snippet);
	} catch (err) {
		ctx.logger.error('Error updating attribute group snippet', { error: err });
		return apiFailure(err, 'Error updating attribute group snippet', import.meta.env.DEV);
	}
}

/**
 * @private - exported for testing only, do not use directly
 */
export async function _deleteHandler({ ctx, params }: RequestInfo): Promise<Response> {
	// biome-ignore lint/style/noNonNullAssertion: guaranteed by requireAuthentication interrupter
	const userId = ctx.user!.id;
	const id = params.snippetId;
	if (!validateUuid(id)) throw new InvalidUUIDError(id, 'AttributeGroupSnippet');

	try {
		const snippet = await d1.deleteAttributeGroupSnippet(id, userId, ctx.logger);
		return apiSuccess(snippet);
	} catch (err) {
		ctx.logger.error('Error deleting attribute group snippet', { error: err });
		return apiFailure(err, 'Error deleting attribute group snippet', import.meta.env.DEV);
	}
}
