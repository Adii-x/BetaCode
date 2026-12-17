import { ChatGroq } from "@langchain/groq";
import { getApiKey } from "../../utils/file.util.js";
import { ToolMessage } from "langchain";
import { upsertFile, readFile, listFiles } from "../tools/file.tool.js";

const tools = {
    [upsertFile.name]: upsertFile,
    [readFile.name]: readFile,
    [listFiles.name]: listFiles,
};

/**
 * Handles the LLM node logic for the graph state
 * @param {Object} state - The current state of the graph
 * @returns {Promise<Object>} - The updated state of the graph
 */
export async function LLMNode(state) {
    const model = new ChatGroq({
        model: "openai/gpt-oss-120b",
        apiKey: (await getApiKey()).apiKey,
    });

    const modelWithTools = model.bindTools(
        [upsertFile, readFile, listFiles],
        { parallel_tool_calls: false },
    );

    const stream = await modelWithTools.stream(state.messages);

    let aiMessage = null;
    let hasText = false;
    for await (const chunk of stream) {
        if (chunk.text) {
            if (!hasText) process.stdout.write("[AI]: ");
            process.stdout.write(chunk.text);
            hasText = true;
        }

        aiMessage = aiMessage ? aiMessage.concat(chunk) : chunk;
    }

    if (hasText) process.stdout.write("\n");

    return {
        messages: [...state.messages, aiMessage],
    };
}

/**
 * Handles the tool_calls from the AI
 * @param {Object} state - The state of the graph
 * @returns {Promise<Object>} - The updated state of the graph after tool execution
 */
export async function ToolNode(state) {
    const lastMessage = state.messages[state.messages.length - 1];
    const toolCalls = lastMessage.tool_calls ?? [];

    const toolResults = await Promise.all(
        toolCalls.map(async (toolCall) => {
            const selectedTool = tools[toolCall.name];

            if (!selectedTool) {
                throw new Error(`Unknown tool: ${toolCall.name}`);
            }

            const result = await selectedTool.invoke(toolCall.args);
            return new ToolMessage({
                content: String(result),
                name: toolCall.name,
                tool_call_id: toolCall.id,
            });
        }),
    );

    return {
        messages: [...state.messages, ...toolResults],
    };
}