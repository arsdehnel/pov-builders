'use server';

import { env } from 'cloudflare:workers';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import { type ActionState, actionErrorResponse, actionSuccessResponse } from '@arsdehnel/rwsdk-atp/response';
import { requestInfo, serverAction } from 'rwsdk/worker';
import { d1 } from '@/repositories';
import type { NoticePayload, ViewDBRead, ViewValueDBRead } from '@/types';
import { syncViewToAtp } from './_atp-sync';

export type ViewValueSaveResult = { viewValue: ViewValueDBRead; notice?: NoticePayload };

// No requireAuthentication — guest user creation is handled inline in _saveViewValue.
// All authenticated roles (GUEST, BASIC, ADMIN) may create/update view values.
export const saveViewValue = serverAction([_saveViewValue]);

/**
 * @private - exported for testing only, do not use directly
 */
export async function _saveViewValue(data: {
	topicId: string;
	valueId: string;
	stanceId: string;
}): Promise<ActionState<ViewValueSaveResult>> {
	const { ctx, request, response } = requestInfo;

	if (!ctx.user) {
		const guest = await d1.createGuestUser(ctx.logger);
		await saveSession(env, request.url, null, response.headers, { userId: guest.id, did: null });
		ctx.user = guest;
	}

	const { id: userId, did } = ctx.user;

	let view: ViewDBRead;
	try {
		view = await d1.getViewByUserIdAndTopicId(userId, data.topicId, ctx.logger);
	} catch (error) {
		if (error instanceof NoRecordFoundError) {
			return actionErrorResponse<ViewValueSaveResult>(
				error,
				'Please set your overall stance before selecting a stance for a specific value',
				import.meta.env.DEV,
			);
		}
		ctx.logger.error('Failed to find existing view', { error });
		return actionErrorResponse<ViewValueSaveResult>(error, 'Failed to find existing view', import.meta.env.DEV);
	}

	try {
		const viewValue = await d1.upsertViewValue(
			{ viewId: view.id, valueId: data.valueId, stanceId: data.stanceId },
			userId,
			ctx.logger,
		);
		const viewValues = await d1.getViewValuesByViewId(view.id, ctx.logger);
		const notice = did ? await syncViewToAtp(view, viewValues, did, ctx.logger) : undefined;
		return actionSuccessResponse<ViewValueSaveResult>({ viewValue, notice });
	} catch (error) {
		ctx.logger.error('Failed to save view value', { error });
		return actionErrorResponse<ViewValueSaveResult>(error, 'Failed to save view value', import.meta.env.DEV);
	}
}
