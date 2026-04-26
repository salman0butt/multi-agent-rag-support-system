import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { getVectorStore } from '../vector/store';

export const KB_RETRIEVER_TOOL_NAME = 'retrieve_learning_knowledge_base';

export const kbRetrieverTool = tool(
    async ({ query }) => {
        const store = await getVectorStore();
        const docs = await store.similaritySearch(query, 4);
        return docs.map((d) => d.pageContent).join('\n\n');
    },
    {
        name: KB_RETRIEVER_TOOL_NAME,
        description:
            'Search and return information about syllabus, courses, FAQs, career doubts.',
        schema: z.object({
            query: z.string().describe('The query to search the knowledge base'),
        }),
    },
);
