import { NoRecordFoundError } from '@arsdehnel/rwsdk-atp/errors';
import type { RequestInfo } from 'rwsdk/worker';
import { STANCE_ICONS } from '@/content/icons-map';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import CyoaWanderButton from './_cyoa-wander-button';
import cyoaStylesUrl from './cyoa.less?url';

type StanceGroup = {
	stanceLabel: string;
	stanceColor: string;
	stanceIcon: string;
	scenarios: { scenarioId: string; title: string; choiceText: string }[];
};

type StanceWeight = { label: string; color: string; count: number };

function pickRandom<T>(arr: T[], n: number): T[] {
	const copy = [...arr];
	const result: T[] = [];
	while (result.length < n && copy.length > 0) {
		const idx = Math.floor(Math.random() * copy.length);
		const spliced = copy.splice(idx, 1);
		const item = spliced[0];
		if (item !== undefined) result.push(item);
	}
	return result;
}

export default async function Pages__builders__choose_your_own_adventure__reflect({
	ctx,
}: RequestInfo): Promise<React.JSX.Element> {
	if (!ctx.topic) {
		return (
			<StandardLayout siteSection="builders" ctx={ctx}>
				<div className="page-body">
					<p className="empty-state">Please select a topic to continue.</p>
				</div>
			</StandardLayout>
		);
	}

	if (!ctx.user) {
		throw new Response(null, { status: 302, headers: { Location: '/builders/choose-your-own-adventure' } });
	}

	const [stances, values, allScenarios] = await Promise.all([
		d1.getStancesByTopicId(ctx.topic.id, ctx.logger),
		d1.getValuesByTopicId(ctx.topic.id, ctx.logger),
		d1.getScenariosByTopicId(ctx.topic.id, ctx.logger),
	]);
	const stanceMap = new Map(stances.map(s => [s.id, s]));

	let overallStance: (typeof stances)[0] | undefined;
	let scenarioResponses: Awaited<ReturnType<typeof d1.getScenarioResponsesWithDetailsByViewId>> = [];
	let viewValues: Awaited<ReturnType<typeof d1.getViewValuesByViewId>> = [];

	try {
		const view = await d1.getViewByUserIdAndTopicId(ctx.user.id, ctx.topic.id, ctx.logger);
		overallStance = view.overallStanceId ? stanceMap.get(view.overallStanceId) : undefined;
		[scenarioResponses, viewValues] = await Promise.all([
			d1.getScenarioResponsesWithDetailsByViewId(view.id, ctx.logger),
			d1.getViewValuesByViewId(view.id, ctx.logger),
		]);
	} catch (err) {
		if (!(err instanceof NoRecordFoundError)) throw err;
	}

	const OverallIcon = overallStance ? STANCE_ICONS[overallStance.icon] : null;

	// Group scenario responses by stance, carrying scenarioId for revisit links
	const stanceGroupMap = new Map<string, StanceGroup>();
	for (const r of scenarioResponses) {
		const { label, color, icon } = r.scenarioChoice.stance;
		let group = stanceGroupMap.get(label);
		if (!group) {
			group = { stanceLabel: label, stanceColor: color, stanceIcon: icon, scenarios: [] };
			stanceGroupMap.set(label, group);
		}
		group.scenarios.push({ scenarioId: r.scenarioId, title: r.scenario.title, choiceText: r.scenarioChoice.text });
	}
	const stanceGroups = [...stanceGroupMap.values()];

	// Weighted stance breakdown for the bar
	const stanceBreakdown: StanceWeight[] = stanceGroups
		.map(g => ({ label: g.stanceLabel, color: g.stanceColor, count: g.scenarios.length }))
		.sort((a, b) => b.count - a.count);
	const totalResponses = stanceBreakdown.reduce((sum, s) => sum + s.count, 0);

	// Map valueId → stanceId for quick lookup
	const viewValueByValueId = new Map(viewValues.map(vv => [vv.valueId, vv.stanceId]));

	// Scenarios grouped by value for the Explore links
	const scenariosByValueId = new Map<string, (typeof allScenarios)[0][]>();
	for (const s of allScenarios) {
		const list = scenariosByValueId.get(s.valueId) ?? [];
		list.push(s);
		scenariosByValueId.set(s.valueId, list);
	}

	// Up to 3 random unanswered scenarios for the wander button pool
	const answeredScenarioIds = new Set(scenarioResponses.map(r => r.scenarioId));
	const unansweredScenarios = allScenarios.filter(s => !answeredScenarioIds.has(s.id));
	const wanderScenarioIds = pickRandom(unansweredScenarios, 3).map(s => s.id);

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={cyoaStylesUrl} precedence="page" />
			<div className="page-body">
				<div className="cyoa-reflect">
					<h1 className="page-section-heading">Your Results So Far</h1>

					{scenarioResponses.length > 0 && (
						<p className="cyoa-reflect-intro">
							Based on what you&rsquo;ve chosen so far, here&rsquo;s a picture of where you tend to land.
						</p>
					)}

					{overallStance && OverallIcon ? (
						<div className="cyoa-reflect-overall" style={{ '--stance-color': overallStance.color } as React.CSSProperties}>
							<div className="cyoa-reflect-overall-icon">
								<OverallIcon width={28} height={28} />
							</div>
							<div className="cyoa-reflect-overall-body">
								<div className="cyoa-reflect-overall-label">Overall Stance</div>
								<div className="cyoa-reflect-overall-name">{overallStance.label}</div>
							</div>
						</div>
					) : (
						<div className="cyoa-reflect-overall cyoa-reflect-overall--pending">
							<div className="cyoa-reflect-overall-body">
								<div className="cyoa-reflect-overall-label">Overall Stance</div>
								<div className="cyoa-reflect-overall-name">Still determining&hellip;</div>
							</div>
						</div>
					)}

					{stanceBreakdown.length > 0 && (
						<div className="cyoa-reflect-bar-wrap">
							<div className="cyoa-reflect-bar">
								{stanceBreakdown.map(s => (
									<div
										key={s.label}
										className="cyoa-reflect-bar-segment"
										style={
											{
												'--stance-color': s.color,
												flexBasis: `${(s.count / totalResponses) * 100}%`,
											} as React.CSSProperties
										}
										title={`${s.label}: ${s.count}`}
									/>
								))}
							</div>
							<div className="cyoa-reflect-bar-labels">
								{stanceBreakdown.map(s => (
									<div
										key={s.label}
										className="cyoa-reflect-bar-label"
										style={
											{
												'--stance-color': s.color,
												flexBasis: `${(s.count / totalResponses) * 100}%`,
											} as React.CSSProperties
										}
									>
										<span className="cyoa-reflect-bar-label-name">{s.label}</span>
										<span className="cyoa-reflect-bar-label-pct">{Math.round((s.count / totalResponses) * 100)}%</span>
									</div>
								))}
							</div>
						</div>
					)}

					<CyoaWanderButton scenarioIds={wanderScenarioIds} />

					{(stanceGroups.length > 0 || values.length > 0) && (
						<p className="cyoa-reflect-section-intro">
							On the left, your values and the stance you&rsquo;ve leaned toward on each. On the right, every scenario
							you&rsquo;ve answered, grouped by stance — click any title to revisit it.
						</p>
					)}

					<div className="cyoa-reflect-body">
						<div className="cyoa-reflect-col">
							<h2 className="cyoa-reflect-col-heading">Values</h2>
							<div className="cyoa-reflect-value-list">
								{values.map(v => {
									const stanceId = viewValueByValueId.get(v.id);
									const stance = stanceId ? stanceMap.get(stanceId) : undefined;
									const Icon = stance ? STANCE_ICONS[stance.icon] : null;

									const valueScenarios = scenariosByValueId.get(v.id) ?? [];
									const unanswered = valueScenarios.filter(s => !answeredScenarioIds.has(s.id));
									const exploreTarget = unanswered[0] ?? valueScenarios[0];
									const exploreUrl = exploreTarget ? `/builders/choose-your-own-adventure/scenario/${exploreTarget.id}` : null;

									return (
										<div key={v.id} className="cyoa-reflect-value-row">
											<span className="cyoa-reflect-value-name">{v.label}</span>
											<div className="cyoa-reflect-value-right">
												{stance && Icon && (
													<div
														className="cyoa-reflect-value-stance"
														style={{ '--stance-color': stance.color } as React.CSSProperties}
													>
														<Icon width={11} height={11} />
														<span>{stance.label}</span>
													</div>
												)}
												{exploreUrl && (
													<a href={exploreUrl} className="cyoa-reflect-explore">
														Explore
													</a>
												)}
											</div>
										</div>
									);
								})}
							</div>
						</div>

						<div className="cyoa-reflect-col">
							<h2 className="cyoa-reflect-col-heading">Scenarios by Stance</h2>
							{stanceGroups.length === 0 ? (
								<p className="empty-state">No scenarios answered yet.</p>
							) : (
								<div className="cyoa-reflect-stance-groups">
									{stanceGroups.map(group => {
										const Icon = STANCE_ICONS[group.stanceIcon];
										return (
											<div
												key={group.stanceLabel}
												className="cyoa-reflect-stance-group"
												style={{ '--stance-color': group.stanceColor } as React.CSSProperties}
											>
												<div className="cyoa-reflect-stance-group-header">
													{Icon && <Icon width={14} height={14} />}
													<span>{group.stanceLabel}</span>
												</div>
												<ul className="cyoa-reflect-stance-group-scenarios">
													{group.scenarios.map(s => (
														<li key={s.scenarioId} className="cyoa-reflect-stance-group-scenario">
															<a
																href={`/builders/choose-your-own-adventure/scenario/${s.scenarioId}`}
																className="cyoa-reflect-scenario-title"
															>
																{s.title}
															</a>
															<span className="cyoa-reflect-scenario-choice">{s.choiceText}</span>
														</li>
													))}
												</ul>
											</div>
										);
									})}
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</StandardLayout>
	);
}
