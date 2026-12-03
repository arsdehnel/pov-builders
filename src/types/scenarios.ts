import type { z } from 'zod';
import type { scenarios } from '@/models';
import type { scenariosSchemas } from '@/schemas';

export type ScenarioDBRead = typeof scenarios.$inferSelect;
export type ScenarioFormInput = z.input<typeof scenariosSchemas.form>;
