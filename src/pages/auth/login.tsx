import { env } from 'cloudflare:workers';
import { getOAuthClient, type NodeOAuthClient } from '@arsdehnel/rwsdk-atp/auth';
import type { RequestInfo } from 'rwsdk/worker';
import { DSAlert } from '@/components/design-system';
import { LoginForm } from '@/components/login-form';
import StandardLayout from '@/layouts/standard';
import loginStylesUrl from './login.less?url';

const LOGIN_ERRORS: Record<string, string> = {
	not_allowed: 'Your account is not currently permitted to access this site.',
};

export default async function Pages__auth__login({ ctx, request }: RequestInfo): Promise<React.JSX.Element> {
	const errorParam = new URL(request.url).searchParams.get('error');
	const errorMessage = errorParam ? (LOGIN_ERRORS[errorParam] ?? 'An error occurred during login.') : null;
	let did = ctx.session?.did ?? null;

	let userHandle: string | null = null;
	if (did) {
		let oauthClient: NodeOAuthClient | undefined;
		try {
			oauthClient = await getOAuthClient(env);
			const oauthSession = await oauthClient.restore(did);
			let userPdsUrl = oauthSession.serverMetadata.issuer;
			if (!userPdsUrl.startsWith('http')) {
				userPdsUrl = `https://${userPdsUrl}`;
			}
			const handleRes = await fetch(`${userPdsUrl}/xrpc/com.atproto.repo.describeRepo?repo=${did}`);
			if (handleRes.ok) {
				const handleData = (await handleRes.json()) as { handle?: string };
				userHandle = handleData.handle ?? null;
			}
		} catch (err) {
			console.log(`Error fetching session for did ${did}: ${err}`);
			if (oauthClient) {
				await oauthClient.revoke(did);
			}
			// this will force the user to re-login which might not be great but is better than an error
			did = null;
		}
	}

	return (
		<StandardLayout siteSection="home" ctx={ctx}>
			<link rel="stylesheet" href={loginStylesUrl} precedence="page" />
			{did ? (
				<div className="login-page">
					<div className="login-hero">
						<h1>Already signed in</h1>
						<p>You&apos;re logged in as {userHandle}.</p>
					</div>
				</div>
			) : (
				<div className="login-page">
					<div className="login-hero">
						<h1>Log In</h1>
						<p>
							Sign in to save your POV across browsers and devices, build a verifiable record of your positions, and share your
							perspective via AT Protocol.
						</p>
					</div>

					{errorMessage && <DSAlert variant="error">{errorMessage}</DSAlert>}

					<div className="login-section">
						<h2 className="login-section-heading">Just browsing?</h2>
						<div className="login-section-body login-section-body--single">
							<div>
								<p>
									You don&apos;t need an account to explore topics and build your POV. Guest access lets you work through builders
									and form your positions right away — no sign-in required.
								</p>
								<p>
									Keep in mind your progress is tied to this browser session. It won&apos;t carry over to other browsers or
									devices, and can&apos;t be shared or verified until you create an account.
								</p>
							</div>
						</div>
					</div>

					<div className="login-section">
						<h2 className="login-section-heading">Login to the Atmosphere</h2>
						<div className="login-section-body">
							<div>
								<p>
									POV Builders uses AT Protocol for identity. If you have a Bluesky account, that handle works here — as does any
									other AT Protocol identity.
								</p>
								<p>
									Enter your handle below and you&apos;ll be redirected to your identity provider to approve access, then returned
									here.
								</p>
							</div>
							<LoginForm />
						</div>
					</div>

					<div className="login-section">
						<h2 className="login-section-heading">More ways to sign in</h2>
						<div className="login-section-body login-section-body--single">
							<p className="login-coming-soon">Additional login options are on the way.</p>
						</div>
					</div>
				</div>
			)}
		</StandardLayout>
	);
}
