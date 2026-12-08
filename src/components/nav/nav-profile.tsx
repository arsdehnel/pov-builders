'use client';
import { PersonIcon } from '@radix-ui/react-icons';
import { Avatar, DropdownMenu } from 'radix-ui';
import type { ClientNavItem } from '@/data/navigation';
import styles from './nav-profile.module.css';

function getInitials(handle: string): string {
	const name = handle.split('.')[0];
	return name.slice(0, 2).toUpperCase();
}

export default function NavProfile({
	userDid,
	userHandle,
	userRole,
	profileNavItems,
}: {
	userDid: string | null;
	userHandle?: string | null;
	userRole?: string | null;
	profileNavItems: ClientNavItem[];
}): React.ReactNode {
	if (!userDid) {
		if (userRole === 'GUEST') {
			const loginItem = profileNavItems.find(i => i.key === 'login');
			const logoutItem = profileNavItems.find(i => i.key === 'logout');
			return (
				<DropdownMenu.Root>
					<DropdownMenu.Trigger asChild>
						<button type="button" className={styles.trigger} aria-label="Profile menu">
							<Avatar.Root className={`${styles.avatarRoot} ${styles.avatarRootGuest}`}>
								<Avatar.Fallback className={styles.avatarFallback} delayMs={0}>
									G
								</Avatar.Fallback>
							</Avatar.Root>
						</button>
					</DropdownMenu.Trigger>
					<DropdownMenu.Portal>
						<DropdownMenu.Content className={styles.content} align="end" sideOffset={8}>
							<div className={styles.handle}>Browsing as guest</div>
							<DropdownMenu.Separator className={styles.separator} />
							{loginItem && (
								<DropdownMenu.Item
									className={styles.item}
									onSelect={(): void => {
										window.location.href = loginItem.href;
									}}
								>
									Sign in / Create account
								</DropdownMenu.Item>
							)}
							{logoutItem && (
								<>
									<DropdownMenu.Separator className={styles.separator} />
									<DropdownMenu.Item className={styles.item} onSelect={(e: Event): void => e.preventDefault()}>
										<form method="post" action={logoutItem.href} className={styles.signOutForm}>
											<button type="submit" className={styles.signOutButton}>
												{logoutItem.label}
											</button>
										</form>
									</DropdownMenu.Item>
								</>
							)}
						</DropdownMenu.Content>
					</DropdownMenu.Portal>
				</DropdownMenu.Root>
			);
		}

		const loginItem = profileNavItems.find(i => i.key === 'login');
		return loginItem ? (
			<a href={loginItem.href} className={styles.trigger} aria-label="Sign in">
				<Avatar.Root className={`${styles.avatarRoot} ${styles.avatarRootPublic}`}>
					<Avatar.Fallback className={styles.avatarFallback} delayMs={0}>
						<PersonIcon width={18} height={18} aria-hidden />
					</Avatar.Fallback>
				</Avatar.Root>
			</a>
		) : null;
	}

	const initials = userHandle ? getInitials(userHandle) : '?';
	const logoutItem = profileNavItems.find(i => i.key === 'logout');
	const menuItems = profileNavItems.filter(i => i.key !== 'login' && i.key !== 'logout');

	return (
		<DropdownMenu.Root>
			<DropdownMenu.Trigger asChild>
				<button type="button" className={styles.trigger} aria-label="Profile menu">
					<Avatar.Root className={styles.avatarRoot}>
						<Avatar.Fallback className={styles.avatarFallback} delayMs={0}>
							{initials}
						</Avatar.Fallback>
					</Avatar.Root>
				</button>
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content className={styles.content} align="end" sideOffset={8}>
					{userHandle && (
						<>
							<div className={styles.handle}>@{userHandle}</div>
							<DropdownMenu.Separator className={styles.separator} />
						</>
					)}
					{menuItems.map(item => (
						<DropdownMenu.Item
							key={item.key}
							className={styles.item}
							onSelect={(): void => {
								window.location.href = item.href;
							}}
						>
							{item.label}
						</DropdownMenu.Item>
					))}
					{logoutItem && (
						<>
							<DropdownMenu.Separator className={styles.separator} />
							<DropdownMenu.Item className={styles.item} onSelect={(e: Event): void => e.preventDefault()}>
								<form method="post" action={logoutItem.href} className={styles.signOutForm}>
									<button type="submit" className={styles.signOutButton}>
										{logoutItem.label}
									</button>
								</form>
							</DropdownMenu.Item>
						</>
					)}
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	);
}
