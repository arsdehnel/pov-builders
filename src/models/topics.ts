import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, snakeCase, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { users } from './users';

export const topics = snakeCase.table(
	'topics',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		subdomain: text().notNull(),
		title: text().notNull(),
		description: text(),
		atpUri: text(),
		atpCid: text(),
		createdAt: text().notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
		createdBy: text()
			.notNull()
			.references((): AnySQLiteColumn => users.id),
		updatedAt: text(),
		updatedBy: text().references((): AnySQLiteColumn => users.id),
		deletedAt: text(),
		deletedBy: text().references((): AnySQLiteColumn => users.id),
	},
	table => [uniqueIndex('topics_subdomain_unique').on(table.subdomain)],
);
