import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import type { ScenarioDBRead } from '@/types';
import CyoaScenarios from './_cyoa-scenarios';
import cyoaStylesUrl from './cyoa.less?url';

function pickFiveFromDifferentValues(scenarios: ScenarioDBRead[]): ScenarioDBRead[] {
	// Group by valueId, keeping first scenario per value
	const byValue = new Map<string, ScenarioDBRead>();
	for (const scenario of scenarios) {
		if (!byValue.has(scenario.valueId)) {
			byValue.set(scenario.valueId, scenario);
		}
	}

	// Shuffle the unique-value candidates
	const candidates = [...byValue.values()];
	for (let i = candidates.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[candidates[i], candidates[j]] = [candidates[j], candidates[i]];
	}

	return candidates.slice(0, 5);
}

export default async function Pages__builders__choose_your_own_adventure__index({
	ctx,
}: RequestInfo): Promise<React.JSX.Element> {
	if (!ctx.topic) {
		return (
			<StandardLayout siteSection="builders" ctx={ctx}>
				<div className="cyoa-page">
					<p>Please select a topic to begin.</p>
				</div>
			</StandardLayout>
		);
	}

	if (ctx.user) {
		try {
			const view = await d1.getViewByUserIdAndTopicId(ctx.user.id, ctx.topic.id, ctx.logger);
			if (view.overallStanceId) {
				throw new Response(null, { status: 302, headers: { Location: '/builders/choose-your-own-adventure/reflect' } });
			}
		} catch (err) {
			if (!(err instanceof NoRecordFoundError)) throw err;
		}
	}

	const allScenarios = await d1.getScenariosByTopicId(ctx.topic.id, ctx.logger);
	const featured = pickFiveFromDifferentValues(allScenarios);

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={cyoaStylesUrl} precedence="page" />
			<div className="cyoa-page">
				<div className="cyoa-hero">
					<h1>Choose Your Own Adventure</h1>
					<p>
						Inspired by those books from the 1990s where you&apos;d flip to page 47 and immediately fall into a pit. This
						isn&apos;t quite that — there are no pits, no bad endings, and you can&apos;t accidentally release the kraken. But the
						spirit is the same: you&apos;re the one making the calls.
					</p>
					<p>
						Work through real scenarios on {ctx.topic.title} and see where your choices land you. Each one is a genuine tradeoff —
						no right answers, just yours.
					</p>
					<p className="cyoa-start-line">Where would you like to start your adventure?</p>
				</div>

				<CyoaScenarios initial={featured} all={allScenarios} />
			</div>
		</StandardLayout>
	);
}
