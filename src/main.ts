import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { AIMessage, type BaseMessage, ToolMessage } from '@langchain/core/messages';
import { validateEnv } from './env';
import { app } from './graph';

const THREAD_ID = 'cli';
const config = { configurable: { thread_id: THREAD_ID } };

const USER_PROMPT = 'you > ';

const stringifyContent = (content: BaseMessage['content']): string => {
    if (typeof content === 'string') return content;
    return JSON.stringify(content);
};

const truncate = (text: string, max = 240): string =>
    text.length > max ? `${text.slice(0, max)}…` : text;

const printMessage = (msg: BaseMessage, node: string): void => {
    if (AIMessage.isInstance(msg)) {
        if (msg.tool_calls?.length) {
            for (const call of msg.tool_calls) {
                console.log(
                    `  [${node}] → tool call: ${call.name}(${JSON.stringify(call.args)})`,
                );
            }
        }
        const text = stringifyContent(msg.content).trim();
        if (text) console.log(`assistant > ${text}`);
        return;
    }

    if (ToolMessage.isInstance(msg)) {
        const name = msg.name ?? 'tool';
        console.log(`  [${node}] ← ${name}: ${truncate(stringifyContent(msg.content))}`);
        return;
    }
};

const runTurn = async (query: string): Promise<void> => {
    const stream = await app.stream(
        { messages: [{ role: 'user', content: query }] },
        config,
    );

    for await (const update of stream) {
        for (const [node, value] of Object.entries(update)) {
            const messages = (value as { messages?: BaseMessage[] })?.messages;
            if (!messages?.length) continue;
            for (const msg of messages) printMessage(msg, node);
        }
    }
};

export default async function main(): Promise<void> {
    validateEnv();

    const initial = process.argv.slice(2).join(' ').trim();
    if (initial) {
        console.log(`${USER_PROMPT}${initial}`);
        await runTurn(initial);
    }

    const rl = readline.createInterface({
        input: stdin,
        output: stdout,
        prompt: USER_PROMPT,
    });

    rl.prompt();
    for await (const line of rl) {
        const trimmed = line.trim();
        if (!trimmed) {
            rl.prompt();
            continue;
        }
        if (trimmed === '/exit' || trimmed === '/quit') break;

        await runTurn(trimmed);
        rl.prompt();
    }

    rl.close();
}
