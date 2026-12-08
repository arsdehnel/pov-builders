import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../../about.less?url';

export default function Pages__about__builders__survey({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Builder: Survey</h1>

				<div className="about-prose">
					<p>
						The Survey builder is the most direct way to build a POV. It starts with a simple question: which overall stance on
						this topic feels closest to where you stand? From there, it walks you through each of the topic&rsquo;s underlying
						values and asks how the stance you chose holds up against them.
					</p>
					<p>
						The result is a POV that shows not just where you landed, but how that position actually maps to the things that
						matter. Some values will align cleanly. Others might reveal places where your chosen stance requires a trade-off you
						hadn&rsquo;t thought through.
					</p>
					<p>
						The Survey is a good fit if you already have an intuition about where you stand and want to examine it honestly, or if
						you want a structured way to compare your position against the full terrain of a topic before committing to it.
					</p>
					<p>
						<a href="/builders/survey">Start the Survey →</a>
					</p>
				</div>
			</div>
		</StandardLayout>
	);
}
