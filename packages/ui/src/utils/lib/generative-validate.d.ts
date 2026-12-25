export function validateGenerativeValue(value: unknown, schema: Record<string, unknown>, options?: GenerativeValidateOptions & {
    path?: string;
}): GenerativeIssue[];
export function validateGenerativeTree(tree: unknown, catalog: GenerativeCatalog, options?: GenerativeValidateOptions): GenerativeIssue[];
export function generativeNodeState(node: unknown, catalog: GenerativeCatalog, partial?: boolean): GenerativeNodeState;
export const GENERATIVE_LIMITS: Readonly<{
    depth: 8;
    nodes: 400;
    keyLength: 100;
    actionNameLength: 100;
    actionArgsLength: 4000;
    textLength: 2000;
}>;
export const GENERATIVE_TEXT: "text";
export type GenerativeCatalog = import("./generative-types").GenerativeCatalog;
export type GenerativeCatalogEntry = import("./generative-types").GenerativeCatalogEntry;
export type GenerativeIssue = import("./generative-types").GenerativeIssue;
export type GenerativeNode = import("./generative-types").GenerativeNode;
export type GenerativeNodeStateName = "valid" | "pending" | "invalid";
export type GenerativeNodeState = {
    state: GenerativeNodeStateName;
    issues: GenerativeIssue[];
};
export type GenerativeValidateOptions = {
    partial?: boolean;
};
