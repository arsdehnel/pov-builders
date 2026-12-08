import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from './about.less?url';

export default function Pages__about({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<h1 className="about-heading">About POV Builders</h1>

				<nav className="about-nav-list">
					<a href="/about/inspiration" className="about-nav-item">
						<span className="about-nav-title">Our inspiration</span>
						<span className="about-nav-desc">The origin story and what drove this project.</span>
					</a>
					<a href="/about/sharing" className="about-nav-item">
						<span className="about-nav-title">Sharing your POV</span>
						<span className="about-nav-desc">How accounts work, publishing, and AT Protocol.</span>
					</a>
					<a href="/about/values" className="about-nav-item">
						<span className="about-nav-title">Values</span>
						<span className="about-nav-desc">The real things at stake in a topic and how we approach them.</span>
					</a>
					<a href="/about/stances" className="about-nav-item">
						<span className="about-nav-title">Stances</span>
						<span className="about-nav-desc">Coherent positions people actually hold and how we define them.</span>
					</a>
					<a href="/about/builders/survey" className="about-nav-item">
						<span className="about-nav-title">Builder: Survey</span>
						<span className="about-nav-desc">Walk through stances and values directly.</span>
					</a>
					<a href="/about/builders/choose-your-own-adventure" className="about-nav-item">
						<span className="about-nav-title">Builder: Choose Your Own Adventure</span>
						<span className="about-nav-desc">Work through real scenarios and let your choices do the talking.</span>
					</a>
				</nav>
			</div>
		</StandardLayout>
	);
}
