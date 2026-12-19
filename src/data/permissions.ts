import type { Permission } from '@/types/permissions';
import type { PermissionRole } from './roles';

type RoleEntry = PermissionRole | '*';

// biome-ignore lint/nursery/useExplicitType: This is a constant and a data source/inference source for other types so we can't type this without causing problems in those
const permissions = {
	// this is here to allow our "fully public" items to have a permission to use so we can force all links and actions to have a permission
	// but those that don't actually need to be protected can use this
	__controls: {
		read: ['*'],
	},
	'api-keys': {
		read: ['BASIC', 'ADMIN'],
		copy: ['BASIC', 'ADMIN'],
		create: ['BASIC', 'ADMIN'],
		update: ['BASIC', 'ADMIN'],
		delete: ['BASIC', 'ADMIN'],
	},
	auth: {
		login: ['PUBLIC', 'GUEST'],
		logout: ['GUEST', 'BASIC', 'ADMIN'],
	},
	views: {
		read: ['GUEST', 'BASIC', 'ADMIN'],
		create: ['GUEST', 'BASIC', 'ADMIN'],
		update: ['GUEST', 'BASIC', 'ADMIN'],
		delete: ['BASIC', 'ADMIN'],
	},
	profile: {
		read: ['BASIC', 'ADMIN'],
		update: ['ADMIN'],
	},
	topics: {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	values: {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	stances: {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	scenarios: {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	'scenario-choices': {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	'scenario-responses': {
		read: ['GUEST', 'BASIC', 'ADMIN'],
		create: ['GUEST', 'BASIC', 'ADMIN'],
		update: ['GUEST', 'BASIC', 'ADMIN'],
		delete: ['BASIC', 'ADMIN'],
	},
	'attribute-groups': {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	'attribute-group-values': {
		read: ['*'],
		create: ['ADMIN'],
		delete: ['ADMIN'],
	},
	'attribute-group-snippets': {
		read: ['*'],
		create: ['ADMIN'],
		update: ['ADMIN'],
		delete: ['ADMIN'],
	},
	share: {
		pov: ['BASIC', 'ADMIN'],
	},
} as const satisfies Record<string, Record<string, RoleEntry[]>>;

export default permissions;

export const flattenedPermissions: Array<{ permission: Permission; roles: string[] }> = Object.entries(permissions).flatMap(
	([resource, actions]) =>
		Object.entries(actions).map(([action, roles]) => ({
			permission: `${resource}:${action}` as Permission,
			roles: roles as string[],
		})),
);

export const permissionValues = Object.entries(permissions).flatMap(([resource, actions]) =>
	Object.keys(actions).map(action => `${resource}:${action}`),
) as [Permission, ...Permission[]];
