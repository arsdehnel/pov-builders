'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import { DSPageNotice } from '@/components/design-system';
import type { NoticeItem } from '@/components/design-system/page-notice/ds-page-notice';
import type { NoticePayload } from '@/types';

type PageNoticeContextValue = {
	addNotice: (notice: NoticePayload) => void;
	removeNotice: (id: string) => void;
	clearNotices: () => void;
};

const PageNoticeContext = createContext<PageNoticeContextValue | null>(null);

export function usePageNotice(): PageNoticeContextValue {
	const ctx = useContext(PageNoticeContext);
	if (!ctx) throw new Error('usePageNotice must be used within PageNoticeProvider');
	return ctx;
}

export function PageNoticeProvider({ children }: { children: React.ReactNode }): React.ReactNode {
	const [notices, setNotices] = useState<NoticeItem[]>([]);

	const addNotice = useCallback((notice: NoticePayload) => {
		setNotices(prev => [...prev, { ...notice, id: crypto.randomUUID() }]);
	}, []);

	const removeNotice = useCallback((id: string) => {
		setNotices(prev => prev.filter(n => n.id !== id));
	}, []);

	const clearNotices = useCallback(() => {
		setNotices([]);
	}, []);

	return (
		<PageNoticeContext.Provider value={{ addNotice, removeNotice, clearNotices }}>
			<DSPageNotice notices={notices} onDismiss={removeNotice} />
			{children}
		</PageNoticeContext.Provider>
	);
}
