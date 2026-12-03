import type { z } from 'zod';
import type { scenarioChoices } from '@/models';
import type { scenarioChoicesSchemas } from '@/schemas';

export type ScenarioChoiceDBRead = typeof scenarioChoices.$inferSelect;
export type ScenarioChoiceFormInput = z.input<typeof scenarioChoicesSchemas.form>;
