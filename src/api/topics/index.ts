import topicRoutes from './topic';
import topicAttributeGroupRoutes from './topic-attribute-group';
import topicAttributeGroupSnippetRoutes from './topic-attribute-group-snippet';
import topicAttributeGroupSnippetsRoutes from './topic-attribute-group-snippets';
import topicAttributeGroupValueRoutes from './topic-attribute-group-value';
import topicAttributeGroupValuesRoutes from './topic-attribute-group-values';
import topicAttributeGroupsRoutes from './topic-attribute-groups';
import topicScenarioRoutes from './topic-scenario';
import topicScenarioChoiceRoutes from './topic-scenario-choice';
import topicScenarioChoicesRoutes from './topic-scenario-choices';
import topicScenariosRoutes from './topic-scenarios';
import topicStanceRoutes from './topic-stance';
import topicStancesRoutes from './topic-stances';
import topicValueRoutes from './topic-value';
import topicValuesRoutes from './topic-values';
import topicsRoutes from './topics';

export default {
	topics: topicsRoutes,
	topic: topicRoutes,
	topicStances: topicStancesRoutes,
	topicStance: topicStanceRoutes,
	topicValues: topicValuesRoutes,
	topicValue: topicValueRoutes,
	topicScenarios: topicScenariosRoutes,
	topicScenario: topicScenarioRoutes,
	topicScenarioChoices: topicScenarioChoicesRoutes,
	topicScenarioChoice: topicScenarioChoiceRoutes,
	topicAttributeGroups: topicAttributeGroupsRoutes,
	topicAttributeGroup: topicAttributeGroupRoutes,
	topicAttributeGroupValues: topicAttributeGroupValuesRoutes,
	topicAttributeGroupValue: topicAttributeGroupValueRoutes,
	topicAttributeGroupSnippets: topicAttributeGroupSnippetsRoutes,
	topicAttributeGroupSnippet: topicAttributeGroupSnippetRoutes,
};
