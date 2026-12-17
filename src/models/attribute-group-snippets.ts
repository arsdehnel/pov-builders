import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, snakeCase, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { attributeGroups } from './attribute-groups';
import { stances } from './stances';
import { users } from './users';

export const attributeGroupSnippets = snakeCase.table(
	'attribute_group_snippets',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		attributeGroupId: text()
			.notNull()
			.references((): AnySQLiteColumn => attributeGroups.id, { onDelete: 'cascade' }),
		stanceId: text()
			.notNull()
			.references((): AnySQLiteColumn => stances.id, { onDelete: 'cascade' }),
		text: text().notNull(),
		createdAt: text().notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
		createdBy: text()
			.notNull()
			.references((): AnySQLiteColumn => users.id),
		updatedAt: text(),
		updatedBy: text().references((): AnySQLiteColumn => users.id),
		deletedAt: text(),
		deletedBy: text().references((): AnySQLiteColumn => users.id),
	},
	table => [uniqueIndex('attribute_group_snippets_group_id_stance_id_unique').on(table.attributeGroupId, table.stanceId)],
);
