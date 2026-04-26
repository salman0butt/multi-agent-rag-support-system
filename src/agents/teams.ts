import { NODES } from '../nodes';
import {
    LEARNING_TEAM_PROMPT,
    MARKETING_TEAM_PROMPT,
} from '../prompts';
import { kbRetrieverTool } from '../tools/learning';
import { getOffers } from '../tools/marketing';
import type { Team } from './types';

export const TEAMS: readonly Team[] = [
    {
        key: 'MARKETING',
        agentNode: NODES.marketingAgent,
        toolNode: NODES.marketingTools,
        tools: [getOffers],
        systemPrompt: MARKETING_TEAM_PROMPT,
    },
    {
        key: 'LEARNING',
        agentNode: NODES.learningAgent,
        toolNode: NODES.learningTools,
        tools: [kbRetrieverTool],
        systemPrompt: LEARNING_TEAM_PROMPT,
    },
];
