import { InvalidUUIDError, NoRecordFoundError, TooManyRecordsFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import { and, eq, isNull, type OrderByOperators, sql } from 'drizzle-orm';
import db from '@/db';
import { views } from '@/models';
import type { ViewDBRead } from '@/types';

export async function upsertView(
	data: { topicId: string; overallStanceId?: string | null; label?: string },
	actingUserId: string,
	logger: Logger,
): Promise<ViewDBRead> {
	const label = data.label ?? 'Default';
	logger.debug(`Upserting view for user ${actingUserId} topic ${data.topicId} label ${label}`);

	const [result] = await db
		.insert(views)
		.values({
			userId: actingUserId,
			topicId: data.topicId,
			label,
			overallStanceId: data.overallStanceId ?? null,
			createdBy: actingUserId,
		})
		.onConflictDoUpdate({
			target: [views.userId, views.topicId, views.label],
			set: {
				overallStanceId: data.overallStanceId ?? null,
				updatedAt: sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`,
				updatedBy: actingUserId,
			},
		})
		.returning();

	logger.info(`Upserted view ${result.id}`);
	return result;
}

export async function setViewAtpRecord(id: string, atpUri: string, atpCid: string, logger: Logger): Promise<ViewDBRead> {
	if (!validateUuid(id)) {
		throw new InvalidUUIDError(id, 'View');
	}
	logger.debug(`Setting ATP record for view ${id}`);
	const updated = await db
		.update(views)
		.set({ atpUri, atpCid })
		.where(and(eq(views.id, id), isNull(views.deletedAt)))
		.returning();

	if (updated.length === 0) {
		throw new NoRecordFoundError('View');
	}

	logger.info(`Set ATP record for view ${id}: ${atpUri}`);
	return updated[0];
}

export async function getViewsByUserId(
	userId: string,
	logger: Logger,
): Promise<(ViewDBRead & { topic: { title: string; subdomain: string }; overallStance: { label: string } | null })[]> {
	logger.debug(`Fetching views for user ${userId}`);
	const results = await db.query.views.findMany({
		where: { userId, deletedAt: { isNull: true } },
		with: { topic: true, overallStance: true },
		orderBy: (v: typeof views, { desc: d }: OrderByOperators) => [d(v.createdAt)],
	});
	logger.debug(`Fetched ${results.length} views for user ${userId}`);
	return results as (ViewDBRead & { topic: { title: string; subdomain: string }; overallStance: { label: string } | null })[];
}

export async function getViewByUserIdAndTopicId(userId: string, topicId: string, logger: Logger): Promise<ViewDBRead> {
	logger.debug(`Fetching view for user ${userId} topic ${topicId}`);
	const results = await db
		.select()
		.from(views)
		.where(and(eq(views.userId, userId), eq(views.topicId, topicId), isNull(views.deletedAt)));

	if (results.length === 0) {
		throw new NoRecordFoundError('View');
	}
	if (results.length !== 1) {
		throw new TooManyRecordsFoundError('View', results.length, 1);
	}

	return results[0];
}
