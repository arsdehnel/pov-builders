'use client';
import { useState } from 'react';
import { saveAttributeGroupStance } from '@/actions/attribute-group-stances';
import type { AttributeGroupWithDetails } from '@/repositories/d1/attribute-groups';
import type { StanceDBRead } from '@/types';

function hexToRgba(hex: string, alpha: number): string {
	if (!hex.startsWith('#')) return hex;
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function SilhouetteSVG(): React.ReactNode {
	const fill = 'rgba(28, 28, 48, 0.10)';
	return (
		<svg className="character-silhouette" viewBox="0 0 130 480" aria-hidden="true">
			<circle cx={65} cy={50} r={38} fill={fill} />
			<rect x={53} y={86} width={24} height={24} rx={5} fill={fill} />
			<path
				fill={fill}
				d="M 14 110 L 116 110 L 110 195 L 83 215 L 88 278 L 98 278 L 98 435 L 72 435 L 65 325 L 58 435 L 32 435 L 32 278 L 42 278 L 47 215 L 20 195 Z"
			/>
			<path fill={fill} d="M 14 110 L -2 218 L 12 224 L 28 120 Z" />
			<path fill={fill} d="M 116 110 L 132 218 L 118 224 L 102 120 Z" />
			<ellipse cx={45} cy={444} rx={24} ry={11} fill={fill} />
			<ellipse cx={85} cy={444} rx={24} ry={11} fill={fill} />
		</svg>
	);
}

const NODE_POSITIONS: { cx: number; cy: number; labelSide: 'left' | 'right' }[] = [
	{ cx: 100, cy: 150, labelSide: 'right' },
	{ cx: 700, cy: 150, labelSide: 'left' },
	{ cx: 35, cy: 450, labelSide: 'right' },
	{ cx: 765, cy: 450, labelSide: 'left' },
	{ cx: 100, cy: 750, labelSide: 'right' },
	{ cx: 700, cy: 750, labelSide: 'left' },
];

const NODE_R = 150;
const CHIP_R = 120;
const CHIP_SIZE = 36;
const INNER_D = 180;

function ValueGroupNode({
	group,
	stances,
	selectedStanceId,
	cx,
	cy,
	labelSide,
	onSelect,
	readOnly = false,
}: {
	group: AttributeGroupWithDetails;
	stances: StanceDBRead[];
	selectedStanceId: string | null;
	cx: number;
	cy: number;
	labelSide: 'left' | 'right';
	onSelect: (stanceId: string) => void;
	readOnly?: boolean;
}): React.ReactNode {
	const [hoveredStanceId, setHoveredStanceId] = useState<string | null>(null);

	const selectedStance = selectedStanceId ? (stances.find(s => s.id === selectedStanceId) ?? null) : null;

	// Hovered snippet takes priority over selected for inner circle display
	const displayStanceId = hoveredStanceId ?? selectedStanceId;
	const displayStance = displayStanceId ? (stances.find(s => s.id === displayStanceId) ?? null) : null;
	const snippet = displayStanceId ? (group.snippets[displayStanceId] ?? null) : null;

	const ringColor = selectedStance?.color ?? null;

	return (
		<div
			className="character-node"
			style={{
				left: cx - NODE_R,
				top: cy - NODE_R,
				width: NODE_R * 2,
				height: NODE_R * 2,
			}}
		>
			{/* Outer ring */}
			<div
				className="character-node-ring"
				style={{
					borderColor: ringColor ? hexToRgba(ringColor, 0.45) : undefined,
					backgroundColor: ringColor ? hexToRgba(ringColor, 0.04) : undefined,
				}}
			/>

			{/* Radial stance chips */}
			{stances.map((stance, i) => {
				const angle = (2 * Math.PI * i) / stances.length - Math.PI / 2;
				const chipCx = NODE_R + CHIP_R * Math.cos(angle);
				const chipCy = NODE_R + CHIP_R * Math.sin(angle);
				const isSelected = selectedStanceId === stance.id;
				const isHovered = hoveredStanceId === stance.id;
				const color = stance.color;

				return (
					<button
						key={stance.id}
						type="button"
						title={stance.label}
						className="character-node-chip"
						onMouseEnter={(): void => setHoveredStanceId(stance.id)}
						onMouseLeave={(): void => setHoveredStanceId(null)}
						onClick={(): void => onSelect(stance.id)}
						aria-pressed={isSelected}
						aria-label={stance.label}
						style={{
							left: chipCx - CHIP_SIZE / 2,
							top: chipCy - CHIP_SIZE / 2,
							width: CHIP_SIZE,
							height: CHIP_SIZE,
							borderColor: isSelected || isHovered ? color : hexToRgba(color, 0.4),
							borderWidth: isSelected || isHovered ? '2px' : '1px',
							backgroundColor: isSelected ? color : isHovered ? hexToRgba(color, 0.45) : hexToRgba(color, 0.18),
							transform: isSelected ? 'scale(1.2)' : 'scale(1)',
							cursor: readOnly ? 'default' : undefined,
						}}
					/>
				);
			})}

			{/* Inner display circle */}
			<div
				className="character-node-inner"
				style={{
					width: INNER_D,
					height: INNER_D,
					borderColor: ringColor ? hexToRgba(ringColor, 0.35) : undefined,
					backgroundColor: ringColor ? hexToRgba(ringColor, 0.08) : undefined,
				}}
			>
				{snippet && displayStance && (
					<span className="character-node-snippet" style={{ color: displayStance.color }}>
						{snippet}
					</span>
				)}
			</div>

			{/* Group label — floats in the gap between node and silhouette */}
			<div className={`character-node-label character-node-label--${labelSide}`} style={{ color: ringColor ?? undefined }}>
				{group.name}
			</div>
		</div>
	);
}

export default function CharacterAttributeBuilder({
	topicId,
	stances,
	attributeGroups,
	initialChoices,
	readOnly = false,
}: {
	topicId: string;
	stances: StanceDBRead[];
	attributeGroups: AttributeGroupWithDetails[];
	initialChoices: Record<string, string | null>;
	readOnly?: boolean;
}): React.ReactNode {
	const [attributeChoices, setAttributeChoices] = useState<Record<string, string | null>>(initialChoices);
	const displayedGroups = attributeGroups.slice(0, NODE_POSITIONS.length);
	const [mobileGroupId, setMobileGroupId] = useState<string>(displayedGroups[0]?.id ?? '');

	const activeMobileGroup = displayedGroups.find(g => g.id === mobileGroupId) ?? displayedGroups[0] ?? null;

	function handleSelect(groupId: string, stanceId: string): void {
		if (readOnly) return;
		setAttributeChoices(prev => ({ ...prev, [groupId]: stanceId }));
		void saveAttributeGroupStance({ topicId, attributeGroupId: groupId, stanceId }).then(result => {
			if (!('data' in result)) {
				console.error('[character-attribute-builder] save failed', result.outcomes);
			}
		});
	}

	return (
		<>
			{/* Mobile layout: silhouette left, dropdown + single node right */}
			<div className="character-builder-mobile">
				<SilhouetteSVG />
				<div className="character-builder-mobile-right">
					<select
						className="character-builder-group-select"
						value={mobileGroupId}
						onChange={(e: React.ChangeEvent<HTMLSelectElement>): void => setMobileGroupId(e.target.value)}
					>
						{displayedGroups.map(g => (
							<option key={g.id} value={g.id}>
								{g.name}
							</option>
						))}
					</select>
					{activeMobileGroup && (
						<div className="character-builder-mobile-node-wrap">
							<ValueGroupNode
								group={activeMobileGroup}
								stances={stances}
								selectedStanceId={attributeChoices[activeMobileGroup.id] ?? null}
								cx={NODE_R}
								cy={NODE_R}
								labelSide="right"
								onSelect={(stanceId: string): void => handleSelect(activeMobileGroup.id, stanceId)}
								readOnly={readOnly}
							/>
						</div>
					)}
				</div>
			</div>

			{/* Desktop layout: full 6-circle canvas */}
			<div className="character-builder-canvas">
				<SilhouetteSVG />
				{displayedGroups.map((group, i) => {
					const pos = NODE_POSITIONS[i];
					if (!pos) return null;
					return (
						<ValueGroupNode
							key={group.id}
							group={group}
							stances={stances}
							selectedStanceId={attributeChoices[group.id] ?? null}
							cx={pos.cx}
							cy={pos.cy}
							labelSide={pos.labelSide}
							onSelect={(stanceId: string): void => handleSelect(group.id, stanceId)}
							readOnly={readOnly}
						/>
					);
				})}
			</div>
		</>
	);
}
