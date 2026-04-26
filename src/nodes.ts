export const NODES = {
    frontDesk: 'frontDeskSupport',
    marketingAgent: 'marketingSupport',
    marketingTools: 'marketingTools',
    learningAgent: 'learningSupport',
    learningTools: 'learningTools',
} as const;

export type NodeName = (typeof NODES)[keyof typeof NODES];
