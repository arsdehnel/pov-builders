'use client';
import { CheckCircledIcon, CrossCircledIcon, ExclamationTriangleIcon, InfoCircledIcon } from '@radix-ui/react-icons';
import { Toast } from 'radix-ui';
import styles from './ds-toast.module.css';

export type ToastType = 'success' | 'info' | 'warn' | 'error';

const ICONS: Record<
	ToastType,
	React.ComponentType<{ className?: string; width?: number; height?: number; 'aria-hidden'?: boolean }>
> = {
	success: CheckCircledIcon,
	info: InfoCircledIcon,
	warn: ExclamationTriangleIcon,
	error: CrossCircledIcon,
};

// Errors stay until dismissed — they're too easy to miss otherwise.
const DURATIONS: Record<ToastType, number> = {
	success: 3000,
	info: 4000,
	warn: 5000,
	error: Number.POSITIVE_INFINITY,
};

export default function DSToast({
	open,
	onOpenChange,
	title,
	type,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	type: ToastType;
}): React.ReactNode {
	const Icon = ICONS[type];
	return (
		<Toast.Provider swipeDirection="right">
			<Toast.Root open={open} onOpenChange={onOpenChange} className={styles.dsToast} data-type={type} duration={DURATIONS[type]}>
				<div className={styles.dsToastBody}>
					<Icon className={styles.dsToastIcon} width={16} height={16} aria-hidden />
					<Toast.Title className={styles.dsToastTitle}>{title}</Toast.Title>
				</div>
				<Toast.Close className={styles.dsToastClose} aria-label="Dismiss">
					×
				</Toast.Close>
			</Toast.Root>
			<Toast.Viewport className={styles.dsToastViewport} />
		</Toast.Provider>
	);
}
