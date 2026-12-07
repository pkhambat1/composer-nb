#!/bin/sh
# Builds the plugin's two packages, each named for its host and for the version in
# plugin/plugin.json, so a file says what it is and which release:
#   dist/composer-nb-chatgpt-<version>.zip   what the ChatGPT directory takes: plugin.json,
#       the skills, and mcp.json and the logo (assets/), which are kept in plugin-chatgpt/
#       because Claude's directory refuses them inside plugin/. The generated Claude files
#       are left out, since its validator does not read them
#   dist/composer-nb-claude-<version>.zip    the files Claude reads: .claude-plugin/,
#       .mcp.json and the skills. Claude's directory takes no upload (it reads plugin/
#       from GitHub), so this one is a copy to keep or hand on.
# Earlier builds are removed first, so dist never holds a stale package.
set -eu
cd "$(dirname "$0")/../plugin"
version=$(node -p 'JSON.parse(require("fs").readFileSync("plugin.json", "utf8")).version')
dist=../dist
mkdir -p "$dist"
rm -f "$dist"/composer-nb-plugin.zip "$dist"/composer-nb-chatgpt-*.zip "$dist"/composer-nb-claude-*.zip
zip -qr -X "$dist/composer-nb-chatgpt-$version.zip" plugin.json README.md skills -x '*.DS_Store'
(cd ../plugin-chatgpt && zip -qr -X "$dist/composer-nb-chatgpt-$version.zip" mcp.json assets -x '*.DS_Store')
zip -qr -X "$dist/composer-nb-claude-$version.zip" .claude-plugin .mcp.json README.md skills -x '*.DS_Store'
echo "$dist/composer-nb-chatgpt-$version.zip"
echo "$dist/composer-nb-claude-$version.zip"
