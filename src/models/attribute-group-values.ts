import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, snakeCase, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { attributeGroups } from './attribute-groups';
import { users } from './users';
import { values } from './values';

export const attributeGroupValues = snakeCase.table(
	'attribute_group_values',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		attributeGroupId: text()
			.notNull()
			.references((): AnySQLiteColumn => attributeGroups.id, { onDelete: 'cascade' }),
		valueId: text()
			.notNull()
			.references((): AnySQLiteColumn => values.id, { onDelete: 'cascade' }),
		createdAt: text().notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
		createdBy: text()
			.notNull()
			.references((): AnySQLiteColumn => users.id),
		updatedAt: text(),
		updatedBy: text().references((): AnySQLiteColumn => users.id),
		deletedAt: text(),
		deletedBy: text().references((): AnySQLiteColumn => users.id),
	},
	table => [uniqueIndex('attribute_group_values_value_id_unique').on(table.valueId)],
);
