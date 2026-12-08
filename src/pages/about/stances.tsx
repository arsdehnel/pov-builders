import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../about.less?url';

export default function Pages__about__stances({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Stances</h1>

				<div className="about-prose">
					<p>
						Stances are coherent positions people actually hold on a topic. Not strawmen, not extremes invented to make other
						positions look reasonable by comparison. These are honest attempts to represent the real range of perspectives that
						show up when thoughtful people engage with a complex issue.
					</p>
					<p>
						Each stance has a name, a description, and a defined relationship to the topic&rsquo;s values. That relationship is
						what distinguishes stances from each other: two positions might look similar on the surface but diverge sharply when
						you ask which values they prioritize and which trade-offs they accept.
					</p>
					<p>
						The goal in defining stances is to make it possible to find where you actually stand, not just where the available
						options suggest you should. A good set of stances covers the terrain honestly enough that someone who lands between
						two of them can say so, and that tells you something too.
					</p>
				</div>
			</div>
		</StandardLayout>
	);
}
