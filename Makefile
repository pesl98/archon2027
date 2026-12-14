ZIG ?= zig
SRC = engine/board.c engine/arena.c
all: web/core.js
web/core.wasm: $(SRC) engine/game.h
	$(ZIG) cc -target wasm32-freestanding -O3 -Wl,--strip-all -nostdlib -fno-builtin -Wl,--no-entry -fvisibility=default -Wl,--export-dynamic $(SRC) -o $@
web/core.js: web/core.wasm
	python3 -c "import base64,pathlib;print('const binary='+repr(base64.b64encode(pathlib.Path('$<').read_bytes()).decode())+';')" > $@
test: all
	node test.cjs
.PHONY: all test
