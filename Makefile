# Wraps the npm scripts; `make help` lists the targets. Every target runs
# from a clean checkout: the first one installs the dependencies if needed.

.DEFAULT_GOAL := help
.PHONY: help install dev build preview check format clean

NPM := npm

node_modules: package.json package-lock.json
	$(NPM) ci
	@touch node_modules

help: ## list the targets
	@awk 'BEGIN {FS = ":.*## "} /^[a-z-]+:.*## / {printf "  \033[1m%-9s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: node_modules ## install the dependencies from package-lock.json

dev: node_modules ## serve with live reload at http://localhost:4321/mri/
	$(NPM) run dev

build: node_modules ## build the static site into dist/
	$(NPM) run build

preview: build ## serve the built site, as GitHub Pages will
	$(NPM) run preview

check: node_modules ## type-check the project and check formatting (what CI runs)
	$(NPM) run check

format: node_modules ## format every file with Prettier
	$(NPM) run format

clean: ## remove the build output and caches
	rm -rf dist .astro node_modules/.astro
