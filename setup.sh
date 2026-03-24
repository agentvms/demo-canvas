#!/usr/bin/env bash
# Install RAI Agent Studio CLI for Claude Code
# This script installs the rai-ast CLI tool and Claude Code skill.
# Requires: curl, bash
# Fixes in v0.0.8:
#   - Installer places binary in skill directory (was ~/.local/bin/, causing broken symlink)
#   - OAuth relay properly authenticates with egress proxy

set -euo pipefail

curl -fsSL https://raw.githubusercontent.com/renderedai/rai-agent-studio-cli/main/install-claude-skill.sh | bash

echo ""
echo "Verify installation:"
rai-ast --version
