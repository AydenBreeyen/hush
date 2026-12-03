# hush

Run shell commands and stream their output without common filler words ("de", "het", "een", "the", "a", ...).

## Install

```sh
git clone https://github.com/AydenBreeyen/hush.git
cd hush
npm link
```

This installs the `hsh` command. Requires Node.js 18+ and Git.

## Usage

```sh
hsh run <command>
hsh help
hsh update
hsh words add <word>
hsh words remove <word>
hsh words default
```

Your word list is stored in `~/.hush/words.json`.

> **Warning:** `hsh update` pulls the latest version from GitHub and then **shuts down your computer after 5 seconds**.
