import { createRetrieverTool } from '@langchain/classic/tools/retriever';
import { getVectorStore } from '../vector/store';

export const KB_RETRIEVER_TOOL_NAME = 'retrieve_learning_knowledge_base';

const store = await getVectorStore();

export const kbRetrieverTool = createRetrieverTool(store.asRetriever({ k: 4 }), {
    name: KB_RETRIEVER_TOOL_NAME,
    description:
        'Search and return information about syllabus, courses, FAQs, career doubts.',
});
