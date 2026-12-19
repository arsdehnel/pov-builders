import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { RequestInfo } from 'rwsdk/worker';
import StanceRadioCards from '@/components/survey/stance-radio-cards';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import stanceRadioCardsStylesUrl from '../../../components/survey/stance-radio-cards.less?url';
import surveyStylesUrl from './survey.less?url';

export default async function Pages__builders__survey__overall({ ctx, request }: RequestInfo): Promise<React.JSX.Element> {
	if (!ctx.topic) {
		return <p>No topic set, cannot view the survey</p>;
	}

	// Redirect users who already have an overall stance, unless they're here to change it.
	const isChanging = new URL(request.url).searchParams.has('change');
	if (!isChanging && ctx.user) {
		let hasView = false;
		try {
			await d1.getViewByUserIdAndTopicId(ctx.user.id, ctx.topic.id, ctx.logger);
			hasView = true;
		} catch (err) {
			if (!(err instanceof NoRecordFoundError)) throw err;
		}
		if (hasView) {
			throw new Response(null, { status: 302, headers: { Location: '/builders/survey/reflect' } });
		}
	}

	const stancesFromDb = await d1.getStancesByTopicId(ctx.topic.id, ctx.logger);
	const stances = stancesFromDb.map(s => ({
		id: s.id,
		icon: s.icon,
		label: s.label,
		description: s.description,
		color: s.color,
	}));

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={surveyStylesUrl} precedence="page" />
			<link rel="stylesheet" href={stanceRadioCardsStylesUrl} precedence="component" />
			<div className="survey-view">
				<div className="survey-hero">
					<h1>Survey</h1>
					<p>
						The most direct path to a POV on {ctx.topic.title}. Pick the stance that best describes where you stand overall — gut
						reaction is fine — then work through each value underneath it to sharpen the picture.
					</p>
					<p>
						Each choice saves as you go. When you&rsquo;re done you&rsquo;ll have a reflect page showing where you landed on each
						value.
					</p>
					<p className="survey-start-line">Which of these best describes your overall stance on {ctx.topic.title}?</p>
				</div>
				<StanceRadioCards stances={stances} topicId={ctx.topic.id} name="stance" redirectTo="/builders/survey/reflect" />
			</div>
		</StandardLayout>
	);
}
