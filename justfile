default:
    @just --list

# Run every fast gate.
check: toml-format typos typecheck lint architecture unused test audit secrets

# Check the formatting of TOML files.
toml-format:
    taplo format --check

# Check spelling in tracked files.
typos:
    typos

# Type-check every project and the references between them.
typecheck:
    tsc --build

# Check formatting, import order, and lint rules with type information.
lint:
    biome check --error-on-warnings
    oxlint

# Check the direction of dependencies between layers.
architecture:
    depcruise packages

# Report files, exports, and dependencies that nothing uses.
unused:
    knip --treat-config-hints-as-errors

# Run the unit tests and the tests that prove each gate.
test:
    node --test "test/gates/*.test.ts" "packages/*/test/**/*.test.ts"

# Report dependencies with a known vulnerability.
audit:
    pnpm audit

# Scan the history and the working tree for secrets.
secrets:
    gitleaks git --no-banner --redact
    gitleaks dir --no-banner --redact
