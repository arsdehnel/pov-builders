'use client';
import { PersonIcon } from '@radix-ui/react-icons';
import { useState } from 'react';
import type { ScenarioDBRead } from '@/types';

function shuffle<T>(arr: T[]): T[] {
	const out = [...arr];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

function pickFive(all: ScenarioDBRead[], currentIds: Set<string>): ScenarioDBRead[] {
	// Prefer scenarios not currently shown; fall back to full pool if not enough
	const preferred = all.filter(s => !currentIds.has(s.id));
	const source = preferred.length >= 5 ? preferred : all;

	const byValue = new Map<string, ScenarioDBRead[]>();
	for (const s of source) {
		const group = byValue.get(s.valueId);
		if (group) {
			group.push(s);
		} else {
			byValue.set(s.valueId, [s]);
		}
	}

	const picks = shuffle(
		[...byValue.values()]
			.map((group: ScenarioDBRead[]) => group[Math.floor(Math.random() * group.length)])
			.filter((s): s is ScenarioDBRead => s !== undefined),
	);

	return picks.slice(0, 5);
}

export default function CyoaScenarios({ initial, all }: { initial: ScenarioDBRead[]; all: ScenarioDBRead[] }): React.ReactNode {
	const [scenarios, setScenarios] = useState(initial);

	function refresh(): void {
		setScenarios(pickFive(all, new Set(scenarios.map(s => s.id))));
	}

	return (
		<div className="cyoa-stage">
			<div className="cyoa-you">
				<div className="cyoa-you-avatar">
					<PersonIcon width={28} height={28} aria-hidden />
				</div>
				<span className="cyoa-you-label">You</span>
			</div>

			<div className="cyoa-audience">
				{scenarios.map(scenario => (
					<a
						key={scenario.id}
						href={`/builders/choose-your-own-adventure/scenario/${scenario.id}`}
						className="cyoa-scenario-card"
					>
						<span className="cyoa-scenario-card-label">Scenario</span>
						<span className="cyoa-scenario-card-title">{scenario.title}</span>
					</a>
				))}
			</div>

			<button type="button" onClick={refresh} className="cyoa-refresh">
				Not feeling these? Try a different set.
			</button>
		</div>
	);
}
