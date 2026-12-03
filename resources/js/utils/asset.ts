/**
 * Returns the root-relative public asset path.
 */
export function asset(path: string): string {
    const clean = path.startsWith('/') ? path.slice(1) : path;
    return `/${clean}`;
}
