import { env } from 'cloudflare:workers';
import { getOAuthClient, getPasswordClient, PdsClient } from '@arsdehnel/rwsdk-atp/auth';

export async function getServicePdsClient(): Promise<PdsClient> {
	const session = await getPasswordClient(env);
	return new PdsClient(session);
}

export async function getUserPdsClient(did: string): Promise<PdsClient> {
	const oauthClient = await getOAuthClient(env);
	const session = await oauthClient.restore(did);
	return new PdsClient(session);
}
