import { apiFailure } from '@arsdehnel/rwsdk-atp/response';
import { except, route } from 'rwsdk/router';

import oauthRoutes from './oauth';
import oauthClientMetadata from './oauth/client-metadata';
import topicsRoutes from './topics';
export default [
	except(error => apiFailure(error, 'An error occurred', import.meta.env.DEV)),
	route('/oauth/callback', oauthRoutes.callback),
	route('/oauth/login', oauthRoutes.login),
	route('/oauth/logout', oauthRoutes.logout),
	route('/oauth/client-metadata.json', oauthClientMetadata),
	route('/topics', topicsRoutes.topics),
	route('/topics/:topicId', topicsRoutes.topic),
	route('/topics/:topicId/stances', topicsRoutes.topicStances),
	route('/topics/:topicId/stances/:stanceId', topicsRoutes.topicStance),
	route('/topics/:topicId/values', topicsRoutes.topicValues),
	route('/topics/:topicId/values/:valueId', topicsRoutes.topicValue),
	route('/topics/:topicId/scenarios', topicsRoutes.topicScenarios),
	route('/topics/:topicId/scenarios/:scenarioId', topicsRoutes.topicScenario),
	route('/topics/:topicId/scenarios/:scenarioId/choices', topicsRoutes.topicScenarioChoices),
	route('/topics/:topicId/scenarios/:scenarioId/choices/:choiceId', topicsRoutes.topicScenarioChoice),
	route('/topics/:topicId/attribute-groups', topicsRoutes.topicAttributeGroups),
	route('/topics/:topicId/attribute-groups/:groupId', topicsRoutes.topicAttributeGroup),
	route('/topics/:topicId/attribute-groups/:groupId/values', topicsRoutes.topicAttributeGroupValues),
	route('/topics/:topicId/attribute-groups/:groupId/values/:agvId', topicsRoutes.topicAttributeGroupValue),
	route('/topics/:topicId/attribute-groups/:groupId/snippets', topicsRoutes.topicAttributeGroupSnippets),
	route('/topics/:topicId/attribute-groups/:groupId/snippets/:snippetId', topicsRoutes.topicAttributeGroupSnippet),
	route('*', () => Response.json({ success: false, error: 'Not found' }, { status: 404 })),
];
