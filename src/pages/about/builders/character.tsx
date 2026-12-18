import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../../about.less?url';

export default function Pages__about__builders__character({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Builder: Character Builder</h1>

				<div className="about-prose">
					<p>
						The Character Builder gives you a persona — a named character with a distinct worldview — as a starting point for your
						POV. It&rsquo;s designed for people who think better through archetypes than through abstract positions.
					</p>
					<p>
						Start by picking the persona that feels closest to your gut take on the topic. Each one has a character name, a
						one-line tagline, and a short bio that describes the worldview of someone who holds that stance. No persona is better
						than the others — they&rsquo;re just different honest positions.
					</p>
					<p>
						After you pick a persona, the attribute builder lets you shape the details: for each cluster of values in the topic,
						you can confirm your persona&rsquo;s default stance or switch to a different one. The result is a character sheet that
						reflects where you actually land, not just your starting point.
					</p>
					<p>
						<a href="/builders/character">Start the Character Builder →</a>
					</p>
				</div>
			</div>
		</StandardLayout>
	);
}
