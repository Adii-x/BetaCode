import { tool } from "langchain";
import * as z from "zod";
import fs from "fs/promises";

/**
 * Create/Update a file (Create if it doesn't exist, Update if it does)
 */
export const upsertFile = tool(
    async function ({ path, content }) {
        await fs.writeFile(path, content);
        return `Successfully created or updated ${path}.`;
    },
    {
        name: "upsertFile",
        description:
            "Create or update one file. If it doesn't exist, it will be created. If it does exist, it will be updated.",
        schema: z.object({
            path: z
                .string()
                .describe("absolute path of the file to be created/updated"),
            content: z
                .string()
                .describe("content to write to be created/updated"),
        }),
    },
);

/**
 * Read the contents of a file
 */
export const readFile = tool(
    async function ({ files }) {
        const results = await Promise.all(
            files.map(async (file) => {
                const content = await fs.readFile(file.path, "utf-8");
                return {
                    path: file.path,
                    content,
                };
            }),
        );
        return JSON.stringify(results);
    },
    {
        name: "readFile",
        description:
            "Read the contents of a file. If the file doesn't exist, it will return an error.",
        schema: z.object({
            files: z
                .array(
                    z.object({
                        path: z
                            .string()
                            .describe("absolute path of the file to be read"),
                    }),
                )
                .describe("files to read"),
        }),
    },
);

/**
 * List all the files and directories (recursive) in current working directory (ignore folders like node_modules, .git, etc.)
 */
export const listFiles = tool(
    async function ({ folder }) {
        const results = [];

        async function traverse(currentFolder) {
            const entries = await fs.readdir(currentFolder, {
                withFileTypes: true,
            });

            for (const entry of entries) {
                const fullPath = `${currentFolder}/${entry.name}`;

                if (entry.isDirectory()) {
                    if (
                        entry.name === "node_modules" ||
                        entry.name === ".git"
                    ) {
                        continue;
                    }
                    await traverse(fullPath);
                } else {
                    results.push(fullPath);
                }
            }
        }

        await traverse(folder);
        return JSON.stringify(results);
    },
    {
        name: "listFiles",
        description:
            "List all the files and directories in the selected directory recursively",
        schema: z.object({
            folder: z
                .string()
                .describe("absolute path of the folder to list recursively"),
        }),
    },
);
