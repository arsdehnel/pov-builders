'use server';

import { env } from 'cloudflare:workers';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { type ActionState, actionFailure, actionSuccess } from '@arsdehnel/rwsdk-atp/response';
import { requestInfo, serverAction } from 'rwsdk/worker';
import { d1, pds } from '@/repositories';
import type { ViewDBRead } from '@/types';

export type ViewSaveResult = { view: ViewDBRead };

// No requireAuthentication — guest user creation is handled inline in _saveView.
// All authenticated roles (GUEST, BASIC, ADMIN) may create/update views.
export const saveView = serverAction([_saveView]);

/**
 * @private - exported for testing only, do not use directly
 */
export async function _saveView(data: { topicId: string; overallStanceId: string }): Promise<ActionState<ViewSaveResult>> {
	const { ctx, request, response } = requestInfo;

	if (!ctx.user) {
		const guest = await d1.createGuestUser(ctx.logger);
		// this session SHOULD NEVER be null because of the ensureSession interrupter but since that is on page load and
		// this is a server action they aren't explicitly linked and thus we check
		await saveSession(env, request.url, ctx.session?.sessionId ?? null, response.headers, { userId: guest.id, did: null });
		ctx.user = guest;
	}

	const { id: userId, did } = ctx.user;

	try {
		const view = await d1.upsertView(data, userId, ctx.logger);
		if (did) {
			const { uri, cid } = await pds.syncViewAtpRecord(view, [], did, ctx.logger);
			await d1.setViewAtpRecord(view.id, uri, cid, ctx.logger);
		}
		return actionSuccess<ViewSaveResult>({ view });
	} catch (error) {
		ctx.logger.error('Failed to save view', { error });
		return actionFailure<ViewSaveResult>(error, 'Failed to save view', import.meta.env.DEV);
	}
}
