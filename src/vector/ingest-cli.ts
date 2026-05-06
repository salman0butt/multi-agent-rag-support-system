import { validateEnv } from '../env';
import { indexTheDocument } from './ingest';

const DEFAULT_PDF = './cg-knowledge-base.pdf';

validateEnv();
const filePath = process.argv[2] ?? DEFAULT_PDF;
await indexTheDocument(filePath);
