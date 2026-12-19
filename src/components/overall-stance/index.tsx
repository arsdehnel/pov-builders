import { STANCE_ICONS } from '@/content/icons-map';
import stylesUrl from './overall-stance.less?url';

export default function OverallStance({
	stance,
	changeHref,
}: {
	stance?: { icon: string; label: string; color: string };
	changeHref?: string;
}): React.JSX.Element {
	const Icon = stance ? STANCE_ICONS[stance.icon] : null;

	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<div
				className={`overall-stance${!stance ? ' overall-stance--pending' : ''}`}
				style={stance ? ({ '--stance-color': stance.color } as React.CSSProperties) : undefined}
			>
				{stance && Icon && (
					<div className="overall-stance-icon">
						<Icon width={28} height={28} />
					</div>
				)}
				<div className="overall-stance-body">
					<div className="overall-stance-label">Overall Stance</div>
					<div className="overall-stance-name">{stance ? stance.label : 'Still determining\u2026'}</div>
				</div>
				{changeHref && (
					<a href={changeHref} className="overall-stance-change">
						Change
					</a>
				)}
			</div>
		</>
	);
}
