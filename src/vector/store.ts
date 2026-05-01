import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { PineconeStore } from '@langchain/pinecone';
import { Pinecone as PineconeClient } from '@pinecone-database/pinecone';
import { env } from '../env';

let storePromise: Promise<PineconeStore> | null = null;

const buildStore = (): Promise<PineconeStore> => {
    const embeddings = new GoogleGenerativeAIEmbeddings({
        model: 'gemini-embedding-001',
        apiKey: env.GOOGLE_API_KEY,
    });
    const pinecone = new PineconeClient({ apiKey: env.PINECONE_API_KEY });
    const pineconeIndex = pinecone.Index(env.PINECONE_INDEX_NAME);
    return PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex,
        maxConcurrency: 5,
    });
};

export const getVectorStore = (): Promise<PineconeStore> =>
    (storePromise ??= buildStore());
