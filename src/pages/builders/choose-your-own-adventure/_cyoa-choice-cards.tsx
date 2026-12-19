'use client';
import { RadioGroup } from 'radix-ui';
import { useState } from 'react';
import { navigate } from 'rwsdk/client';
import { saveScenarioResponse } from '@/actions/scenario-responses';
import StanceCard from '@/components/stance-card';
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
		if ('data' in result) {
			void navigate(result.data.redirect);
		}
	}

	function handleSkip(): void {
		if (remainingScenarioIds.length > 0) {
			const nextId = remainingScenarioIds[Math.floor(Math.random() * remainingScenarioIds.length)];
			void navigate(`/builders/choose-your-own-adventure/scenario/${nextId}`);
		} else {
			void navigate('/builders/choose-your-own-adventure');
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
						<StanceCard
							key={choice.id}
							value={choice.id}
							color={choice.stanceColor}
							icon={Icon ? <Icon width={28} height={28} /> : undefined}
							onClick={(): void => {
								void handleSave(choice.id);
							}}
						>
							<div className="cyoa-choice-card-text">{choice.text}</div>
						</StanceCard>
					);
				})}
			</RadioGroup.Root>
			<button type="button" className="cyoa-skip" onClick={handleSkip}>
				I don&apos;t want to answer this one
			</button>
		</>
	);
}
