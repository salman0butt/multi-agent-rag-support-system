import { END, StateGraph } from '@langchain/langgraph';
import {
    TEAMS,
    frontDeskHandler,
    routeFromFrontDesk,
    wireTeam,
} from './agents';
import { NODES } from './nodes';
import { StateAnnotation } from './state';

const builder = new StateGraph(StateAnnotation)
    .addNode(NODES.frontDesk, frontDeskHandler)
    .addEdge('__start__', NODES.frontDesk);

for (const team of TEAMS) {
    wireTeam(builder, team);
}

const frontDeskRouteMap: Record<string, string> = {
    ...Object.fromEntries(TEAMS.map((t) => [t.agentNode, t.agentNode])),
    __end__: END,
};

(builder as any).addConditionalEdges(
    NODES.frontDesk,
    routeFromFrontDesk,
    frontDeskRouteMap,
);

export const app = builder.compile();
