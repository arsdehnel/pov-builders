import type { RequestInfo } from 'rwsdk/worker';
import { DSCard } from '@/components/design-system';
import OverallStance from '@/components/overall-stance';
import valueCardsStylesUrl from '@/components/survey/value-cards.less?url';
import { STANCE_ICONS } from '@/content/icons-map';
import StandardLayout from '@/layouts/standard';
import reflectStylesUrl from '@/pages/builders/survey/reflect.less?url';
import NotFound from '@/pages/not-found';
import { d1 } from '@/repositories';
import { resolveShareContext } from './_utils';

type StanceSummary = { icon: string; label: string; color: string };

export default async function Pages__share__survey({ ctx, params }: RequestInfo): Promise<React.JSX.Element> {
	const handle = params?.username as string | undefined;
	if (!handle) return NotFound({ ctx } as RequestInfo);

	const shareCtx = await resolveShareContext(handle, ctx.topic, ctx.logger);
	if (!shareCtx) return NotFound({ ctx } as RequestInfo);

	const { profileUser, view, topic } = shareCtx;

	const [values, stances, viewValues] = await Promise.all([
		d1.getValuesByTopicId(topic.id, ctx.logger),
		d1.getStancesByTopicId(topic.id, ctx.logger),
		d1.getViewValuesByViewId(view.id, ctx.logger),
	]);

	const stanceMap = new Map<string, StanceSummary>(stances.map(s => [s.id, { icon: s.icon, label: s.label, color: s.color }]));
	const viewValueMap = new Map(viewValues.map(vv => [vv.valueId, stanceMap.get(vv.stanceId)]));

	const overallStance = view.overallStanceId ? stanceMap.get(view.overallStanceId) : undefined;
	const exploredValues = values.filter(v => viewValueMap.has(v.id));
	const displayHandle = profileUser.handle ?? handle;

	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<link rel="stylesheet" href={reflectStylesUrl} precedence="component" />
			<link rel="stylesheet" href={valueCardsStylesUrl} precedence="component" />
			<div className="reflect-view">
				<p className="share-byline">{displayHandle}&rsquo;s survey</p>
				{overallStance && <OverallStance stance={overallStance} />}
				<div className="value-cards-grid value-cards-grid--compact">
					{exploredValues.map(value => {
						const stance = viewValueMap.get(value.id);
						if (!stance) return null;
						const Icon = STANCE_ICONS[stance.icon];
						return (
							<DSCard
								key={value.id}
								title={value.label}
								alignment="vertical"
								className="ds-card--explored"
								style={{ '--value-stance-color': stance.color } as React.CSSProperties}
								userPermissions={[]}
								band={
									Icon ? (
										<div className="value-stance-band">
											<span className="value-stance-band-label">Stance:</span>
											<Icon width={14} height={14} />
											<span>{stance.label}</span>
										</div>
									) : undefined
								}
							/>
						);
					})}
				</div>
				{exploredValues.length === 0 && <p className="empty-state">No values explored yet.</p>}
			</div>
		</StandardLayout>
	);
}
