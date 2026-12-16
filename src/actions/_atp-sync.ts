import { AtpOperationError, MissingAtpRecordError } from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { d1, pds } from '@/repositories';
import type { NoticePayload, ViewDBRead, ViewValueDBRead } from '@/types';

/**
 * Syncs a view to AT Protocol and saves the resulting URI/CID back to D1.
 * Returns a NoticePayload if the sync failed in a way the user should know about,
 * or undefined if it succeeded or was silently skipped (content not yet published).
 */
export async function syncViewToAtp(
	view: ViewDBRead,
	viewValues: ViewValueDBRead[],
	did: string,
	logger: Logger,
): Promise<NoticePayload | undefined> {
	try {
		const { uri, cid } = await pds.syncViewAtpRecord(view, viewValues, did, logger);
		await d1.setViewAtpRecord(view.id, uri, cid, logger);
		return undefined;
	} catch (atpError) {
		if (atpError instanceof MissingAtpRecordError) {
			// Topic or stance not yet published to ATP — expected before a topic goes live.
			// The view is saved in D1; atpUri will remain null until the content is published.
			logger.warn('ATP sync skipped: topic or stance has no ATP record yet', { error: atpError });
			return undefined;
		}

		if (atpError instanceof AtpOperationError) {
			const { retryable } = atpError;
			logger.error('ATP sync failed', { error: atpError, retryable });
			return retryable
				? {
						type: 'warn',
						title: 'Saved — AT Protocol sync failed',
						body: 'Your view was saved to your profile. The AT Protocol sync failed due to a temporary issue — select your stance again to retry.',
					}
				: {
						type: 'error',
						title: 'Saved — AT Protocol sync failed',
						body: 'Your view was saved to your profile, but could not be synced to AT Protocol. This is unlikely to resolve on its own and may require attention to your account settings.',
					};
		}

		// Unexpected ATP sync error (e.g. library compatibility, network, identity resolution).
		// D1 save succeeded — treat as non-retryable notice rather than failing the action.
		logger.error('ATP sync failed with unexpected error', { error: atpError });
		return {
			type: 'error',
			title: 'Saved — AT Protocol sync failed',
			body: 'Your view was saved to your profile, but the AT Protocol sync encountered an unexpected error. This may require attention.',
		};
	}
}
