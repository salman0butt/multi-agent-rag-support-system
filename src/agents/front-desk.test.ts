import { describe, expect, test } from 'bun:test';
import { routeFromFrontDesk } from './front-desk';

const stateWith = (next: unknown) =>
    ({ messages: [], nextRepresentative: next }) as any;

describe('routeFromFrontDesk', () => {
    test('routes MARKETING to the marketing agent node', () => {
        expect(routeFromFrontDesk(stateWith('MARKETING'))).toBe('marketingSupport');
    });

    test('routes LEARNING to the learning agent node', () => {
        expect(routeFromFrontDesk(stateWith('LEARNING'))).toBe('learningSupport');
    });

    test('ends when the classifier said RESPOND', () => {
        expect(routeFromFrontDesk(stateWith('RESPOND'))).toBe('__end__');
    });

    test('ends when nextRepresentative is undefined', () => {
        expect(routeFromFrontDesk(stateWith(undefined))).toBe('__end__');
    });

    test('ends when nextRepresentative is an unknown value', () => {
        expect(routeFromFrontDesk(stateWith('SALES'))).toBe('__end__');
    });
});
