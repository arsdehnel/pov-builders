'use client';
import { useState } from 'react';
import { navigate } from 'rwsdk/client';
import { saveView } from '@/actions/views';
import { DSToast } from '@/components/design-system';
import { STANCE_ICONS } from '@/content/icons-map';
import type { StanceDBRead } from '@/types';

export default function CharacterPersonaGallery({
	stances,
	topicId,
}: {
	stances: StanceDBRead[];
	topicId: string;
}): React.ReactNode {
	const [loading, setLoading] = useState<string | null>(null);
	const [errorToastOpen, setErrorToastOpen] = useState(false);

	async function handleSelect(stanceId: string): Promise<void> {
		setLoading(stanceId);
		const result = await saveView({ topicId, overallStanceId: stanceId });
		if ('data' in result) {
			void navigate('/builders/character/build');
		} else {
			setLoading(null);
			setErrorToastOpen(true);
		}
	}

	return (
		<>
			<div className="character-persona-gallery">
				{stances.map(stance => {
					const Icon = STANCE_ICONS[stance.icon];
					return (
						<button
							key={stance.id}
							type="button"
							className="stance-card character-persona-card"
							style={{ '--stance-color': stance.color } as React.CSSProperties}
							onClick={(): void => void handleSelect(stance.id)}
							disabled={loading !== null}
							aria-busy={loading === stance.id}
						>
							<div className="character-persona-header">
								{Icon && (
									<span className="character-persona-icon">
										<Icon width={18} height={18} />
									</span>
								)}
								<div>
									<div className="character-persona-name">{stance.characterName}</div>
									<div className="character-persona-tagline">{stance.characterTagline}</div>
								</div>
							</div>
							<div className="character-persona-bio">{stance.characterBio}</div>
							<div className="character-persona-stance">{stance.label}</div>
						</button>
					);
				})}
			</div>
			<DSToast open={errorToastOpen} onOpenChange={setErrorToastOpen} title="Something went wrong." type="error" />
		</>
	);
}
