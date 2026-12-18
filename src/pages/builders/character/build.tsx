import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';

export default function Pages__builders__character__build({ ctx }: RequestInfo): React.JSX.Element {
	return (
		<StandardLayout siteSection="builders" ctx={ctx}>
			<div className="page-body">
				<h1>Character Builder</h1>
				<p>The attribute builder is coming soon.</p>
				<p>
					<a href="/builders/character">← Back to persona selection</a>
				</p>
			</div>
		</StandardLayout>
	);
}
