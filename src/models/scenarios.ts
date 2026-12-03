import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, index, integer, snakeCase, text } from 'drizzle-orm/sqlite-core';
import { scenarioTypes } from '@/data/scenario-types';
import { topics } from './topics';
import { users } from './users';
import { values } from './values';

export const scenarios = snakeCase.table(
	'scenarios',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		topicId: text()
			.notNull()
			.references((): AnySQLiteColumn => topics.id, { onDelete: 'cascade' }),
		valueId: text().references((): AnySQLiteColumn => values.id, { onDelete: 'cascade' }),
		type: text({ enum: scenarioTypes }).notNull(),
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
	table => [
		index('scenarios_topic_id_order_idx').on(table.topicId, table.order),
		index('scenarios_topic_id_value_id_idx').on(table.topicId, table.valueId),
	],
);
