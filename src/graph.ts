import { MemorySaver, START, StateGraph } from '@langchain/langgraph';
import {
    TEAMS,
    frontDeskHandler,
    wireFrontDesk,
    wireTeam,
} from './agents';
import { NODES } from './nodes';
import { StateAnnotation } from './state';

const builder = new StateGraph(StateAnnotation)
    .addNode(NODES.frontDesk, frontDeskHandler)
    .addEdge(START, NODES.frontDesk);

for (const team of TEAMS) {
    wireTeam(builder, team);
}

wireFrontDesk(builder);

export const checkpointer = new MemorySaver();
export const app = builder.compile({ checkpointer });
