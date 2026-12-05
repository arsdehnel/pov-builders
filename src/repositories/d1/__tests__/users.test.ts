import { InvalidDIDError, InvalidUUIDError, NoRecordFoundError, RepositoryError } from '@arsdehnel/rwsdk-atp/errors';
import { createNoopLogger } from '@arsdehnel/rwsdk-atp/logger';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DatabaseOperationError, GuestUpgradeCollisionError } from '@/repositories/errors';
import { makeSpyLogger, makeUserRow, TEST_USER_ID } from './helpers';

const { selectFn, insertOcduFn, insertFn, updateFn } = vi.hoisted(() => ({
	selectFn: vi.fn(),
	insertOcduFn: vi.fn(),
	insertFn: vi.fn(),
	updateFn: vi.fn(),
}));

vi.mock('@/db', () => ({
	default: {
		select: () => ({ from: () => ({ where: selectFn }) }),
		insert: () => ({
			values: () => ({
				returning: insertFn,
				onConflictDoUpdate: () => ({ returning: insertOcduFn }),
			}),
		}),
		update: () => ({ set: () => ({ where: () => ({ returning: updateFn }) }) }),
	},
}));

import { createGuestUser, getUserById, upgradeGuestToAtpUser, upsertAtpUser } from '../users';

beforeEach(() => {
	selectFn.mockReset();
	insertOcduFn.mockReset();
	insertFn.mockReset();
	updateFn.mockReset();
});

describe('getUserById', () => {
	it('throws InvalidUUIDError for a non-UUID id without touching the DB', async () => {
		await expect(getUserById('not-a-uuid', createNoopLogger())).rejects.toBeInstanceOf(InvalidUUIDError);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('returns the user when found', async () => {
		const user = makeUserRow();
		selectFn.mockResolvedValue([user]);
		expect(await getUserById(TEST_USER_ID, createNoopLogger())).toEqual(user);
	});

	it('throws NoRecordFoundError when no user is found', async () => {
		selectFn.mockResolvedValue([]);
		await expect(getUserById(TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(NoRecordFoundError);
	});

	it('logs warn before throwing NoRecordFoundError', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		await expect(getUserById(TEST_USER_ID, logger)).rejects.toThrow();
		expect(logger.warn).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError (not a raw Error) when DB throws', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('connection lost'));
		await expect(getUserById(TEST_USER_ID, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(getUserById('bad', createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockResolvedValue([]);
		await expect(getUserById(TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		selectFn.mockRejectedValue(new Error('some DB error'));
		await expect(getUserById(TEST_USER_ID, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});

describe('upsertAtpUser', () => {
	it('throws InvalidDIDError for an invalid DID without touching the DB', async () => {
		await expect(upsertAtpUser('not-a-did', null, null, createNoopLogger())).rejects.toBeInstanceOf(InvalidDIDError);
		expect(insertOcduFn).not.toHaveBeenCalled();
	});

	it('returns the upserted user', async () => {
		const user = makeUserRow();
		insertOcduFn.mockResolvedValue([user]);
		expect(await upsertAtpUser('did:plc:testuser123', 'test.bsky.social', null, createNoopLogger())).toEqual(user);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertOcduFn.mockResolvedValue([makeUserRow()]);
		await upsertAtpUser('did:plc:testuser123', 'test.bsky.social', null, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError (not a raw Error) when DB throws', async () => {
		const logger = makeSpyLogger();
		insertOcduFn.mockRejectedValue(new Error('DB constraint error'));
		await expect(upsertAtpUser('did:plc:testuser123', null, null, logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('throws NoRecordFoundError with code 500 when the upsert returns no rows', async () => {
		insertOcduFn.mockResolvedValue([]);
		const err = await upsertAtpUser('did:plc:testuser123', null, null, createNoopLogger()).catch(e => e);
		expect(err).toBeInstanceOf(NoRecordFoundError);
		expect((err as NoRecordFoundError).code).toBe(500);
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(upsertAtpUser('bad-did', null, null, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
		insertOcduFn.mockRejectedValue(new Error('DB error'));
		await expect(upsertAtpUser('did:plc:testuser123', null, null, createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});

describe('createGuestUser', () => {
	it('returns the created guest user', async () => {
		const user = makeUserRow({ did: null, role: 'GUEST' });
		insertFn.mockResolvedValue([user]);
		expect(await createGuestUser(createNoopLogger())).toEqual(user);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		insertFn.mockResolvedValue([makeUserRow({ did: null, role: 'GUEST' })]);
		await createGuestUser(logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when DB throws', async () => {
		const logger = makeSpyLogger();
		insertFn.mockRejectedValue(new Error('DB error'));
		await expect(createGuestUser(logger)).rejects.toBeInstanceOf(DatabaseOperationError);
		expect(logger.error).toHaveBeenCalled();
	});

	it('throws NoRecordFoundError with code 500 when insert returns no rows', async () => {
		insertFn.mockResolvedValue([]);
		const err = await createGuestUser(createNoopLogger()).catch(e => e);
		expect(err).toBeInstanceOf(NoRecordFoundError);
		expect((err as NoRecordFoundError).code).toBe(500);
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		insertFn.mockRejectedValue(new Error('DB error'));
		await expect(createGuestUser(createNoopLogger())).rejects.toBeInstanceOf(RepositoryError);
	});
});

describe('upgradeGuestToAtpUser', () => {
	it('throws InvalidUUIDError for a non-UUID userId without touching the DB', async () => {
		await expect(upgradeGuestToAtpUser('not-a-uuid', 'did:plc:abc', null, null, createNoopLogger())).rejects.toBeInstanceOf(
			InvalidUUIDError,
		);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('throws InvalidDIDError for an invalid DID without touching the DB', async () => {
		await expect(upgradeGuestToAtpUser(TEST_USER_ID, 'not-a-did', null, null, createNoopLogger())).rejects.toBeInstanceOf(
			InvalidDIDError,
		);
		expect(selectFn).not.toHaveBeenCalled();
	});

	it('throws GuestUpgradeCollisionError when the DID already exists', async () => {
		selectFn.mockResolvedValue([makeUserRow()]);
		await expect(
			upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', null, null, createNoopLogger()),
		).rejects.toBeInstanceOf(GuestUpgradeCollisionError);
		expect(updateFn).not.toHaveBeenCalled();
	});

	it('returns the upgraded user when no collision', async () => {
		const upgraded = makeUserRow({ did: 'did:plc:testuser123', role: 'BASIC' });
		selectFn.mockResolvedValue([]);
		updateFn.mockResolvedValue([upgraded]);
		expect(
			await upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', 'test.bsky.social', null, createNoopLogger()),
		).toEqual(upgraded);
	});

	it('calls logger.debug and logger.info on success', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		updateFn.mockResolvedValue([makeUserRow()]);
		await upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', null, null, logger);
		expect(logger.debug).toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when the collision check query fails', async () => {
		const logger = makeSpyLogger();
		selectFn.mockRejectedValue(new Error('DB error'));
		await expect(upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', null, null, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});

	it('throws DatabaseOperationError when the update fails', async () => {
		const logger = makeSpyLogger();
		selectFn.mockResolvedValue([]);
		updateFn.mockRejectedValue(new Error('DB error'));
		await expect(upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', null, null, logger)).rejects.toBeInstanceOf(
			DatabaseOperationError,
		);
		expect(logger.error).toHaveBeenCalled();
	});

	it('throws NoRecordFoundError with code 500 when update returns no rows', async () => {
		selectFn.mockResolvedValue([]);
		updateFn.mockResolvedValue([]);
		const err = await upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', null, null, createNoopLogger()).catch(e => e);
		expect(err).toBeInstanceOf(NoRecordFoundError);
		expect((err as NoRecordFoundError).code).toBe(500);
	});

	it('honours the convention: all throws are RepositoryError subclasses', async () => {
		await expect(upgradeGuestToAtpUser('bad', 'did:plc:abc', null, null, createNoopLogger())).rejects.toBeInstanceOf(
			RepositoryError,
		);
		await expect(upgradeGuestToAtpUser(TEST_USER_ID, 'bad-did', null, null, createNoopLogger())).rejects.toBeInstanceOf(
			RepositoryError,
		);
		selectFn.mockResolvedValue([makeUserRow()]);
		await expect(
			upgradeGuestToAtpUser(TEST_USER_ID, 'did:plc:testuser123', null, null, createNoopLogger()),
		).rejects.toBeInstanceOf(RepositoryError);
	});
});
