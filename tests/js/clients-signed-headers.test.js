/**
 * The client order app sends the signed card token and name as HTTP headers.
 * A header can only carry Latin-1 characters, so a name such as "Les Quizérables"
 * must be percent-encoded, and the server must be told to decode it.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const source = readFileSync(
	resolve(__dirname, '../../resources', 'clients', 'js', 'bootstrap.js'),
	'utf-8'
);

describe('clients bootstrap - signed headers', () => {
	it('percent-encodes the card token and the order name', () => {
		expect(source).toContain("['X-Card-Token'] = encodeURIComponent(ORDER_CARD_TOKEN)");
		expect(source).toContain("['X-Order-Name'] = encodeURIComponent(ORDER_NAME)");
	});

	it('announces the encoding to the server', () => {
		expect(source).toContain("['X-Signed-Params-Encoding'] = 'uri'");
	});

	it('produces the same encoding as PHP rawurldecode expects', () => {
		expect(decodeURIComponent(encodeURIComponent('Les Quizérables 🍺'))).toBe('Les Quizérables 🍺');
		expect(encodeURIComponent('Les Quizérables')).toBe('Les%20Quiz%C3%A9rables');
	});
});
