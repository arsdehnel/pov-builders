import { defineRelations } from 'drizzle-orm';
import { apiKeys } from './api-keys';
import { attributeGroupSnippets } from './attribute-group-snippets';
import { attributeGroupValues } from './attribute-group-values';
import { attributeGroups } from './attribute-groups';
import { scenarioChoices } from './scenario-choices';
import { scenarioResponses } from './scenario-responses';
import { scenarios } from './scenarios';
import { stances } from './stances';
import { topics } from './topics';
import { users } from './users';
import { values } from './values';
import { viewValues } from './view-values';
import { views } from './views';

export default defineRelations(
	{
		topics,
		values,
		stances,
		users,
		apiKeys,
		views,
		viewValues,
		scenarios,
		scenarioChoices,
		scenarioResponses,
		attributeGroups,
		attributeGroupValues,
		attributeGroupSnippets,
	},
	r => ({
		topics: {
			values: r.many.values({
				from: r.topics.id,
				to: r.values.topicId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
			stances: r.many.stances({
				from: r.topics.id,
				to: r.stances.topicId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
			attributeGroups: r.many.attributeGroups({
				from: r.topics.id,
				to: r.attributeGroups.topicId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
		},
		values: {
			topic: r.one.topics({
				from: r.values.topicId,
				to: r.topics.id,
				optional: false,
			}),
			scenarios: r.many.scenarios({
				from: r.values.id,
				to: r.scenarios.valueId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
			attributeGroupValue: r.one.attributeGroupValues({
				from: r.values.id,
				to: r.attributeGroupValues.valueId,
				optional: true,
			}),
		},
		stances: {
			topic: r.one.topics({
				from: r.stances.topicId,
				to: r.topics.id,
				optional: false,
			}),
			attributeGroupSnippets: r.many.attributeGroupSnippets({
				from: r.stances.id,
				to: r.attributeGroupSnippets.stanceId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
		},
		attributeGroups: {
			topic: r.one.topics({
				from: r.attributeGroups.topicId,
				to: r.topics.id,
				optional: false,
			}),
			attributeGroupValues: r.many.attributeGroupValues({
				from: r.attributeGroups.id,
				to: r.attributeGroupValues.attributeGroupId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
			attributeGroupSnippets: r.many.attributeGroupSnippets({
				from: r.attributeGroups.id,
				to: r.attributeGroupSnippets.attributeGroupId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
		},
		attributeGroupValues: {
			attributeGroup: r.one.attributeGroups({
				from: r.attributeGroupValues.attributeGroupId,
				to: r.attributeGroups.id,
				optional: false,
			}),
			value: r.one.values({
				from: r.attributeGroupValues.valueId,
				to: r.values.id,
				optional: false,
			}),
		},
		attributeGroupSnippets: {
			attributeGroup: r.one.attributeGroups({
				from: r.attributeGroupSnippets.attributeGroupId,
				to: r.attributeGroups.id,
				optional: false,
			}),
			stance: r.one.stances({
				from: r.attributeGroupSnippets.stanceId,
				to: r.stances.id,
				optional: false,
			}),
		},
		scenarios: {
			value: r.one.values({
				from: r.scenarios.valueId,
				to: r.values.id,
				optional: false,
			}),
			scenarioChoices: r.many.scenarioChoices({
				from: r.scenarios.id,
				to: r.scenarioChoices.scenarioId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
		},
		scenarioChoices: {
			scenario: r.one.scenarios({
				from: r.scenarioChoices.scenarioId,
				to: r.scenarios.id,
				optional: false,
			}),
			stance: r.one.stances({
				from: r.scenarioChoices.stanceId,
				to: r.stances.id,
				optional: false,
			}),
		},
		scenarioResponses: {
			view: r.one.views({
				from: r.scenarioResponses.viewId,
				to: r.views.id,
				optional: false,
			}),
			scenario: r.one.scenarios({
				from: r.scenarioResponses.scenarioId,
				to: r.scenarios.id,
				optional: false,
			}),
			scenarioChoice: r.one.scenarioChoices({
				from: r.scenarioResponses.scenarioChoiceId,
				to: r.scenarioChoices.id,
				optional: false,
			}),
		},
		views: {
			user: r.one.users({
				from: r.views.userId,
				to: r.users.id,
				optional: false,
			}),
			topic: r.one.topics({
				from: r.views.topicId,
				to: r.topics.id,
				optional: false,
			}),
			overallStance: r.one.stances({
				from: r.views.overallStanceId,
				to: r.stances.id,
				optional: false,
			}),
		},
		users: {
			apiKeys: r.many.apiKeys({
				from: r.users.id,
				to: r.apiKeys.userId,
				where: {
					deletedAt: { isNull: true },
				},
			}),
		},
		apiKeys: {
			user: r.one.users({
				from: r.apiKeys.userId,
				to: r.users.id,
				optional: false,
			}),
		},
		viewValues: {
			view: r.one.views({
				from: r.viewValues.viewId,
				to: r.views.id,
				optional: false,
			}),
			value: r.one.values({
				from: r.viewValues.valueId,
				to: r.values.id,
				optional: false,
			}),
			stance: r.one.stances({
				from: r.viewValues.stanceId,
				to: r.stances.id,
				optional: false,
			}),
		},
	}),
);
