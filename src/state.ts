import { Annotation, MessagesAnnotation } from '@langchain/langgraph';
import type { TeamKey } from './agents/types';

export type NextRepresentative = TeamKey | 'RESPOND';

export const StateAnnotation = Annotation.Root({
    ...MessagesAnnotation.spec,
    nextRepresentative: Annotation<NextRepresentative | undefined>,
});
