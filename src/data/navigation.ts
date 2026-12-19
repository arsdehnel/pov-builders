import { EnterIcon, ExitIcon, HomeIcon } from '@radix-ui/react-icons';
import type { Permission } from '@/types';

export type ViewMode = { key: string; label: string; description: string };
export const envs = ['integration', 'staging'];
export const VIEW_MODES: ViewMode[] = [
	{
		key: 'survey',
		label: 'Survey',
		description: 'Pick an overall stance on a topic and reflect on how it aligns with your values.',
	},
	{
		key: 'choose-your-own-adventure',
		label: 'Choose Your Own Adventure',
		description: 'Work through a topic via branching narrative choices.',
	},
	{
		key: 'character',
		label: 'Character Builder',
		description: 'Build a character that represents your position, then shape it attribute by attribute.',
	},
];

export type NavItem = {
	key: string;
	label: string;
	href: string;
	icon?: React.ComponentType;
	requiredPermission: Permission;
	basePage?: string;
};

/** Serializable subset of NavItem safe to pass across the RSC boundary to client components. */
export type ClientNavItem = Omit<NavItem, 'icon'>;

export const navItems: Record<string, NavItem[]> = {
	profile: [
		{
			key: 'profile',
			href: '/profile',
			label: 'Profile',
			requiredPermission: 'profile:read',
		},
		{
			key: 'api-keys',
			href: '/profile/api-keys',
			label: 'API Keys',
			requiredPermission: 'api-keys:read',
		},
		{
			key: 'login',
			label: 'Login',
			href: '/auth/login',
			icon: EnterIcon,
			requiredPermission: 'auth:login',
			basePage: 'auth',
		},
		{
			key: 'logout',
			label: 'Logout',
			href: '/api/oauth/logout',
			icon: ExitIcon,
			requiredPermission: 'auth:logout',
			basePage: 'auth',
		},
	],
	main: [{ key: 'home', label: 'Home', href: '/', icon: HomeIcon, requiredPermission: '__controls:read' }],
};

export function homeUrl(currentHostname: string): string {
	if (import.meta.env.DEV) return '/dev/topic/clear';
	const cfDomain = 'pov.builders';
	if (currentHostname === cfDomain) return '/';
	const [firstSegment, ...rest] = currentHostname.split('.');
	// On an env subdomain (e.g. integration.pov.builders) — already at the root of this env
	if (envs.includes(firstSegment)) return '/';
	// On a topic subdomain (e.g. urban-development.pov.builders or urban-development.integration.pov.builders)
	// — strip the topic prefix to reach the env or production root
	return `https://${rest.join('.')}/`;
}

export function topicUrl(subdomain: string, currentHostname: string): string {
	if (import.meta.env.DEV) {
		return `/dev/topic/${subdomain}`;
	}
	const cfDomain = 'pov.builders';

	const [firstPortion, ...rest] = currentHostname.split('.');
	if (envs.includes(firstPortion) || currentHostname === cfDomain) {
		return `https://${subdomain}.${currentHostname}`;
	}
	return `https://${subdomain}.${rest.join('.')}`;
}

export function getNavItems(navType: keyof typeof navItems, userPerms: Permission[] = []): NavItem[] {
	const typeNavItems = navItems[navType];
	return typeNavItems.filter(i => {
		if (!userPerms?.includes(i.requiredPermission)) {
			return false;
		}
		return true;
	});
}
