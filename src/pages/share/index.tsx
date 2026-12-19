import type { RequestInfo } from 'rwsdk/worker';
import StandardLayout from '@/layouts/standard';
import NotFound from '@/pages/not-found';
import { d1 } from '@/repositories';
import { resolveShareContext } from './_utils';

export default async function Pages__share__index({ ctx, params }: RequestInfo): Promise<React.JSX.Element> {
	const handle = params?.username as string | undefined;
	if (!handle) return NotFound({ ctx } as RequestInfo);

	if (!ctx.topic) {
		// No subdomain — show which topics this user has built a POV for
		let profileUser: Awaited<ReturnType<typeof d1.getUserByHandle>>;
		try {
			profileUser = await d1.getUserByHandle(handle, ctx.logger);
		} catch {
			return NotFound({ ctx } as RequestInfo);
		}
		if (profileUser.role === 'GUEST') return NotFound({ ctx } as RequestInfo);

		const views = await d1.getViewsByUserId(profileUser.id, ctx.logger);
		const topicViews = views.filter(v => v.overallStanceId);
		const displayHandle = profileUser.handle ?? handle;

		return (
			<StandardLayout siteSection="builders" ctx={ctx}>
				<div className="page-body">
					<h1>{displayHandle}&rsquo;s points of view</h1>
					{topicViews.length === 0 ? (
						<p className="empty-state">No views shared yet.</p>
					) : (
						<ul className="share-topic-list">
							{topicViews.map(v => (
								<li key={v.id}>
									<a href={`/@${handle}?topic=${v.topic.subdomain}`} className="share-topic-link">
										{v.topic.title}
									</a>
								</li>
							))}
						</ul>
					)}
				</div>
			</StandardLayout>
		);
	}

	const shareCtx = await resolveShareContext(handle, ctx.topic, ctx.logger);
	if (!shareCtx) return NotFound({ ctx } as RequestInfo);

	const { view } = shareCtx;
	const destination = view.preferredShareView ?? 'cyoa';

	throw new Response(null, {
		status: 302,
		headers: { Location: `/@${handle}/${destination}` },
	});
}
