import { requestInfo } from 'rwsdk/worker';
import NavContextBar from '@/components/nav/nav-context-bar';
import navContextBarStylesUrl from '@/components/nav/nav-context-bar.less?url';
import NavProfile from '@/components/nav/nav-profile';
import SharePovButton from '@/components/share-pov-button/_share-pov-button';
import { getNavItems, homeUrl } from '@/data/navigation';
import { d1 } from '@/repositories';
import type { AppContext } from '@/types';
import stylesUrl from './site-header.less?url';

export default async function SiteHeader({
	ctx,
	siteSection,
}: {
	ctx: AppContext;
	siteSection: string;
}): Promise<React.ReactNode> {
	const { request } = requestInfo;
	const url = new URL(request.url);
	const currentHostname = url.hostname;
	const originUrl = url.origin;
	const profileNavItems = getNavItems('profile', ctx.permissions).map(({ icon: _, ...item }) => item);
	const topics = await d1.getTopics(ctx.logger);

	// Extract current builder key from path: /builders/{key}/...
	const pathSegments = url.pathname.split('/').filter(Boolean);
	const currentBuilderKey = siteSection === 'builders' && pathSegments.length >= 2 ? pathSegments[1] : null;

	const shareHandle = ctx.permissions.includes('share:pov') ? (ctx.user?.handle ?? null) : null;

	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<link rel="stylesheet" href={navContextBarStylesUrl} precedence="component" />
			<header className="site-header">
				<a href={homeUrl(currentHostname)} className="logo">
					POV Builders
				</a>
				<NavContextBar
					topics={topics}
					currentTopicSubdomain={ctx.topic?.subdomain ?? null}
					currentTopicTitle={ctx.topic?.title ?? null}
					siteSection={siteSection}
					currentBuilderKey={currentBuilderKey}
					currentHostname={currentHostname}
				/>
				{shareHandle && (
					<div className="share-pov-wrapper">
						<SharePovButton
							userHandle={shareHandle}
							currentBuilderKey={currentBuilderKey}
							hasTopicContext={!!ctx.topic}
							originUrl={originUrl}
						/>
					</div>
				)}
				<div className="profile-wrapper">
					<NavProfile
						userDid={ctx.session?.did ?? null}
						userHandle={ctx.user?.handle}
						userRole={ctx.user?.role ?? null}
						profileNavItems={profileNavItems}
					/>
				</div>
			</header>
		</>
	);
}
