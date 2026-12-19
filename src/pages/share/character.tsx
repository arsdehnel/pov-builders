import type { RequestInfo } from 'rwsdk/worker';
import OverallStance from '@/components/overall-stance';
import StandardLayout from '@/layouts/standard';
import CharacterAttributeBuilder from '@/pages/builders/character/_character-attribute-builder';
import characterStylesUrl from '@/pages/builders/character/character.less?url';
import NotFound from '@/pages/not-found';
import { d1 } from '@/repositories';
import { resolveShareContext } from './_utils';

export default async function Pages__share__character({ ctx, params }: RequestInfo): Promise<React.JSX.Element> {
	const handle = params?.username as string | undefined;
	if (!handle) return NotFound({ ctx } as RequestInfo);

	const shareCtx = await resolveShareContext(handle, ctx.topic, ctx.logger);
	if (!shareCtx) return NotFound({ ctx } as RequestInfo);

	const { profileUser, view, topic } = shareCtx;

	if (!view.overallStanceId) return NotFound({ ctx } as RequestInfo);

	const [stances, attributeGroups, viewValues] = await Promise.all([
		d1.getStancesByTopicId(topic.id, ctx.logger),
		d1.getAttributeGroupsWithDetailsByTopicId(topic.id, ctx.logger),
		d1.getViewValuesByViewId(view.id, ctx.logger),
	]);

	const viewValueMap = new Map(viewValues.map(vv => [vv.valueId, vv.stanceId]));
	const initialChoices: Record<string, string | null> = {};
	for (const group of attributeGroups) {
		const stanceIds = [...new Set(group.values.map(v => viewValueMap.get(v.id)).filter(id => id !== undefined))];
		initialChoices[group.id] = stanceIds.length === 1 ? (stanceIds[0] ?? null) : null;
	}

	const overallStance = stances.find(s => s.id === view.overallStanceId);
	const displayHandle = profileUser.handle ?? handle;

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={characterStylesUrl} precedence="page" />
			<div className="character-page">
				<p className="share-byline">{displayHandle}&rsquo;s character</p>
				<OverallStance
					stance={
						overallStance ? { icon: overallStance.icon, label: overallStance.label, color: overallStance.color } : undefined
					}
				/>
				<CharacterAttributeBuilder
					topicId={topic.id}
					stances={stances}
					attributeGroups={attributeGroups}
					initialChoices={initialChoices}
					readOnly
				/>
			</div>
		</StandardLayout>
	);
}
