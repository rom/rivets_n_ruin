# Rivets 'n Ruin
#
# `make` with no target prints the list below.

BINARY      := rnr-server
BUILD_DIR   := build
# Where the server keeps things. Three roots rather than one file:
# the game's own tooling should model the arrangement the README
# recommends, not the deprecated one it warns about on every run.
STATE       ?= data/state
ACCOUNTS    ?= data/accounts
ADDR        ?= 127.0.0.1:8000
GOFILES     := $(shell find . -name '*.go' -not -path './$(BUILD_DIR)/*')
# The operator page is compiled into the binary with //go:embed, so
# editing it has to rebuild the binary. Without these the Go sources
# were the only prerequisite, make called the binary up to date, and a
# changed admin page did not reach the running server — which presents
# as an edit that silently does nothing.
EMBEDDED    := $(wildcard internal/adminui/page/*)
# The game's modules and the operator page's. The admin page is
# compiled into the binary, which checks that it EXISTS and nothing
# about whether it parses — so it has to be in here, or a syntax error
# in it ships and is found by whoever opens the tool.
JSFILES     := $(wildcard src/*.js) $(wildcard src/lang/*.js) $(wildcard internal/adminui/page/*.js)
GO          ?= go
NODE        ?= node

# The version, read out of the game's own config rather than written
# here. Two places claiming a version number is two places to forget;
# the server now reports one to the operator tool and to the client, and
# it has to be the version of the game it is serving.
VERSION     := $(shell sed -n "s/^export const VERSION = '\(.*\)';/\1/p" src/config.js)

# Strip debug info; this is a game server, not something anyone will dlv into.
LDFLAGS     := -s -w -X main.version=$(VERSION)

# No cgo in anything shipped. Two reasons, and the second is the one that
# bites: it makes the binary genuinely static, and
# syscall.AllThreadsSyscall — which internal/hardening needs, because
# no_new_privs and landlock are per-thread flags — is refused outright in
# any binary that links cgo. The default `go build` on Linux does link
# it, through net's resolver, so a plain build silently ships with the
# sandbox unavailable.
#
# Scoped to the build recipes rather than exported: `go test -race`
# *requires* cgo, and the hardening tests skip themselves under it.
NOCGO       := CGO_ENABLED=0

.DEFAULT_GOAL := help
.PHONY: help run build test test-race test-js coverage coverage-gate bench fmt vet check js-check smoke coop-smoke tidy clean dist icons gallery gallery-admin stats

help: ## Show this help
	@echo "Rivets 'n Ruin"
	@echo
	@grep -hE '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'
	@echo
	@echo "  ADDR=0.0.0.0:8000 make run    expose on your network"

run: ## Build and run the game + backend (ADDR to override the bind address)
	@$(GO) run ./cmd/server -addr $(ADDR) -state $(STATE) -accounts $(ACCOUNTS)

build: $(BUILD_DIR)/$(BINARY) ## Compile the server binary

$(BUILD_DIR)/$(BINARY): $(GOFILES) $(EMBEDDED)
	@mkdir -p $(BUILD_DIR)
	$(NOCGO) $(GO) build -ldflags '$(LDFLAGS)' -o $@ ./cmd/server
	@echo "built $@"

test: ## Run the Go tests
	$(GO) test ./...

test-race: ## Run the Go tests under the race detector
	$(GO) test -race -count=1 ./...

test-js: ## Run the client-side tests
	@$(NODE) --test test/*.test.mjs

coverage: ## Coverage for both sides; prints a combined summary
	@echo "— go —"
	@$(GO) test ./... -coverprofile=$(BUILD_DIR)/go.cover -covermode=atomic >/dev/null 2>&1 || true
	@mkdir -p $(BUILD_DIR)
	@$(GO) test ./... -coverprofile=$(BUILD_DIR)/go.cover -covermode=atomic 2>&1 | grep -E 'coverage:|no test files' || true
	@$(GO) tool cover -func=$(BUILD_DIR)/go.cover | tail -1
	@echo
	@echo "— javascript —"
	@$(NODE) --test --experimental-test-coverage test/*.test.mjs 2>&1 \
		| sed -n '/start of coverage report/,/end of coverage report/p' \
		| grep -E '^# (src/|all files)' || true
	@echo
	@echo "html go report: $(GO) tool cover -html=$(BUILD_DIR)/go.cover"

coverage-gate: ## Coverage for both sides, failing below the floor (GO_MIN / JS_MIN)
	@BUILD_DIR=$(BUILD_DIR) GO=$(GO) NODE=$(NODE) tools/coverage.sh

bench: ## Run benchmarks, if any
	$(GO) test -run '^$$' -bench . -benchmem ./...

fmt: ## Format Go sources in place
	@gofmt -w $(GOFILES)
	@echo "formatted $(words $(GOFILES)) file(s)"

vet: ## Run go vet
	$(GO) vet ./...

# `node --check foo.js` reports success on a .js file containing ES module
# syntax even when it is genuinely unparseable — it only diagnoses correctly
# when the extension is .mjs. Every client module here is ESM in a .js file,
# so checking them directly is a gate that cannot fail. Copy to .mjs first,
# and capture node's status directly rather than through a pipe, which would
# report sed's exit code instead.
js-check: ## Syntax-check every client module (ESM-aware)
	@tmp=$$(mktemp -d); status=0; \
	for f in $(JSFILES); do \
		m="$$tmp/$$(basename $$f .js).mjs"; \
		cp "$$f" "$$m"; \
		if ! out=$$($(NODE) --check "$$m" 2>&1); then \
			echo "$$out" | sed "s|$$m|$$f|"; \
			status=1; \
		fi; \
	done; \
	rm -rf "$$tmp"; \
	if [ $$status -ne 0 ]; then exit 1; fi; \
	echo "checked $(words $(JSFILES)) module(s)"

check: ## Everything CI would run: format check, vet, race tests, JS syntax
	@unformatted=$$(gofmt -l $(GOFILES)); \
	if [ -n "$$unformatted" ]; then \
		echo "not gofmt-clean:"; echo "$$unformatted"; exit 1; \
	fi
	@echo "gofmt    ok"
	@$(GO) vet ./... && echo "vet      ok"
	@$(GO) test -race -count=1 ./... >/dev/null && echo "go test  ok (race)"
	@$(MAKE) -s js-check
	@$(NODE) --test test/*.test.mjs >/dev/null && echo "js test  ok"
	@$(MAKE) -s smoke
	@echo "all checks passed"

SMOKE_PORT ?= 8399
GALLERY_ADMIN_UI_PORT ?= 8397
# Thrown away with the server that used it; never a real credential.
GALLERY_ADMIN_PW := gallery-only-$(shell date +%s)

# Wait until the server is actually listening, rather than assuming a fixed
# number of seconds is enough. It was not: under load the binary took longer
# than the 1.5s sleep to bind, the browser got a connection refused, and the
# smoke gate failed with one assertion of nine passing — which looks like a
# catastrophic rendering regression rather than a race.
define wait_for
	for i in $$(seq 1 100); do \
		curl -sf --max-time 1 http://127.0.0.1:$(1)/api/health >/dev/null 2>&1 && break; \
		sleep 0.2; \
	done
endef

smoke: build ## Launch the game and assert it actually renders and scrolls
	@./$(BUILD_DIR)/$(BINARY) -addr 127.0.0.1:$(SMOKE_PORT) \
	    -state $(BUILD_DIR)/smoke-state -accounts $(BUILD_DIR)/smoke-accounts & \
	pid=$$!; \
	trap "kill $$pid 2>/dev/null" EXIT; \
	$(call wait_for,$(SMOKE_PORT)); \
	$(NODE) tools/smoke.cjs http://127.0.0.1:$(SMOKE_PORT)/

# Two browsers, two sockets, one room. Deliberately NOT part of
# `check`: it needs two browser contexts and most of a minute, where
# the rest of that gate is seconds. Run it when co-op changes — it is
# the only thing here that can see a fault which needs both ends and a
# server to exist, and it was written because quitting a co-op run
# raced its own submission off the board with every unit test passing.
COOP_PORT ?= 8411
coop-smoke: build ## Drive co-op in two real browsers (quit, drop, resume, hull)
	@./$(BUILD_DIR)/$(BINARY) -addr 127.0.0.1:$(COOP_PORT) \
	    -state $(BUILD_DIR)/coop-state -accounts $(BUILD_DIR)/coop-accounts & \
	pid=$$!; \
	trap "kill $$pid 2>/dev/null" EXIT; \
	$(call wait_for,$(COOP_PORT)); \
	$(NODE) tools/twopilots.cjs http://127.0.0.1:$(COOP_PORT)/

tidy: ## Tidy go.mod
	$(GO) mod tidy

gallery: build gallery-admin ## Regenerate the README images from the live game
	@./$(BUILD_DIR)/$(BINARY) -addr 127.0.0.1:$(SMOKE_PORT) \
	    -state $(BUILD_DIR)/gallery-state -accounts $(BUILD_DIR)/gallery-accounts & \
	pid=$$!; \
	trap "kill $$pid 2>/dev/null" EXIT; \
	$(call wait_for,$(SMOKE_PORT)); \
	$(NODE) tools/make_gallery.cjs http://127.0.0.1:$(SMOKE_PORT)/
	@python3 tools/optimise_gallery.py

# The operator tool's pictures, which need a server that has an admin
# credential and a database with something in it. A throwaway password
# and a state directory under build/, which `make clean` takes: the
# alternative is asking whoever regenerates the README to have an admin
# server already running, which means the pictures stop being
# regenerated.
#
# The tool clears what it is about to create through the admin API
# rather than this recipe deleting a directory, so it can be run twice.
# The pilot and run cards still differ byte-for-byte between runs —
# they show a generated run id and a timestamp — so `make gallery`
# leaves those two in the diff and that is expected.
GALLERY_ADMIN_PORT ?= 8398
gallery-admin: build ## Regenerate the operator tool's README images
	@RNR_ADMIN_PASSWORD=$(GALLERY_ADMIN_PW) ./$(BUILD_DIR)/$(BINARY) \
	    -addr 127.0.0.1:$(GALLERY_ADMIN_PORT) \
	    -admin-addr 127.0.0.1:$(GALLERY_ADMIN_UI_PORT) \
	    -state $(BUILD_DIR)/gallery-admin-state \
	    -accounts $(BUILD_DIR)/gallery-admin-state & \
	pid=$$!; \
	trap "kill $$pid 2>/dev/null" EXIT; \
	$(call wait_for,$(GALLERY_ADMIN_PORT)); \
	$(NODE) tools/make_admin_shot.cjs \
	    http://127.0.0.1:$(GALLERY_ADMIN_UI_PORT) \
	    http://127.0.0.1:$(GALLERY_ADMIN_PORT) $(GALLERY_ADMIN_PW)

icons: ## Regenerate favicon.ico and apple-touch-icon.png
	python3 tools/make_icons.py

dist: clean build ## Build a self-contained release tree in build/dist
	@mkdir -p $(BUILD_DIR)/dist
	@cp -r index.html src favicon.ico apple-touch-icon.png README.md CHANGELOG.md LICENSE $(BUILD_DIR)/dist/
	@# docs/ and deploy/ are not optional extras. The README has 63 images
	@# in it, every one under docs/, and it points systemd users at the
	@# unit file; without these the "self-contained" tree ships a README
	@# of broken images and a dangling reference. Found while packaging
	@# the 1.0.0 release, by looking at what was actually in the archive.
	@cp -r docs deploy $(BUILD_DIR)/dist/
	@cp $(BUILD_DIR)/$(BINARY) $(BUILD_DIR)/dist/
	@echo "dist tree in $(BUILD_DIR)/dist — run ./$(BINARY) from inside it"

stats: ## Line counts, because it is nice to know
	@printf "  client js  %6s lines\n" "$$(cat $(JSFILES) | wc -l)"
	@printf "  server go  %6s lines\n" "$$(cat $(GOFILES) | wc -l)"
	@printf "  go tests   %6s lines\n" "$$(cat $$(find . -name '*_test.go') | wc -l)"

clean: ## Remove build output (leaves the data snapshot alone)
	@rm -rf $(BUILD_DIR)
	@echo "cleaned"
