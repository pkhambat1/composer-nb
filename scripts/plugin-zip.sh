#!/bin/sh
# Builds the plugin's two packages, each named for its host and for the version in
# plugin/plugin.json, so a file says what it is and which release:
#   dist/composer-nb-chatgpt-<version>.zip   what the ChatGPT directory takes: plugin.json,
#       mcp.json (kept in plugin-chatgpt/, since Claude's directory refuses it inside
#       plugin/), skills and assets, without the generated Claude files, which its
#       validator does not read
#   dist/composer-nb-claude-<version>.zip    the files Claude reads: .claude-plugin/,
#       .mcp.json, skills and assets. Claude's directory takes no upload (it reads plugin/
#       from GitHub), so this one is a copy to keep or hand on.
# Earlier builds are removed first, so dist never holds a stale package.
set -eu
cd "$(dirname "$0")/../plugin"
version=$(node -p 'JSON.parse(require("fs").readFileSync("plugin.json", "utf8")).version')
dist=../dist
mkdir -p "$dist"
rm -f "$dist"/composer-nb-plugin.zip "$dist"/composer-nb-chatgpt-*.zip "$dist"/composer-nb-claude-*.zip
zip -qr -X "$dist/composer-nb-chatgpt-$version.zip" plugin.json README.md skills assets -x '*.DS_Store'
(cd ../plugin-chatgpt && zip -q -X "$dist/composer-nb-chatgpt-$version.zip" mcp.json)
zip -qr -X "$dist/composer-nb-claude-$version.zip" .claude-plugin .mcp.json README.md skills assets -x '*.DS_Store'
echo "$dist/composer-nb-chatgpt-$version.zip"
echo "$dist/composer-nb-claude-$version.zip"
