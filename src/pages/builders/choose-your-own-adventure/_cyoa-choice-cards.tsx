'use client';
import { RadioGroup } from 'radix-ui';
import { useState } from 'react';
import { saveScenarioResponse } from '@/actions/scenario-responses';
import { STANCE_ICONS } from '@/content/icons-map';

export type CyoaChoice = {
	id: string;
	text: string;
	stanceIcon: string;
	stanceColor: string;
};

export default function CyoaChoiceCards({
	choices,
	topicId,
	scenarioId,
	initialChoiceId,
	remainingScenarioIds,
}: {
	choices: CyoaChoice[];
	topicId: string;
	scenarioId: string;
	initialChoiceId?: string;
	remainingScenarioIds: string[];
}): React.ReactNode {
	const [value, setValue] = useState(initialChoiceId ?? '');

	async function handleSave(choiceId: string): Promise<void> {
		const result = await saveScenarioResponse({ topicId, scenarioId, scenarioChoiceId: choiceId });
		if (result.success) {
			window.location.href = result.data.redirect;
		}
	}

	function handleSkip(): void {
		if (remainingScenarioIds.length > 0) {
			const nextId = remainingScenarioIds[Math.floor(Math.random() * remainingScenarioIds.length)];
			window.location.href = `/builders/choose-your-own-adventure/scenario/${nextId}`;
		} else {
			window.location.href = '/builders/choose-your-own-adventure';
		}
	}

	return (
		<>
			<RadioGroup.Root
				className="cyoa-choice-cards"
				value={value}
				onValueChange={(newValue: string): void => {
					setValue(newValue);
				}}
				aria-label="Choose your response"
			>
				{choices.map(choice => {
					const Icon = STANCE_ICONS[choice.stanceIcon];
					return (
						<RadioGroup.Item
							key={choice.id}
							value={choice.id}
							className="cyoa-choice-card"
							style={{ '--stance-color': choice.stanceColor } as React.CSSProperties}
							onClick={(): void => {
								void handleSave(choice.id);
							}}
						>
							{Icon && (
								<div className="cyoa-choice-card-icon">
									<Icon width={28} height={28} />
								</div>
							)}
							<div className="cyoa-choice-card-text">{choice.text}</div>
						</RadioGroup.Item>
					);
				})}
			</RadioGroup.Root>
			<button type="button" className="cyoa-skip" onClick={handleSkip}>
				I don&apos;t want to answer this one
			</button>
		</>
	);
}
