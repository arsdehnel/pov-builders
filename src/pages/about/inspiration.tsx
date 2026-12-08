import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import aboutStylesUrl from '../about.less?url';

export default function Pages__about__inspiration({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="about" ctx={ctx}>
			<link rel="stylesheet" href={aboutStylesUrl} precedence="page" />
			<div className="page-body about-body">
				<a href="/about" className="about-back">
					← About
				</a>
				<h1 className="about-heading">Our inspiration</h1>

				<div className="about-prose">
					<p>
						The origin story of this app starts with my own personal distaste for the AI infatuation of the past few years. I read
						the stories about water consumption, heard the news of layoffs and job replacement, and lived the life of a software
						engineer being told AI could make me as productive as a whole team of software engineers. I wasn&rsquo;t sure what to
						believe, but as with all things the truth is likely somewhere in the middle. And as a software engineer it
						wasn&rsquo;t something that could just be ignored, so it meant doing the homework.
					</p>
					<p>
						Early in that process I came across{' '}
						<a
							href="https://truthforteachers.com/truth-for-teachers-podcast/the-truth-about-ai-impact-on-environment-finding-your-ethical-stance-as-an-educator/"
							target="_blank"
							rel="noopener noreferrer"
						>
							a podcast interview
						</a>{' '}
						with{' '}
						<a href="https://drkarenboyd.com/" target="_blank" rel="noopener noreferrer">
							Dr. Karen Boyd
						</a>{' '}
						about her then-upcoming book,{' '}
						<a href="https://drkarenboyd.com/" target="_blank" rel="noopener noreferrer">
							<em>Amplify Good Work</em>
						</a>
						. She was smart and honest about all of it: the history, the hype, the costs, the genuine potential. Not alarmist, not
						a booster. It was the first time AI felt like something I could actually think through rather than just react to.
					</p>
					<p>
						I ordered the book. It was sometimes a slow read. The subject would get heavy and I&rsquo;d need to put it down for a
						while. But her framework for approaching these topics stuck with me. When I finished, I wrote her a note through her
						blog. We ended up talking, and I shared some early sketches of what became this app. Her feedback, plus conversations
						with family and friends, shaped what you&rsquo;re looking at now.
					</p>
				</div>
			</div>
		</StandardLayout>
	);
}
