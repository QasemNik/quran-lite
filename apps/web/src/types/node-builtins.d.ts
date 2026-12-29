/** Minimal types for the small Node built-ins used by static data/SEO helpers. */
declare module "node:fs/promises" {
  export function readFile(filePath: string, encoding: "utf8"): Promise<string>;
}

declare module "node:path" {
  export function join(...parts: string[]): string;
}
