/**
 * How long a step waits for a page to load before it fails, for every user type.
 * Long enough that slow pages (performance_glitch_user) do not stop a test;
 * load speed itself is checked by the performance tests SD-USR-005 and SD-USR-006.
 */
export const PAGE_LOAD_TIMEOUT = 15000

/** Page loads slower than this fail SD-USR-006 (assumed threshold). */
export const PAGE_LOAD_BUDGET_MS = 4000
