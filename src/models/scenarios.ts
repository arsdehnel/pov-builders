import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, integer, snakeCase, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { users } from './users';
import { values } from './values';

export const scenarios = snakeCase.table(
	'scenarios',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		valueId: text()
			.notNull()
			.references((): AnySQLiteColumn => values.id, { onDelete: 'cascade' }),
		title: text().notNull(),
		text: text().notNull(),
		order: integer().notNull(),
		createdAt: text().notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
		createdBy: text()
			.notNull()
			.references((): AnySQLiteColumn => users.id),
		updatedAt: text(),
		updatedBy: text().references((): AnySQLiteColumn => users.id),
		deletedAt: text(),
		deletedBy: text().references((): AnySQLiteColumn => users.id),
	},
	table => [uniqueIndex('scenarios_value_id_order_unique').on(table.valueId, table.order)],
);
