default:
    @just --list

# Run every fast gate.
check: toml-format typos

# Check the formatting of TOML files.
toml-format:
    taplo format --check

# Check spelling in tracked files.
typos:
    typos
