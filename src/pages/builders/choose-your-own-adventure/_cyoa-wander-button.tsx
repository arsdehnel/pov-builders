'use client';
import { navigate } from 'rwsdk/client';

export default function CyoaWanderButton({ scenarioIds }: { scenarioIds: string[] }): React.ReactNode {
	if (scenarioIds.length === 0) return null;

	function handleWander(): void {
		const id = scenarioIds[Math.floor(Math.random() * scenarioIds.length)];
		void navigate(`/builders/choose-your-own-adventure/scenario/${id}`);
	}

	return (
		<button type="button" className="cyoa-wander-btn" onClick={handleWander}>
			Wander some more
		</button>
	);
}
