import { StrictMode } from 'react';
import { PageNoticeProvider } from '@/components/page-notice';
import SiteHeader from '@/components/site-header';
import type { AppContext } from '@/types';

export default function StandardLayout({
	children,
	ctx,
	siteSection,
}: {
	children: React.ReactNode;
	ctx: AppContext;
	siteSection: string;
}): React.ReactNode {
	return (
		<StrictMode>
			<SiteHeader ctx={ctx} siteSection={siteSection} />
			<PageNoticeProvider>
				<main>{children}</main>
			</PageNoticeProvider>
		</StrictMode>
	);
}
