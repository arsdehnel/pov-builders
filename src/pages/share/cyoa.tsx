import type { RequestInfo } from 'rwsdk/worker';
import OverallStance from '@/components/overall-stance';
import { STANCE_ICONS } from '@/content/icons-map';
import StandardLayout from '@/layouts/standard';
import cyoaStylesUrl from '@/pages/builders/choose-your-own-adventure/cyoa.less?url';
import NotFound from '@/pages/not-found';
import { d1 } from '@/repositories';
import { resolveShareContext } from './_utils';

type StanceGroup = {
	stanceLabel: string;
	stanceColor: string;
	stanceIcon: string;
	scenarios: { scenarioId: string; title: string; choiceText: string }[];
};

type StanceWeight = { label: string; color: string; count: number };

export default async function Pages__share__cyoa({ ctx, params }: RequestInfo): Promise<React.JSX.Element> {
	const handle = params?.username as string | undefined;
	if (!handle) return NotFound({ ctx } as RequestInfo);

	const shareCtx = await resolveShareContext(handle, ctx.topic, ctx.logger);
	if (!shareCtx) return NotFound({ ctx } as RequestInfo);

	const { profileUser, view, topic } = shareCtx;

	const [stances, viewValues, scenarioResponses] = await Promise.all([
		d1.getStancesByTopicId(topic.id, ctx.logger),
		d1.getViewValuesByViewId(view.id, ctx.logger),
		d1.getScenarioResponsesWithDetailsByViewId(view.id, ctx.logger),
	]);

	const stanceMap = new Map(stances.map(s => [s.id, s]));
	const overallStance = view.overallStanceId ? stanceMap.get(view.overallStanceId) : undefined;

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

	const stanceBreakdown: StanceWeight[] = stanceGroups
		.map(g => ({ label: g.stanceLabel, color: g.stanceColor, count: g.scenarios.length }))
		.sort((a, b) => b.count - a.count);
	const totalResponses = stanceBreakdown.reduce((sum, s) => sum + s.count, 0);

	const viewValueByValueId = new Map(viewValues.map(vv => [vv.valueId, vv.stanceId]));
	const values = await d1.getValuesByTopicId(topic.id, ctx.logger);

	const displayHandle = profileUser.handle ?? handle;

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={cyoaStylesUrl} precedence="page" />
			<div className="page-body">
				<div className="cyoa-reflect">
					<p className="share-byline">{displayHandle}&rsquo;s adventure</p>
					<h1 className="page-section-heading">Their Point of View</h1>

					<OverallStance stance={overallStance} />

					{stanceBreakdown.length > 0 && (
						<div className="cyoa-reflect-bar-wrap">
							<div className="cyoa-reflect-bar">
								{stanceBreakdown.map(s => (
									<div
										key={s.label}
										className="cyoa-reflect-bar-segment"
										style={
											{ '--stance-color': s.color, flexBasis: `${(s.count / totalResponses) * 100}%` } as React.CSSProperties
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
											{ '--stance-color': s.color, flexBasis: `${(s.count / totalResponses) * 100}%` } as React.CSSProperties
										}
									>
										<span className="cyoa-reflect-bar-label-name">{s.label}</span>
										<span className="cyoa-reflect-bar-label-pct">{Math.round((s.count / totalResponses) * 100)}%</span>
									</div>
								))}
							</div>
						</div>
					)}

					<div className="cyoa-reflect-body">
						<div className="cyoa-reflect-col">
							<h2 className="cyoa-reflect-col-heading">Values</h2>
							<div className="cyoa-reflect-value-list">
								{values.map(v => {
									const stanceId = viewValueByValueId.get(v.id);
									const stance = stanceId ? stanceMap.get(stanceId) : undefined;
									const Icon = stance ? STANCE_ICONS[stance.icon] : null;
									return (
										<div key={v.id} className="cyoa-reflect-value-row">
											<span className="cyoa-reflect-value-name">{v.label}</span>
											{stance && Icon && (
												<div
													className="cyoa-reflect-value-stance"
													style={{ '--stance-color': stance.color } as React.CSSProperties}
												>
													<Icon width={11} height={11} />
													<span>{stance.label}</span>
												</div>
											)}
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
															<span className="cyoa-reflect-scenario-title">{s.title}</span>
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
