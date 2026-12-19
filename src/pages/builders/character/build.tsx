import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { RequestInfo } from 'rwsdk/worker';
import OverallStance from '@/components/overall-stance';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import CharacterAttributeBuilder from './_character-attribute-builder';
import characterStylesUrl from './character.less?url';

export default async function Pages__builders__character__build({ ctx }: RequestInfo): Promise<React.JSX.Element> {
	if (!ctx.topic || !ctx.user) {
		throw new Response(null, { status: 302, headers: { Location: '/builders/character' } });
	}

	let view: Awaited<ReturnType<typeof d1.getViewByUserIdAndTopicId>>;
	try {
		view = await d1.getViewByUserIdAndTopicId(ctx.user.id, ctx.topic.id, ctx.logger);
	} catch (err) {
		if (err instanceof NoRecordFoundError) {
			throw new Response(null, { status: 302, headers: { Location: '/builders/character' } });
		}
		throw err;
	}

	if (!view.overallStanceId) {
		throw new Response(null, { status: 302, headers: { Location: '/builders/character' } });
	}

	const [stances, attributeGroups, viewValues] = await Promise.all([
		d1.getStancesByTopicId(ctx.topic.id, ctx.logger),
		d1.getAttributeGroupsWithDetailsByTopicId(ctx.topic.id, ctx.logger),
		d1.getViewValuesByViewId(view.id, ctx.logger),
	]);

	const viewValueMap = new Map(viewValues.map(vv => [vv.valueId, vv.stanceId]));
	const initialChoices: Record<string, string | null> = {};
	for (const group of attributeGroups) {
		const stanceIds = [...new Set(group.values.map(v => viewValueMap.get(v.id)).filter(id => id !== undefined))];
		initialChoices[group.id] = stanceIds.length === 1 ? (stanceIds[0] ?? null) : null;
	}

	const overallStance = stances.find(s => s.id === view.overallStanceId);

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={characterStylesUrl} precedence="page" />
			<div className="character-page">
				<OverallStance
					stance={
						overallStance ? { icon: overallStance.icon, label: overallStance.label, color: overallStance.color } : undefined
					}
					changeHref="/builders/character"
				/>
				<details className="character-how-it-works">
					<summary className="character-how-it-works-toggle">How to build your character</summary>
					<ul className="character-how-it-works-body">
						<li>Each circle represents a dimension of your character — your approach to a specific area of this topic.</li>
						<li>
							The colored chips around each circle are stance options. Hover a chip to preview what it means for that dimension.
						</li>
						<li>Click a chip to record your stance. Your selection saves automatically.</li>
					</ul>
				</details>
				<CharacterAttributeBuilder
					topicId={ctx.topic.id}
					stances={stances}
					attributeGroups={attributeGroups}
					initialChoices={initialChoices}
				/>
			</div>
		</StandardLayout>
	);
}
