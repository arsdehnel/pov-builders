import type { RequestInfo } from 'rwsdk/worker';
import { requestInfo } from 'rwsdk/worker';
import { DSTable } from '@/components/design-system';
import { topicUrl } from '@/data/navigation';
import StandardLayout from '@/layouts/standard';
import { d1 } from '@/repositories';
import profileStylesUrl from './profile.less?url';

function groupPermissions(permissions: string[]): { id: string; entity: string; actions: string }[] {
	const map = new Map<string, string[]>();
	for (const perm of permissions) {
		const colon = perm.indexOf(':');
		if (colon === -1) continue;
		const entity = perm.slice(0, colon);
		const action = perm.slice(colon + 1);
		if (!map.has(entity)) map.set(entity, []);
		map.get(entity)?.push(action);
	}
	return [...map.entries()].map(([entity, actions]) => ({ id: entity, entity, actions: actions.join(', ') }));
}

function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default async function Pages__profile__root({ ctx }: RequestInfo): Promise<React.JSX.Element> {
	const { request } = requestInfo;
	const hostname = new URL(request.url).hostname;

	const views = ctx.user ? await d1.getViewsByUserId(ctx.user.id, ctx.logger) : [];

	const infoRows = [
		{ id: 'id', field: 'ID', value: ctx.user?.id ?? '—' },
		{ id: 'did', field: 'DID', value: ctx.user?.did ?? '—' },
		{ id: 'handle', field: 'Handle', value: ctx.user?.handle ?? '—' },
		{ id: 'role', field: 'Role', value: ctx.user?.role ?? '—' },
		{ id: 'created', field: 'Member since', value: ctx.user?.createdAt ? formatDate(ctx.user.createdAt) : '—' },
	];

	const permRows = groupPermissions(ctx.permissions);

	return (
		<StandardLayout siteSection="profile" ctx={ctx}>
			<link rel="stylesheet" href={profileStylesUrl} precedence="page" />
			<div className="page-body">
				<div className="page-section">
					<h2 className="page-section-heading">Profile</h2>
					<DSTable
						columns={[
							{ key: 'field', label: 'Field' },
							{ key: 'value', label: 'Value' },
						]}
						data={infoRows}
						userPermissions={ctx.permissions}
					/>
				</div>

				<div className="page-section">
					<h2 className="page-section-heading">Permissions</h2>
					<DSTable
						columns={[
							{ key: 'entity', label: 'Resource' },
							{ key: 'actions', label: 'Actions' },
						]}
						data={permRows}
						userPermissions={ctx.permissions}
					/>
				</div>

				<div className="page-section">
					<h2 className="page-section-heading">Your Views</h2>
					{views.length === 0 ? (
						<p className="empty-state">No views yet. Head to a topic to get started.</p>
					) : (
						<div className="profile-views-list">
							{views.map(view => (
								<a
									key={view.id}
									href={`${topicUrl(view.topic.subdomain, hostname)}/builders/survey/reflect`}
									className="profile-view-row"
								>
									<span className="profile-view-topic">{view.topic.title}</span>
									{view.overallStance && <span className="profile-view-stance">{view.overallStance.label}</span>}
									<span className="profile-view-date">{formatDate(view.createdAt)}</span>
								</a>
							))}
						</div>
					)}
				</div>
			</div>
		</StandardLayout>
	);
}
