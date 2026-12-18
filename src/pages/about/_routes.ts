import { route } from 'rwsdk/router';
import Pages__about from '../about';
import Pages__about__builders__character from './builders/character';
import Pages__about__builders__choose_your_own_adventure from './builders/choose-your-own-adventure';
import Pages__about__builders__survey from './builders/survey';
import Pages__about__inspiration from './inspiration';
import Pages__about__sharing from './sharing';
import Pages__about__stances from './stances';
import Pages__about__values from './values';

export default {
	default: [
		route('/', Pages__about),
		route('/inspiration', Pages__about__inspiration),
		route('/sharing', Pages__about__sharing),
		route('/values', Pages__about__values),
		route('/stances', Pages__about__stances),
		route('/builders/survey', Pages__about__builders__survey),
		route('/builders/choose-your-own-adventure', Pages__about__builders__choose_your_own_adventure),
		route('/builders/character', Pages__about__builders__character),
	],
};
