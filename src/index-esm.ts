export { default as figures } from './lib/figures.ts';
export { default as formatArguments } from './lib/format-arguments.ts';
export type { TerminalBuffer } from './lib/terminal-buffer.ts';
export type { Navigator } from './state/navigator.ts';
export * from './types.ts';

import type { createSession as createSessionType, Session } from './create-session-wrapper.ts';

export type { Session };

const major = +process.versions.node.split('.')[0];

import { createSession as createSessionImpl } from './create-session-wrapper.ts';
export const createSession = major > 18 ? createSessionImpl : (undefined as unknown as typeof createSessionType);
