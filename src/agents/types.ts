import type { StructuredToolInterface } from '@langchain/core/tools';

export type TeamKey = 'MARKETING' | 'LEARNING';

export type Tool = StructuredToolInterface;

export interface Team {
    key: TeamKey;
    agentNode: string;
    toolNode: string;
    tools: Tool[];
    systemPrompt: string;
}
