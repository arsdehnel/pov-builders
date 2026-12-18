import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import CharacterPersonaGallery from './_character-persona-gallery';
import characterStylesUrl from './character.less?url';

export default async function Pages__builders__character__index({ ctx }: RequestInfo): Promise<React.JSX.Element> {
	if (!ctx.topic) {
		return (
			<StandardLayout siteSection="builders" ctx={ctx}>
				<div className="character-page">
					<p>Please select a topic to begin.</p>
				</div>
			</StandardLayout>
		);
	}

	if (ctx.user) {
		try {
			const view = await d1.getViewByUserIdAndTopicId(ctx.user.id, ctx.topic.id, ctx.logger);
			if (view.overallStanceId) {
				throw new Response(null, { status: 302, headers: { Location: '/builders/character/build' } });
			}
		} catch (err) {
			if (!(err instanceof NoRecordFoundError)) throw err;
		}
	}

	const stances = await d1.getStancesByTopicId(ctx.topic.id, ctx.logger);

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={characterStylesUrl} precedence="page" />
			<div className="character-page">
				<div className="character-hero">
					<h1>Character Builder</h1>
					<p>
						Choose a persona that feels closest to your gut take on {ctx.topic.title}, then shape the details across specific
						areas. At the end you&rsquo;ll have a character sheet — yours to keep or share.
					</p>
					<p className="character-start-line">Which of these best describes how you approach {ctx.topic.title}?</p>
				</div>
				<CharacterPersonaGallery stances={stances} topicId={ctx.topic.id} />
			</div>
		</StandardLayout>
	);
}
