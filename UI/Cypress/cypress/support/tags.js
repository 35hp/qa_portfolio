/**
 * Builds @cypress/grep tags from the test case priority.
 * - @P0..@P3: priority from the test case workbook
 * - @regression: P0-Critical and P1-High (always run in the Regression Run)
 * - @smoke: case is referenced by the Smoke Test checklist
 */
export const tags = (priority, { smoke = false } = {}) => ({
  tags: [
    `@${priority}`,
    ...(['P0', 'P1'].includes(priority) ? ['@regression'] : []),
    ...(smoke ? ['@smoke'] : []),
  ],
})
