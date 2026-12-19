import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { Logger } from '@arsdehnel/rwsdk-atp/logger';
import { d1 } from '@/repositories';
import type { TopicDBRead, UserDBRead, ViewDBRead } from '@/types';

export type ShareContext = {
	profileUser: UserDBRead;
	view: ViewDBRead;
	topic: TopicDBRead;
};

/**
 * Resolves a share context from a Bluesky handle and topic.
 * Returns null when the handle doesn't exist, the user is a guest, or they
 * have no view for the given topic — the caller should render a 404.
 */
export async function resolveShareContext(
	handle: string,
	topic: TopicDBRead | undefined,
	logger: Logger,
): Promise<ShareContext | null> {
	let profileUser: UserDBRead;
	try {
		profileUser = await d1.getUserByHandle(handle, logger);
	} catch (err) {
		if (err instanceof NoRecordFoundError) return null;
		throw err;
	}

	// Guests have no handle and cannot have public share pages
	if (profileUser.role === 'GUEST') return null;

	if (!topic) return null;

	let view: ViewDBRead;
	try {
		view = await d1.getViewByUserIdAndTopicId(profileUser.id, topic.id, logger);
	} catch (err) {
		if (err instanceof NoRecordFoundError) return null;
		throw err;
	}

	return { profileUser, view, topic };
}
