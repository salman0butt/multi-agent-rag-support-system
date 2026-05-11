import { validateEnv } from './env';
import { app } from './graph';

const THREAD_ID = 'cli';
const config = { configurable: { thread_id: THREAD_ID } };

const runTurn = async (query: string) => {
    const stream = await app.stream(
        { messages: [{ role: 'user', content: query }] },
        config,
    );

    for await (const value of stream) {
        console.log('----STEP----');
        console.log(value);
        console.log('----STEP----');
    }
};

export default async function main() {
    validateEnv();

    const initial = process.argv.slice(2).join(' ').trim();
    if (initial) await runTurn(initial);

    process.stdout.write('> ');
    for await (const line of console as unknown as AsyncIterable<string>) {
        const trimmed = line.trim();
        if (!trimmed) {
            process.stdout.write('> ');
            continue;
        }
        if (trimmed === '/exit' || trimmed === '/quit') break;

        await runTurn(trimmed);
        process.stdout.write('> ');
    }
}
