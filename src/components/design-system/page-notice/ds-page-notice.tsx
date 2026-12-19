'use client';
import { CheckCircledIcon, CrossCircledIcon, ExclamationTriangleIcon, InfoCircledIcon } from '@radix-ui/react-icons';
import type { NoticePayload, NoticeType } from '@/types';
import styles from './ds-page-notice.module.css';

type NoticeItem = NoticePayload & { id: string };

const ICONS: Record<
	NoticeType,
	React.ComponentType<{ className?: string; width?: number; height?: number; 'aria-hidden'?: boolean }>
> = {
	success: CheckCircledIcon,
	info: InfoCircledIcon,
	warn: ExclamationTriangleIcon,
	error: CrossCircledIcon,
};

export default function DSPageNotice({
	notices,
	onDismiss,
}: {
	notices: NoticeItem[];
	onDismiss: (id: string) => void;
}): React.ReactNode {
	if (notices.length === 0) return null;
	return (
		<div className={styles.dsPageNoticeList}>
			{notices.map(notice => {
				const Icon = ICONS[notice.type];
				return (
					<div key={notice.id} className={styles.dsPageNotice} data-type={notice.type} role="alert">
						<Icon className={styles.dsPageNoticeIcon} width={18} height={18} aria-hidden />
						<div className={styles.dsPageNoticeBody}>
							<p className={styles.dsPageNoticeTitle}>{notice.title}</p>
							{notice.body && <p className={styles.dsPageNoticeText}>{notice.body}</p>}
							{notice.actions && notice.actions.length > 0 && (
								<div className={styles.dsPageNoticeActions}>
									{notice.actions.map(action => (
										<a key={action.href} href={action.href} className={styles.dsPageNoticeAction}>
											{action.label}
										</a>
									))}
								</div>
							)}
						</div>
						<button
							type="button"
							className={styles.dsPageNoticeDismiss}
							aria-label="Dismiss"
							onClick={(): void => onDismiss(notice.id)}
						>
							×
						</button>
					</div>
				);
			})}
		</div>
	);
}

export type { NoticeItem };
