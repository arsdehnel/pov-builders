import topicRoutes from './topic';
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
};
