#!/usr/bin/env bash
# Scenario: init a minimal sandbox (modules: website) and verify a clean, buildable,
# servable consumer with the module whitelist respected.

scenario_init_minimal() {
  local dir="${SANDBOX_DIR}/min"

  cli init --source "$REPO_ROOT" -n min -m website -d "$SANDBOX_DIR" >/dev/null || fail "cli init failed"

  # Manifest present and valid (walleVersion: local + sourceRef), under .harness-walle/, alongside
  # config.yml, lock, and the wiki docs. No root .walle.config.json.
  assert_path_absent "$dir/.walle.config.json" || return 1
  assert_path_present "$dir/.harness-walle/manifest.json" || return 1
  assert_manifest_valid "$dir/.harness-walle/manifest.json" || return 1
  assert_file_contains "$dir/.harness-walle/manifest.json" '"walleVersion": "local"' || return 1
  assert_path_present "$dir/.harness-walle/config.yml" || return 1
  assert_path_present "$dir/.harness-walle/lock" || return 1
  assert_path_present "$dir/.harness-walle/docs/get-started/index.md" || return 1
  assert_path_present "$dir/.harness-walle/docs/develop/cli.md" || return 1

  # Whitelist: ci and ai paths must NOT exist.
  assert_path_absent "$dir/.github/workflows/actions/@walle" || return 1
  assert_path_absent "$dir/AGENTS.md" || return 1

  # Clean scaffold: no repo-internal files leaked, and no trace of the walle/ product root
  # itself: the consumer only ever gets the resolved MANAGED/SEED paths inside it.
  local leaked
  for leaked in tests openspec CHANGELOG.md VERSIONING.md template walle node_modules; do
    assert_path_absent "$dir/$leaked" || return 1
  done

  # Website module paths present.
  assert_path_present "$dir/src/@walle" || return 1
  assert_path_present "$dir/schemas" || return 1
  assert_path_present "$dir/scripts/@walle/cli.sh" || return 1

  # app.json is stripped of the demo's own commerce.mode and demo-product redirects on a
  # fresh init: a consumer starts with commerce off and no dangling redirect to demo content.
  node -e "
    const app = require('$dir/src/configs/app.json');
    process.exit(!('commerce' in app) && !(app.astro && 'redirects' in app.astro) ? 0 : 1);
  " || { fail "fresh init app.json must have neither commerce nor astro.redirects"; return 1; }

  # Build (exit 0, static dist) and serve the homepage.
  sandbox_install "$dir" || fail "yarn install failed" || return 1
  sandbox_build "$dir" || fail "just build did not exit 0" || return 1
  assert_path_present "$dir/dist/index.html" || return 1

  # Typecheck: the seeded tsconfig has no deprecated baseUrl and `astro check` passes.
  assert_file_not_contains "$dir/tsconfig.json" '"baseUrl"' || return 1
  ( cd "$dir" && yarn check ) >"${dir}/.e2e-check.log" 2>&1 \
    || { cat "${dir}/.e2e-check.log" >&2; fail "astro check failed on a fresh consumer"; return 1; }

  # No dead links to demo-only pages: /showcase is excluded from the seed and /products needs
  # commerce, so neither the seeded navbar, the built pages nor llms.txt may point at them.
  local dead
  dead="$(grep -rlE '/(showcase|products)' "$dir/src/configs/navbar.json" "$dir/dist/llms.txt" 2>/dev/null;
    grep -rlE 'href="[^"]*/(showcase|products)' "$dir/dist" --include='*.html' 2>/dev/null)"
  [ -z "$dead" ] || { fail "fresh init links a page it does not ship: ${dead}"; return 1; }

  # Component markup, not just a 200: the template page renders Navbar, and its config-driven
  # title/heading text: a broken component or config load would leave these absent even on
  # a 200 response.
  assert_file_contains "$dir/dist/index.html" 'data-component="Navbar"' || return 1
  assert_file_contains "$dir/dist/index.html" "Walle Design System" || return 1

  http_expect_200 "http://127.0.0.1:4501/" "$dir" "$(astro_bin "$dir")" preview --host 127.0.0.1 --port 4501 || return 1

  # A site without `posts`, `wiki` or `products` collections: walle's files still type-check.
  rm -rf "${dir:?}/src/pages/blog" "${dir:?}/src/pages/llms.txt.ts"
  printf 'export const collections = {};\n' >"$dir/src/content.config.ts"
  ( cd "$dir" && yarn check ) >"${dir}/.e2e-check.log" 2>&1 \
    || { cat "${dir}/.e2e-check.log" >&2; fail "astro check failed on a consumer without collections"; return 1; }
}
