/** Pattern for `ilike` that finds the text anywhere and takes its wildcards literally */
export const toContainsPattern = (text: string) => `%${text.replace(/[\\%_]/g, '\\$&')}%`;
