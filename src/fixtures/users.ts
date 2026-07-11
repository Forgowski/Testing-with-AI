/**
 * SauceDemo provides several predefined test accounts, each simulating a
 * different scenario - great material for edge case testing.
 * The password is the same for every account.
 */
export const PASSWORD = 'secret_sauce';

export const USERS = {
  standard: 'standard_user', // works correctly - happy path
  lockedOut: 'locked_out_user', // account locked - login error
  problem: 'problem_user', // intentional UI bugs (e.g. broken product images)
  performanceGlitch: 'performance_glitch_user', // slowed-down behavior
  error: 'error_user', // intentional checkout errors
  visual: 'visual_user', // intentional visual regressions
} as const;

export type UserKey = keyof typeof USERS;
