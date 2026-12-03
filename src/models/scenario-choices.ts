import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, index, integer, snakeCase, text } from 'drizzle-orm/sqlite-core';
import { scenarios } from './scenarios';
import { stances } from './stances';
import { users } from './users';

export const scenarioChoices = snakeCase.table(
	'scenario_choices',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		scenarioId: text()
			.notNull()
			.references((): AnySQLiteColumn => scenarios.id, { onDelete: 'cascade' }),
		stanceId: text()
			.notNull()
			.references((): AnySQLiteColumn => stances.id, { onDelete: 'cascade' }),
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
	table => [index('scenario_choices_scenario_id_order_idx').on(table.scenarioId, table.order)],
);
