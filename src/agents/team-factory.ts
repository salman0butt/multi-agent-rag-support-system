import type { AIMessage, BaseMessage } from '@langchain/core/messages';
import { END } from '@langchain/langgraph';
import { ToolNode } from '@langchain/langgraph/prebuilt';
import { model } from '../model';
import { StateAnnotation } from '../state';
import type { Team } from './types';

type State = typeof StateAnnotation.State;

export const trimTrailingAi = (messages: BaseMessage[]): BaseMessage[] =>
    messages.at(-1)?.getType() === 'ai' ? messages.slice(0, -1) : messages;

export const createTeamToolNode = (team: Team) => new ToolNode(team.tools);

export const createTeamHandler = (team: Team) => async (state: State) => {
    const llm = model.bindTools(team.tools);
    const response = await llm.invoke([
        { role: 'system', content: team.systemPrompt },
        ...trimTrailingAi(state.messages),
    ]);
    return { messages: [response] };
};

export const createTeamToolRouter = (team: Team) => (state: State): string => {
    const last = state.messages.at(-1) as AIMessage | undefined;
    return last?.tool_calls?.length ? team.toolNode : '__end__';
};

/**
 * Wire one team's subgraph (agent node + tool node + tool-loop edge + tool router)
 * onto an existing StateGraph builder. Encapsulates the only `as any` we need
 * because LangGraph's chained-builder generics cannot model a config-driven loop.
 */
export const wireTeam = <B>(builder: B, team: Team): B => {
    (builder as any)
        .addNode(team.agentNode, createTeamHandler(team))
        .addNode(team.toolNode, createTeamToolNode(team))
        .addEdge(team.toolNode, team.agentNode)
        .addConditionalEdges(team.agentNode, createTeamToolRouter(team), {
            [team.toolNode]: team.toolNode,
            __end__: END,
        });
    return builder;
};
