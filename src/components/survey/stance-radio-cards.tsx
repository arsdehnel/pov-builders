'use client';
import { RadioGroup } from 'radix-ui';
import { useState } from 'react';
import { navigate } from 'rwsdk/client';
import { saveViewValue } from '@/actions/view-values';
import { saveView } from '@/actions/views';
import { DSToast } from '@/components/design-system';
import { usePageNotice } from '@/components/page-notice';
import StanceCard from '@/components/stance-card';
import { STANCE_ICONS } from '@/content/icons-map';

export type StanceOption = {
	id: string;
	icon: string;
	label: string;
	description: string;
	color: string;
};

export default function StanceRadioCards({
	stances,
	topicId,
	valueId,
	name,
	redirectTo,
	initialStanceId,
}: {
	stances: StanceOption[];
	topicId: string;
	valueId?: string;
	name?: string;
	redirectTo?: string;
	initialStanceId?: string;
}): React.ReactNode {
	const { addNotice } = usePageNotice();
	const [value, setValue] = useState(initialStanceId ?? '');
	const [toastOpen, setToastOpen] = useState(false);
	const [errorToastOpen, setErrorToastOpen] = useState(false);

	async function handleSaveView(stanceId: string): Promise<void> {
		const result = valueId
			? await saveViewValue({ topicId, valueId, stanceId })
			: await saveView({ topicId, overallStanceId: stanceId });
		if (result.success) {
			const { notice } = result.data;
			if (notice) {
				addNotice(notice);
			}
			if (redirectTo) {
				void navigate(redirectTo);
			} else if (!notice) {
				setToastOpen(true);
			}
		} else {
			console.error('[stance-radio-cards] action failed', result.errors);
			setErrorToastOpen(true);
		}
	}

	return (
		<>
			<RadioGroup.Root
				className="stance-radio-cards"
				value={value}
				onValueChange={(newValue: string): void => {
					setValue(newValue);
					void handleSaveView(newValue);
				}}
				name={name}
				aria-label="Select your stance"
			>
				{stances.map(stance => {
					const Icon = STANCE_ICONS[stance.icon];
					return (
						<StanceCard
							key={stance.id}
							value={stance.id}
							color={stance.color}
							icon={Icon ? <Icon width={32} height={32} /> : undefined}
							iconPadding="0 1.5rem"
						>
							<div className="stance-radio-card-title">{stance.label}</div>
							<div className="stance-radio-card-body">{stance.description}</div>
						</StanceCard>
					);
				})}
			</RadioGroup.Root>
			{!redirectTo && <DSToast open={toastOpen} onOpenChange={setToastOpen} title="View saved" type="success" />}
			<DSToast open={errorToastOpen} onOpenChange={setErrorToastOpen} title="Something went wrong." type="error" />
		</>
	);
}
