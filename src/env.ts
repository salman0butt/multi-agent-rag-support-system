const required = (name: string): string => {
    const value = process.env[name];
    if (!value) {
        throw new Error(
            `Missing required environment variable: ${name}. See .env.example.`,
        );
    }
    return value;
};

const KEYS = [
    'GROQ_API_KEY',
    'OPENAI_API_KEY',
    'PINECONE_API_KEY',
    'PINECONE_INDEX_NAME',
] as const;

export const env = {
    get GROQ_API_KEY() {
        return required('GROQ_API_KEY');
    },
    get OPENAI_API_KEY() {
        return required('OPENAI_API_KEY');
    },
    get PINECONE_API_KEY() {
        return required('PINECONE_API_KEY');
    },
    get PINECONE_INDEX_NAME() {
        return required('PINECONE_INDEX_NAME');
    },
};

/** Force-validate every required env var. Call once at boot to fail fast. */
export const validateEnv = (): void => {
    for (const key of KEYS) required(key);
};
