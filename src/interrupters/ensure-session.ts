import { env } from 'cloudflare:workers';
import { saveSession } from '@arsdehnel/rwsdk-atp/browser-sessions';
import { getRequestInfo } from 'rwsdk/worker';

export async function ensureSession(): Promise<void> {
	const { ctx, request, response } = getRequestInfo();
	if (!ctx.session) {
		ctx.session = await saveSession(env, request.url, null, response.headers, {});
	}
}
