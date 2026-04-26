import type { ToolNode } from '@langchain/langgraph/prebuilt';

export type TeamKey = 'MARKETING' | 'LEARNING';

export type Tool = ConstructorParameters<typeof ToolNode>[0][number];

export interface Team {
    key: TeamKey;
    agentNode: string;
    toolNode: string;
    tools: Tool[];
    systemPrompt: string;
}
