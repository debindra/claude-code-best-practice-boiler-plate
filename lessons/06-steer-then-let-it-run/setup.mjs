// Adds a small logger and a list of three files, ready for the unattended migration.
export default function setup(h) {
  h.write(
    'src/lib/logger.ts',
    `/** The one place the app writes log lines. Use this instead of console.log and console.error. */
export const log = {
  info: (message: string) => console.log(message),
  error: (message: string, err?: unknown) => console.error(message, err ?? ''),
};
`,
  );
  h.write(
    'files.txt',
    'src/index.ts\nsrc/middleware/requestLogger.ts\nsrc/middleware/errorHandler.ts\n',
  );
}
