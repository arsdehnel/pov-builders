import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../about.less?url';

export default function Pages__about__values({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Values</h1>

				<div className="about-prose">
					<p>
						Values are the real things at stake in a debate. Not abstract principles, not talking points, but the concrete
						considerations that make a topic genuinely hard: what people stand to gain or lose, what they care about protecting,
						and where the legitimate tensions actually live.
					</p>
					<p>
						Each topic on POV Builders has a curated set of values drawn from the substance of the issue itself. The goal is to
						surface the considerations that show up across the range of positions on a topic, not just the ones that favor any
						particular stance. A value that only matters to one side of a debate probably isn&rsquo;t a value in this sense.
						It&rsquo;s a talking point.
					</p>
					<p>
						Values are what make stances comparable. Any coherent position on a topic has a relationship to each of its values: it
						prioritizes some, accepts trade-offs on others, and sometimes rejects the framing of one entirely. When you build a
						POV here, that relationship is part of what gets surfaced.
					</p>
				</div>
			</div>
		</StandardLayout>
	);
}
