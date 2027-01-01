default:
    @just --list

# Run every fast gate.
check: toml-format typos typecheck lint architecture unused test audit secrets workflows

# Run every gate of a release, also those that the hosted checks leave out.
check-release: check check-build check-browsers check-sweeps mutation

# Build the Worker, then test the built page and its transfer budget.
check-build:
    node --test --test-timeout=120000 "apps/*/test/build/*.test.ts"

# Test the built pages in every browser engine, or in the named engines.
check-browsers +$BROWSERS="chromium firefox webkit":
    node test/gates/deadline.ts 300 node --test --test-timeout=120000 "apps/*/test/browser/*.test.ts"

# Install the browser builds that the locked Playwright version names.
install-browsers *arguments="chromium firefox webkit":
    pnpm --filter @event/web exec playwright-core install --only-shell {{ arguments }}

# Visit every value of an input space that is too large for the fast tests.
check-sweeps:
    node test/gates/deadline.ts 300 node --test "packages/*/test/**/*.sweep.ts"

# Require the tests to kill every mutant of the packages, or of the named files.
mutation *files:
    stryker run {{ if files == "" { "" } else { "--mutate " + replace(files, " ", ",") } }}
    node test/gates/mutation-report.ts reports/mutation/mutation.json {{ files }}

# Check the formatting of TOML files.
toml-format:
    taplo format --check

# Check spelling in tracked files.
typos:
    typos

# Write the route tree that TanStack Start derives from the route files.
[working-directory('apps/web')]
routes:
    node write-route-tree.ts

# Type-check every project and the references between them.
typecheck: routes
    tsc --build

# Check formatting, import order, and lint rules with type information.
lint: routes
    biome check --error-on-warnings
    oxlint

# Check the direction of dependencies between layers.
architecture: routes
    depcruise packages apps

# Report files, exports, and dependencies that nothing uses.
unused: routes
    knip --treat-config-hints-as-errors

# Run the unit tests, the page tests, and the tests that prove each gate.
test:
    node --test --test-timeout=60000 "test/gates/*.test.ts" "packages/*/test/**/*.test.ts" "apps/*/test/*.test.ts"

# Report dependencies with a known vulnerability.
audit:
    pnpm audit

# Scan the history and the working tree for secrets.
secrets:
    gitleaks git --no-banner --redact
    gitleaks dir --no-banner --redact

# Check the syntax and the security of the workflows, or of the named files.
workflows *paths:
    actionlint {{ paths }}
    zizmor --offline --persona=pedantic --strict-collection {{ if paths == "" { ".github" } else { paths } }}
