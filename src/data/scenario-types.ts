export const scenarioTypes = ['HOT_TAKE', 'SCENARIO'] as const;

export type ScenarioType = (typeof scenarioTypes)[number];
