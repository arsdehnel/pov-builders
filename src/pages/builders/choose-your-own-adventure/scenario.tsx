import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import cyoaStylesUrl from './cyoa.less?url';
import type { CyoaChoice } from './cyoa-choice-cards';
import CyoaChoiceCards from './cyoa-choice-cards';

export default async function Pages__builders__cyoa__scenario({ ctx, params }: RequestInfo): Promise<React.JSX.Element> {
	if (!ctx.topic) {
		return (
			<StandardLayout siteSection="builders" ctx={ctx}>
				<div className="page-body">
					<p className="empty-state">Please select a topic to continue.</p>
				</div>
			</StandardLayout>
		);
	}

	const scenario = await d1.getScenarioById(params.scenarioId, ctx.logger);

	const [choices, stances] = await Promise.all([
		d1.getScenarioChoicesByScenarioId(scenario.id, ctx.logger),
		d1.getStancesByTopicId(ctx.topic.id, ctx.logger),
	]);

	const stanceMap = new Map(stances.map(s => [s.id, s]));

	const choiceData: CyoaChoice[] = choices
		.sort((a, b) => a.order - b.order)
		.map(c => {
			const stance = stanceMap.get(c.stanceId);
			return {
				id: c.id,
				text: c.text,
				stanceIcon: stance?.icon ?? '',
				stanceColor: stance?.color ?? '#6b7280',
			};
		});

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={cyoaStylesUrl} precedence="page" />
			<div className="page-body">
				<div className="cyoa-scenario-view">
					<a href="/builders/choose-your-own-adventure" className="cyoa-scenario-back">
						← Back to scenarios
					</a>
					<h1 className="page-section-heading">{scenario.title}</h1>
					<div className="cyoa-scenario-prompt">
						<p>{scenario.text}</p>
					</div>
					<h2 className="cyoa-scenario-question">What do you do?</h2>
					<CyoaChoiceCards choices={choiceData} topicId={ctx.topic.id} scenarioId={scenario.id} />
				</div>
			</div>
		</StandardLayout>
	);
}
