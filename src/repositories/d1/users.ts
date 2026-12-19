import {
	DatabaseOperationError,
	GuestUpgradeCollisionError,
	InvalidDIDError,
	InvalidUUIDError,
	NoRecordFoundError,
	RepositoryError,
} from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { validateUuid } from '@arsdehnel/rwsdk-atp/utils';
import { isValidDid } from '@atproto/syntax';
import { and, eq, isNull, sql } from 'drizzle-orm';
import db from '@/db';
import { users } from '@/models';
import type { UserDBRead } from '@/types';

export async function getUserById(userId: string, logger: Logger): Promise<UserDBRead> {
	if (!validateUuid(userId)) {
		throw new InvalidUUIDError(userId, 'User');
	}

	logger.debug(`Fetching user ${userId}`);
	let user: UserDBRead | undefined;
	try {
		const matchedUsers = await db
			.select()
			.from(users)
			.where(and(eq(users.id, userId), isNull(users.deletedAt)));
		user = matchedUsers[0];
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching user ${userId}`, { error: err });
		throw new DatabaseOperationError(`fetching user ${userId}`, err);
	}

	if (!user) {
		logger.warn(`User ${userId} not found`);
		throw new NoRecordFoundError('User');
	}

	return user;
}

export async function getUserByHandle(handle: string, logger: Logger): Promise<UserDBRead> {
	logger.debug(`Fetching user by handle ${handle}`);
	let user: UserDBRead | undefined;
	try {
		const matched = await db
			.select()
			.from(users)
			.where(and(eq(users.handle, handle), isNull(users.deletedAt)));
		user = matched[0];
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error fetching user by handle ${handle}`, { error: err });
		throw new DatabaseOperationError(`fetching user by handle ${handle}`, err);
	}
	if (!user) {
		logger.warn(`User with handle ${handle} not found`);
		throw new NoRecordFoundError('User');
	}
	return user;
}

export async function upsertAtpUser(
	did: string,
	handle: string | null,
	actingUserId: string | null,
	logger: Logger,
): Promise<UserDBRead> {
	if (!isValidDid(did)) {
		throw new InvalidDIDError(did, 'User');
	}

	logger.debug(`Upserting ATP user ${did}`);
	let user: UserDBRead | undefined;
	try {
		const upsertedUsers = await db
			.insert(users)
			.values({
				did,
				handle: handle ?? null,
			})
			.onConflictDoUpdate({
				target: users.did,
				set: {
					handle: sql`COALESCE(excluded.handle, ${users.handle})`,
					updatedAt: new Date().toISOString(),
					updatedBy: actingUserId,
				},
			})
			.returning();
		user = upsertedUsers[0];
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error upserting ATP user ${did}`, { error: err });
		throw new DatabaseOperationError(`upserting ATP user ${did}`, err);
	}

	if (!user) {
		logger.warn(`Upsert for ATP user ${did} returned no rows`);
		throw new NoRecordFoundError('User', 500);
	}

	logger.info(`Upserted ATP user ${user.id}`);
	return user;
}

export async function createGuestUser(logger: Logger): Promise<UserDBRead> {
	logger.debug('Creating guest user');
	let user: UserDBRead | undefined;
	try {
		const insertedUsers = await db.insert(users).values({ role: 'GUEST' }).returning();
		user = insertedUsers[0];
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error('Error creating guest user', { error: err });
		throw new DatabaseOperationError('creating guest user', err);
	}

	if (!user) {
		logger.warn('Insert for guest user returned no rows');
		throw new NoRecordFoundError('User', 500);
	}

	logger.info(`Created guest user ${user.id}`);
	return user;
}

export async function upgradeGuestToAtpUser(
	userId: string,
	did: string,
	handle: string | null,
	actingUserId: string | null,
	logger: Logger,
): Promise<UserDBRead> {
	if (!validateUuid(userId)) {
		throw new InvalidUUIDError(userId, 'User');
	}
	if (!isValidDid(did)) {
		throw new InvalidDIDError(did, 'User');
	}

	logger.debug(`Checking for existing account with DID ${did}`);
	let existingWithDid: UserDBRead | undefined;
	try {
		const matches = await db
			.select()
			.from(users)
			.where(and(eq(users.did, did), isNull(users.deletedAt)));
		existingWithDid = matches[0];
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error checking DID collision for ${did}`, { error: err });
		throw new DatabaseOperationError(`checking DID collision for ${did}`, err);
	}

	if (existingWithDid) {
		logger.warn(`Upgrade collision: DID ${did} already belongs to user ${existingWithDid.id}`);
		throw new GuestUpgradeCollisionError(did);
	}

	logger.debug(`Upgrading guest user ${userId} to ATP user with DID ${did}`);
	let user: UserDBRead | undefined;
	try {
		const updatedUsers = await db
			.update(users)
			.set({
				did,
				handle,
				role: 'BASIC',
				updatedAt: new Date().toISOString(),
				updatedBy: actingUserId,
			})
			.where(and(eq(users.id, userId), isNull(users.deletedAt)))
			.returning();
		user = updatedUsers[0];
	} catch (err) {
		if (err instanceof RepositoryError) throw err;
		logger.error(`Error upgrading guest user ${userId}`, { error: err });
		throw new DatabaseOperationError(`upgrading guest user ${userId}`, err);
	}

	if (!user) {
		logger.warn(`Upgrade for guest user ${userId} returned no rows`);
		throw new NoRecordFoundError('User', 500);
	}

	logger.info(`Upgraded guest user ${userId} to ATP user with DID ${did}`);
	return user;
}
