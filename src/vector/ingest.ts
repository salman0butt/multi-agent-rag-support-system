import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { getVectorStore } from './store';

export async function indexTheDocument(filePath: string) {
    const loader = new PDFLoader(filePath, { splitPages: false });
    const [doc] = await loader.load();
    if (!doc) throw new Error(`PDF produced no documents: ${filePath}`);

    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 100,
    });

    const texts = await textSplitter.splitText(doc.pageContent);
    const documents = texts.map((chunk) => ({
        pageContent: chunk,
        metadata: doc.metadata,
    }));

    const store = await getVectorStore();
    await store.addDocuments(documents);

    console.log('Done ✅');
}
