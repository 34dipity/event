campaign_inputs := "packages/domain test/gates/mutation-report.ts stryker.config.json justfile mise.toml mise.lock pnpm-lock.yaml"

default:
    @just --list

# Run every fast gate.
check: toml-format typos typecheck lint architecture unused test audit secrets workflows

# Build the Worker, then test the built page and its transfer budget.
check-build:
    node --test --test-timeout=120000 "apps/*/test/build/*.test.ts"

# Visit every value of an input space that is too large for the fast tests.
check-sweeps:
    node test/gates/deadline.ts 300 node --test "packages/*/test/**/*.sweep.ts"

# Require the tests to kill every mutant of the domain, or of the named files.
mutation *files:
    stryker run {{ if files == "" { "" } else { "--mutate " + replace(files, " ", ",") } }}
    node test/gates/mutation-report.ts reports/mutation/mutation.json {{ files }}

# Run the mutation campaign unless the base revision holds the same inputs.
check-mutation base:
    git diff --quiet {{ quote(base + "...") }} -- {{ campaign_inputs }} || just mutation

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
