'use client';
import { RadioGroup } from 'radix-ui';

export default function StanceCard({
	value,
	color,
	icon,
	iconPadding = '0 1rem',
	onClick,
	children,
}: {
	value: string;
	color: string;
	icon?: React.ReactNode;
	iconPadding?: string;
	onClick?: () => void;
	children: React.ReactNode;
}): React.JSX.Element {
	return (
		<RadioGroup.Item
			value={value}
			className="stance-card"
			style={{ '--stance-color': color } as React.CSSProperties}
			onClick={onClick}
		>
			{icon && (
				<div className="stance-card-icon" style={{ padding: iconPadding }}>
					{icon}
				</div>
			)}
			<div className="stance-card-content">{children}</div>
		</RadioGroup.Item>
	);
}
