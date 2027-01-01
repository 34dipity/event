default:
    @just --list

# Run every fast gate.
check: toml-format typos typecheck

# Check the formatting of TOML files.
toml-format:
    taplo format --check

# Check spelling in tracked files.
typos:
    typos

# Type-check every project and the references between them.
typecheck:
    tsc --build
