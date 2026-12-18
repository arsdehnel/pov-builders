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

	let overallStanceId: string | null = null;
	try {
		const view = await d1.getViewByUserIdAndTopicId(ctx.user.id, ctx.topic.id, ctx.logger);
		overallStanceId = view.overallStanceId ?? null;
	} catch (err) {
		if (err instanceof NoRecordFoundError) {
			throw new Response(null, { status: 302, headers: { Location: '/builders/character' } });
		}
		throw err;
	}

	if (!overallStanceId) {
		throw new Response(null, { status: 302, headers: { Location: '/builders/character' } });
	}

	const [stances, attributeGroups] = await Promise.all([
		d1.getStancesByTopicId(ctx.topic.id, ctx.logger),
		d1.getAttributeGroupsWithDetailsByTopicId(ctx.topic.id, ctx.logger),
	]);

	const overallStance = stances.find(s => s.id === overallStanceId);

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
				<CharacterAttributeBuilder stances={stances} attributeGroups={attributeGroups} initialStanceId={overallStanceId} />
			</div>
		</StandardLayout>
	);
}
