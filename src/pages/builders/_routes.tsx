import { route } from 'rwsdk/router';
import { ensureSession, requirePermissions } from '@/interrupters';
import Pages__builders__character__build from './character/build';
import Pages__builders__character from './character/index';
import Pages__builders__cyoa from './choose-your-own-adventure/index';
import Pages__builders__cyoa__reflect from './choose-your-own-adventure/reflect';
import Pages__builders__cyoa__scenario from './choose-your-own-adventure/scenario';
import Pages__views__survey from './survey/overall';
import Pages__views__reflect from './survey/reflect';
import Pages__views__reflect_value from './survey/reflect-value';

export default {
	default: [
		route('/character', [ensureSession, requirePermissions('topics:read', 'stances:read'), Pages__builders__character]),
		route('/character/build', [
			ensureSession,
			requirePermissions('topics:read', 'stances:read', 'views:read'),
			Pages__builders__character__build,
		]),
		route('/choose-your-own-adventure', [
			ensureSession,
			requirePermissions('topics:read', 'stances:read', 'values:read'),
			Pages__builders__cyoa,
		]),
		route('/choose-your-own-adventure/reflect', [
			ensureSession,
			requirePermissions('topics:read', 'stances:read', 'scenarios:read', 'views:read'),
			Pages__builders__cyoa__reflect,
		]),
		route('/choose-your-own-adventure/scenario/:scenarioId', [
			ensureSession,
			requirePermissions('topics:read', 'stances:read', 'scenarios:read'),
			Pages__builders__cyoa__scenario,
		]),
		route('/survey', [ensureSession, requirePermissions('topics:read', 'stances:read', 'values:read'), Pages__views__survey]),
		route('/survey/reflect', [requirePermissions('views:read'), Pages__views__reflect]),
		route('/survey/reflect/:valueId', [requirePermissions('views:read'), Pages__views__reflect_value]),
	],
};
