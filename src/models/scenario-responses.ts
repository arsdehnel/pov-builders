import crypto from 'node:crypto';
import { sql } from 'drizzle-orm';
import { type AnySQLiteColumn, snakeCase, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { scenarioChoices } from './scenario-choices';
import { scenarios } from './scenarios';
import { users } from './users';
import { views } from './views';

export const scenarioResponses = snakeCase.table(
	'scenario_responses',
	{
		id: text()
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		viewId: text()
			.notNull()
			.references((): AnySQLiteColumn => views.id, { onDelete: 'cascade' }),
		scenarioId: text()
			.notNull()
			.references((): AnySQLiteColumn => scenarios.id, { onDelete: 'cascade' }),
		scenarioChoiceId: text()
			.notNull()
			.references((): AnySQLiteColumn => scenarioChoices.id, { onDelete: 'cascade' }),
		createdAt: text().notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
		createdBy: text()
			.notNull()
			.references((): AnySQLiteColumn => users.id),
		updatedAt: text(),
		updatedBy: text().references((): AnySQLiteColumn => users.id),
		deletedAt: text(),
		deletedBy: text().references((): AnySQLiteColumn => users.id),
	},
	table => [uniqueIndex('scenario_responses_view_id_scenario_id_unique').on(table.viewId, table.scenarioId)],
);
