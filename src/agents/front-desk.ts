import { END } from '@langchain/langgraph';
import { z } from 'zod';
import { model } from '../model';
import { NODES } from '../nodes';
import {
    FRONTDESK_CATEGORIZATION_HUMAN_PROMPT,
    FRONTDESK_CATEGORIZATION_SYSTEM_PROMPT,
    FRONTDESK_RESPONDER_PROMPT,
} from '../prompts';
import { StateAnnotation } from '../state';
import { TEAMS } from './teams';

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

export const routeFromFrontDesk = (state: State): string => {
    const next = state.nextRepresentative;
    if (!next || next === 'RESPOND') return END;
    return TEAMS.find((t) => t.key === next)?.agentNode ?? END;
};

export const wireFrontDesk = <B>(builder: B): B => {
    const routeMap: Record<string, string> = {
        ...Object.fromEntries(TEAMS.map((t) => [t.agentNode, t.agentNode])),
        [END]: END,
    };
    (builder as any).addConditionalEdges(
        NODES.frontDesk,
        routeFromFrontDesk,
        routeMap,
    );
    return builder;
};
