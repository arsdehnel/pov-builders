'use server';

import { env } from 'cloudflare:workers';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { type ActionState, actionErrorResponse, actionSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { requestInfo, serverAction } from 'rwsdk/worker';
import { d1 } from '@/repositories';
import type { NoticePayload, ViewDBRead } from '@/types';
import { syncViewToAtp } from './_atp-sync';

export type ViewSaveResult = { view: ViewDBRead; notice?: NoticePayload };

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
		const notice = did ? await syncViewToAtp(view, [], did, ctx.logger) : undefined;
		return actionSuccessResponse<ViewSaveResult>({ view, notice });
	} catch (error) {
		ctx.logger.error('Failed to save view', { error });
		return actionErrorResponse<ViewSaveResult>(error, 'Failed to save view', import.meta.env.DEV);
	}
}
