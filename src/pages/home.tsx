import { ArrowRightIcon } from '@radix-ui/react-icons';
import type { RequestInfo } from 'rwsdk/worker';
import { Term } from '@/components/term';
import { getTopicIndexComponent } from '@/content/topic-pages';
import { topicUrl, VIEW_MODES } from '@/data/navigation';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import homeStylesUrl from './home.less?url';

export default async function Pages__home({ ctx, request }: RequestInfo): Promise<React.JSX.Element> {
	const hostname = new URL(request.url).hostname;

	if (ctx.topic) {
		const TopicContent = getTopicIndexComponent(ctx.topic.subdomain);
		const topicLabel = ctx.topic.title === ctx.topic.title.toUpperCase() ? ctx.topic.title : ctx.topic.title.toLowerCase();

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
					{TopicContent ? (
						<div className="home-topic-layout">
							<div className="home-topic-main">
								<TopicContent components={{ Term }} />
							</div>
							<aside className="home-topic-sidebar">
								<h2 className="home-section-heading">Build your {topicLabel} POV</h2>
								<div className="home-topic-builder-list">
									{VIEW_MODES.map(mode => (
										<a key={mode.key} href={`/builders/${mode.key}`} className="card-link home-topic-builder-card">
											<span className="home-topic-builder-name">{mode.label}</span>
											<span className="home-topic-builder-desc">{mode.description.replace('a topic', topicLabel)}</span>
										</a>
									))}
								</div>
							</aside>
						</div>
					) : (
						<div className="home-topic-builders">
							<h2 className="home-section-heading">Build your {topicLabel} POV</h2>
							<div className="home-topic-builder-actions">
								<a href="/builders/survey" className="btn-outline home-topic-builder-link">
									Survey <ArrowRightIcon aria-hidden />
								</a>
								<a href="/builders/choose-your-own-adventure" className="btn-outline home-topic-builder-link">
									Choose Your Own Adventure <ArrowRightIcon aria-hidden />
								</a>
							</div>
						</div>
					)}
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
					<h1>Build a proper POV.</h1>
					<p>
						The topics worth talking about are more complex than quick-hit social posts and buzz-click headlines can represent.
						This is a space to work through where you actually stand: carefully, honestly, and in a way you can share.
					</p>
				</div>
			</div>

			<div className="home-body">
				<div className="home-left">
					<section className="home-section">
						<h2 className="section-label">Our approach</h2>
						<div className="home-section-body">
							<p>
								Every topic maps the real things at stake (
								<a href="/about/values">
									<em>values</em>
								</a>
								) and coherent positions people actually hold (
								<a href="/about/stances">
									<em>stances</em>
								</a>
								). Our builders are different ways to work through them and land somewhere honest:{' '}
								<a href="/about/builders/survey">Survey</a> and{' '}
								<a href="/about/builders/choose-your-own-adventure">Choose Your Own Adventure</a>.
							</p>
						</div>
					</section>

					<section className="home-section">
						<h2 className="section-label">Our inspiration</h2>
						<div className="home-section-body">
							<p>
								The goal here is a POV that&rsquo;s quick to build but honest and complete. AI was the first topic we built
								around, and{' '}
								<a href="https://drkarenboyd.com/" target="_blank" rel="noopener noreferrer">
									Dr. Karen Boyd&rsquo;s
								</a>{' '}
								careful framework for thinking about it was the original inspiration for this project.{' '}
								<a href="/about/inspiration">Read more.</a>
							</p>
						</div>
					</section>

					<section className="home-section">
						<h2 className="section-label">Sharing your POV</h2>
						<div className="home-section-body">
							<p>
								Building a POV is valuable on its own, but sharing is a core part of where this is headed.{' '}
								<a href="/about/sharing" title="Learn more about sharing your POV from our platform and the options available">
									Read more.
								</a>
							</p>
						</div>
					</section>
				</div>

				<div className="home-right">
					<h2 className="section-label">Topics</h2>
					{topics.map(topic => (
						<a key={topic.id} href={topicUrl(topic.subdomain, hostname)} className="card-link home-topic">
							<div className="home-topic-content">
								<h3 className="home-topic-title">{topic.title}</h3>
								{topic.description && <p className="home-topic-desc">{topic.description}</p>}
							</div>
							<div className="home-topic-arrow">
								Explore <ArrowRightIcon aria-hidden />
							</div>
						</a>
					))}
				</div>
			</div>
		</StandardLayout>
	);
}
