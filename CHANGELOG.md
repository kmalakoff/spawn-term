# Changelog

All notable changes to spawn-term are documented here.

## [3.6.5] - 2026-12-29

### Fixed

- Importing the ES module build from node -e, node -p or a script piped to Node no longer resolves files and dependencies from the current directory (or crashes); it now behaves as it does from a script file.

## [3.6.2] - 2026-11-17

### Fixed

- On a terminal, a run with many steps no longer adds a `resize` listener to stdout for each component, which triggered Node's `MaxListenersExceededWarning`.
