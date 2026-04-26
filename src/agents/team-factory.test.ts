import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { describe, expect, test } from 'bun:test';
import { createTeamToolRouter, trimTrailingAi } from './team-factory';
import type { Team } from './types';

const fakeTeam: Team = {
    key: 'MARKETING',
    agentNode: 'fakeAgent',
    toolNode: 'fakeTools',
    tools: [],
    systemPrompt: '',
};

describe('trimTrailingAi', () => {
    test('drops the last message when it is from the assistant', () => {
        const messages = [new HumanMessage('hi'), new AIMessage('hello')];
        expect(trimTrailingAi(messages)).toHaveLength(1);
    });

    test('returns input untouched when last message is not assistant', () => {
        const messages = [new AIMessage('hello'), new HumanMessage('hi')];
        expect(trimTrailingAi(messages)).toHaveLength(2);
    });

    test('handles empty input', () => {
        expect(trimTrailingAi([])).toEqual([]);
    });
});

describe('createTeamToolRouter', () => {
    const route = createTeamToolRouter(fakeTeam);

    test("routes to the team's tool node when the last AI message has tool_calls", () => {
        const ai = new AIMessage({
            content: '',
            tool_calls: [{ id: '1', name: 'x', args: {} }],
        });
        const state = { messages: [ai], nextRepresentative: undefined } as any;
        expect(route(state)).toBe('fakeTools');
    });

    test('ends when the last AI message has no tool_calls', () => {
        const ai = new AIMessage('done');
        const state = { messages: [ai], nextRepresentative: undefined } as any;
        expect(route(state)).toBe('__end__');
    });
});
