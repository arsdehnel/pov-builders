import { ArrowRightIcon } from '@radix-ui/react-icons';
import type { RequestInfo } from 'rwsdk/worker';
import DSCard from '@/components/design-system/card/ds-card';
import { topicUrl } from '@/data/navigation';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import homeStylesUrl from './home.less?url';

export default async function Pages__home({ ctx, request }: RequestInfo): Promise<React.JSX.Element> {
	const hostname = new URL(request.url).hostname;

	if (ctx.topic) {
		return (
			<StandardLayout siteSection="home" ctx={ctx}>
				<link rel="stylesheet" href={homeStylesUrl} precedence="page" />
				<div className="home-hero">
					<div className="home-hero-inner">
						<h1>{ctx.topic.title}</h1>
						{ctx.topic.description && <p>{ctx.topic.description}</p>}
					</div>
				</div>
				<div className="home-content">
					<div className="home-topic-builders">
						<h2 className="home-section-heading">Build your POV</h2>
						<div className="home-topic-builder-actions">
							<a href="/builders/survey" className="btn-outline home-topic-builder-link">
								Survey <ArrowRightIcon aria-hidden />
							</a>
							<a href="/builders/choose-your-own-adventure" className="btn-outline home-topic-builder-link">
								Choose Your Own Adventure <ArrowRightIcon aria-hidden />
							</a>
						</div>
					</div>
				</div>
			</StandardLayout>
		);
	}

	const topics = await d1.getTopics(ctx.logger);

	return (
		<StandardLayout siteSection="home" ctx={ctx}>
			<link rel="stylesheet" href={homeStylesUrl} precedence="page" />
			<div className="home-hero">
				<div className="home-hero-inner">
					<h1>Build your POV</h1>
					<p>
						Build your POV on the topics that matter. Share it verifiably with the world via AT Protocol, with full control over
						your own data.
					</p>
				</div>
			</div>
			<div className="home-content">
				<h2 className="home-section-heading">Topics</h2>
				<ul className="home-topics-grid">
					{topics.map(topic => (
						<li key={topic.id} className="home-topic-item">
							<DSCard title={topic.title} alignment="vertical" userPermissions={[]}>
								<p>{topic.description}</p>
								<a href={topicUrl(topic.subdomain, hostname)} className="btn-outline home-topic-explore">
									Explore <ArrowRightIcon aria-hidden />
								</a>
							</DSCard>
						</li>
					))}
				</ul>
			</div>
		</StandardLayout>
	);
}
