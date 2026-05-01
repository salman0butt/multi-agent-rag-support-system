import { validateEnv } from './env';
import { app } from './graph';

const DEFAULT_QUERY = 'Which language the GenAI course is in?';

export default async function main() {
    validateEnv();
    const query = process.argv.slice(2).join(' ').trim() || DEFAULT_QUERY;

    const stream = await app.stream({
        messages: [{ role: 'user', content: query }],
    });

    for await (const value of stream) {
        console.log('----STEP----');
        console.log(value);
        console.log('----STEP----');
    }
}
