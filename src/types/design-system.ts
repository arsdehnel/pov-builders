import type { JSX } from 'react';
import type { Permission } from '@/types';

export type NoticeType = 'info' | 'warn' | 'error' | 'success';

export type NoticeAction = {
	label: string;
	href: string;
};

/**
 * Serializable notice payload — safe to return from server actions.
 * Client-side callers may pass onClick actions via addNotice() directly.
 */
export type NoticePayload = {
	type: NoticeType;
	title: string;
	body?: string;
	actions?: NoticeAction[];
};

export type DSLink = {
	href: string;
	label: JSX.Element | string;
	requiredPermission: Permission;
} & React.ComponentPropsWithoutRef<'a'>;

export type DSTableColumn = {
	label: string;
	key: string;
	actions?: ({
		type: 'link' | 'button' | 'confirm-button';
		hrefProp?: string;
		handler?: (val: string, record: Record<string, unknown>) => void | Promise<void>;
		confirmTitle?: string;
		confirmDescription?: string;
	} & Omit<DSLink, 'href'>)[];
	render?: (val: string, record: Record<string, unknown>) => React.ReactNode | string;
};
