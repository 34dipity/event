default:
    @just --list

# Run every fast gate.
check: toml-format typos typecheck lint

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
