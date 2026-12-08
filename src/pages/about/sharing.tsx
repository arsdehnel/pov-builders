import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../about.less?url';

export default function Pages__about__sharing({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Sharing your POV</h1>

				<div className="about-prose">
					<p>
						Self-reflection is a real part of what this is for, and a POV you build here is useful even if you never share it. But
						sharing is a core part of where this is headed.
					</p>

					<section className="about-section">
						<h2 className="about-section-label">Guest vs. full account</h2>
						<p>
							You don&rsquo;t need an account to build a POV. Guest mode lets you work through any builder and your responses are
							saved for the session. You can keep building, revisit your results, and decide later whether to do anything with
							them.
						</p>
						<p>
							A full account ties your POV to a permanent identity. It&rsquo;s how you get a shareable profile and how your POV
							can travel beyond this app. Full accounts use{' '}
							<a href="https://atproto.com" target="_blank" rel="noopener noreferrer">
								AT Protocol
							</a>{' '}
							login, which means your existing Bluesky account works here.
						</p>
					</section>

					<section className="about-section">
						<h2 className="about-section-label">Your profile on POV Builders</h2>
						<p>
							With a full account, <strong>pov.builders/@yourhandle</strong> resolves to your POV listing: a public page showing
							the POVs you&rsquo;ve built and chosen to share. You control what&rsquo;s visible.
						</p>
					</section>

					<section className="about-section">
						<h2 className="about-section-label">Publishing to AT Protocol</h2>
						<p>
							When you&rsquo;re ready to share, POV Builders publishes your POV to the{' '}
							<a href="https://atproto.com" target="_blank" rel="noopener noreferrer">
								AT Protocol
							</a>
							, the open network that powers Bluesky. Topic data is published there too, so none of it is locked inside this app.
							Your POV can travel wherever the protocol reaches, and other apps built on the network can read and display it.
						</p>
						<p>Your data is yours. We will never sell it or share it with third parties. Sharing is always your choice.</p>
					</section>
				</div>
			</div>
		</StandardLayout>
	);
}
