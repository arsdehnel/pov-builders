import { env } from 'cloudflare:workers';
import { getOAuthClient, type OAuthSession } from '@arsdehnel/rwsdk-atp/auth';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { GuestUpgradeCollisionError } from '@arsdehnel/rwsdk-atp/errors';
import type { RequestInfo } from 'rwsdk/worker';
import { d1 } from '@/repositories';

async function get({ ctx, request, response }: RequestInfo): Promise<Response> {
	const client = await getOAuthClient(env);
	let session: OAuthSession | undefined;
	try {
		({ session } = await client.callback(new URL(request.url).searchParams));
	} catch {
		ctx.logger.error('OAuth callback failed, redirecting to login to try again');
		response.headers.set('Location', '/auth/login');
		return new Response(null, { status: 302, headers: response.headers });
	}

	let handle: string | null = null;
	try {
		const issuer = session.serverMetadata.issuer.startsWith('http')
			? session.serverMetadata.issuer
			: `https://${session.serverMetadata.issuer}`;
		const describeRes = await fetch(`${issuer}/xrpc/com.atproto.repo.describeRepo?repo=${session.did}`);
		if (describeRes.ok) {
			const describeData = (await describeRes.json()) as { handle?: string };
			handle = describeData.handle ?? null;
		} else {
			ctx.logger.warn(`describeRepo returned ${describeRes.status} for ${session.did}`);
		}
	} catch (err) {
		ctx.logger.warn(`Could not fetch handle for ${session.did}: ${err}`);
	}

	const allowedDids = env.ALLOWED_DIDS
		? env.ALLOWED_DIDS.split(',')
				.map(d => d.trim())
				.filter(Boolean)
		: [];

	if (allowedDids.length > 0 && !allowedDids.includes(session.did)) {
		ctx.logger.warn(`Login rejected: DID ${session.did} not in allowlist`);
		response.headers.set('Location', '/auth/login?error=not_allowed');
		return new Response(null, { status: 302, headers: response.headers });
	}

	let savedUserId: string;

	if (ctx.user?.role === 'GUEST') {
		// Upgrading an existing guest session to a full ATP account
		try {
			const upgradedUser = await d1.upgradeGuestToAtpUser(ctx.user.id, session.did, handle, ctx.user.id, ctx.logger);
			savedUserId = upgradedUser.id;
			ctx.logger.info(`Upgraded guest user ${ctx.user.id} to ATP user with DID ${session.did}`);
		} catch (err) {
			if (err instanceof GuestUpgradeCollisionError) {
				ctx.logger.warn(`Guest upgrade collision for DID ${session.did}: account already exists`);
				response.headers.set('Location', '/auth/login?error=account_exists');
				return new Response(null, { status: 302, headers: response.headers });
			}
			throw err;
		}
	} else {
		// Normal login — create or update the ATP user record
		const upsertedUser = await d1.upsertAtpUser(session.did, handle, null, ctx.logger);
		savedUserId = upsertedUser.id;
		ctx.logger.info(`Upserted ATP user for did: ${session.did}`);
	}

	await saveSession(env, request.url, null, response.headers, { did: session.did, userId: savedUserId });
	ctx.logger.info(`Saved session for did: ${session.did}`);

	response.headers.set('Location', '/');
	return new Response(null, { status: 302, headers: response.headers });
}

export default {
	get,
};
