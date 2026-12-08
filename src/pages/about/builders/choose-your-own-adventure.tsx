import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../../about.less?url';

export default function Pages__about__builders__choose_your_own_adventure({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Builder: Choose Your Own Adventure</h1>

				<div className="about-prose">
					<p>
						The Choose Your Own Adventure builder works through a topic via real-world scenarios. Each one presents a situation
						you might actually face and asks what you&rsquo;d do. Your choices do the talking.
					</p>
					<p>
						Behind each choice is a stance. As you work through scenarios, a picture builds of which positions you naturally reach
						for when it&rsquo;s concrete and specific rather than abstract and general. At the end, you see which stances your
						choices aligned with most, and where your responses clustered across the topic&rsquo;s values.
					</p>
					<p>
						This builder is a good fit if you find abstract position-taking hard to trust, or if you want to see how your
						instincts in real situations map back to a coherent POV. Sometimes the scenario you find easiest to decide reveals
						more than any poll ever could.
					</p>
					<p>
						<a href="/builders/choose-your-own-adventure">Start Choose Your Own Adventure →</a>
					</p>
				</div>
			</div>
		</StandardLayout>
	);
}
