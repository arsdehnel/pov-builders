'use server';

import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import { type ActionState, actionFailure, actionSuccess } from '@arsdehnel/rwsdk-atp/response';
import { requestInfo, serverAction } from 'rwsdk/worker';
import { requireAuthentication, requirePermissions } from '@/interrupters';
import { d1, pds } from '@/repositories';

export type AttributeGroupStanceSaveResult = { count: number };

export const saveAttributeGroupStance = serverAction([
	requireAuthentication,
	requirePermissions('views:update'),
	_saveAttributeGroupStance,
]);

/**
 * @private - exported for testing only, do not use directly
 */
export async function _saveAttributeGroupStance(data: {
	topicId: string;
	attributeGroupId: string;
	stanceId: string;
}): Promise<ActionState<AttributeGroupStanceSaveResult>> {
	const { ctx } = requestInfo;

	if (!ctx.user) {
		return actionFailure<AttributeGroupStanceSaveResult>([
			{ severity: 'error', message: 'Not authenticated', code: 'NOT_AUTHENTICATED' },
		]);
	}

	const { id: userId, did } = ctx.user;

	let view: Awaited<ReturnType<typeof d1.getViewByUserIdAndTopicId>>;
	try {
		view = await d1.getViewByUserIdAndTopicId(userId, data.topicId, ctx.logger);
	} catch (error) {
		if (error instanceof NoRecordFoundError) {
			return actionFailure<AttributeGroupStanceSaveResult>([
				{ severity: 'error', message: 'No view found for this topic', code: 'NO_VIEW' },
			]);
		}
		ctx.logger.error('Failed to find view', { error });
		return actionFailure<AttributeGroupStanceSaveResult>(error, 'Failed to find view', import.meta.env.DEV);
	}

	try {
		const agvs = await d1.getAttributeGroupValuesByGroupId(data.attributeGroupId, ctx.logger);
		for (const agv of agvs) {
			await d1.upsertViewValue({ viewId: view.id, valueId: agv.valueId, stanceId: data.stanceId }, userId, ctx.logger);
		}
		if (did) {
			const viewValues = await d1.getViewValuesByViewId(view.id, ctx.logger);
			const { uri, cid } = await pds.syncViewAtpRecord(view, viewValues, did, ctx.logger);
			await d1.setViewAtpRecord(view.id, uri, cid, ctx.logger);
		}
		return actionSuccess<AttributeGroupStanceSaveResult>({ count: agvs.length });
	} catch (error) {
		ctx.logger.error('Failed to save attribute group stance', { error });
		return actionFailure<AttributeGroupStanceSaveResult>(error, 'Failed to save attribute group stance', import.meta.env.DEV);
	}
}
