import { z } from 'zod';
import { model } from '../model';
import {
    FRONTDESK_CATEGORIZATION_HUMAN_PROMPT,
    FRONTDESK_CATEGORIZATION_SYSTEM_PROMPT,
    FRONTDESK_RESPONDER_PROMPT,
} from '../prompts';
import { StateAnnotation } from '../state';
import { TEAMS } from './teams';
import type { Team, TeamKey } from './types';

type State = typeof StateAnnotation.State;

const RouteSchema = z.object({
    nextRepresentative: z.enum(['MARKETING', 'LEARNING', 'RESPOND']),
});

const classifierModel = model.withStructuredOutput(RouteSchema, {
    name: 'route_to_team',
});

export const frontDeskHandler = async (state: State) => {
    const supportResponse = await model.invoke([
        { role: 'system', content: FRONTDESK_RESPONDER_PROMPT },
        ...state.messages,
    ]);

    const { nextRepresentative } = await classifierModel.invoke([
        { role: 'system', content: FRONTDESK_CATEGORIZATION_SYSTEM_PROMPT },
        ...state.messages,
        supportResponse,
        { role: 'user', content: FRONTDESK_CATEGORIZATION_HUMAN_PROMPT },
    ]);

    return {
        messages: [supportResponse],
        nextRepresentative,
    };
};

const TEAM_BY_KEY = new Map<TeamKey, Team>(TEAMS.map((t) => [t.key, t]));

export const routeFromFrontDesk = (state: State): string => {
    const next = state.nextRepresentative;
    if (!next || next === 'RESPOND') return '__end__';
    return TEAM_BY_KEY.get(next)?.agentNode ?? '__end__';
};
