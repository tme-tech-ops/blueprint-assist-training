# Section 025: Running dap-bpa in a Container

> **Audience: DevOps engineers, CI/CD pipeline maintainers, and development
> teams.** This section covers running `dap-bpa` inside a Docker container, either
> the prebuilt CLI image shipped with the release (v0.35.0+) or one you build
> yourself from the Linux distribution package, for isolated testing and CI/CD,
> without touching your host installation.

---

## Overview

`dap-bpa` is distributed through Dell Automation Studio as a platform zip with an
installer. There are two ways to get it into a container:

- **Prebuilt CLI image (v0.35.0+)**: the release ships the CLI image as
  `dap-bpa-docker-linux-amd64-v<version>.tar.gz` (linux/amd64) next to the platform
  packages. Load it with `docker load -i` (see
  [Load the Prebuilt Image](#load-the-prebuilt-image-v0350)); no registry login is
  needed.
- **Build your own** from the Linux package (`bpa-linux-x64-<version>.zip`) and tag
  it with the version it contains (see [Build the Image](#build-the-image)). Use
  this when you need a different base image or architecture.

Inside the container, `dap-bpa` works as on any Linux host:

- Its home is `/root/.blueprint-assist` (the container runs as root), so the host
  config mounts there: `-v ~/.blueprint-assist:/root/.blueprint-assist`.
- Credentials can come from `DAP_*` environment variables instead of a config file.
- The ISG Boot Terms must be accepted before most commands run. Without a
  terminal, `dap-bpa` cannot prompt, so you set `TERMS_VERSION_ACCEPT` (accepts for
  that run and writes nothing) or run `dap-bpa legal --accept` once. Accepting is
  your decision: read the terms first with `dap-bpa legal`.

### What a Container Gives You

- **Versioned images** - one image per package version (for example
  `dap-bpa:0.35.0`), so a pipeline pins the exact CLI it tests with
- **Host isolation** - no change to your host `~/.blueprint-assist` or installed
  binary unless you mount it
- **CI/CD ready** - the same image runs lint and validation in any pipeline that
  can run containers

---

## Quick Start: Load or Build, Then Run

### Load the Prebuilt Image (v0.35.0+)

```bash
docker load -i dap-bpa-docker-linux-amd64-v0.35.0.tar.gz   # loads dap-bpa:0.35.0
docker run --rm dap-bpa:0.35.0 version
```

The v0.35.0 release notes add a SHA-256 line for each image tarball to the
release `checksums.txt`, plus a GitHub artifact attestation; if your download
includes `checksums.txt`, check the tarball with
`sha256sum -c --ignore-missing checksums.txt` before loading it.

The prebuilt image differs from the one built in the next step, so adjust the
commands in this section when you use it:

| | Prebuilt `dap-bpa:0.35.0` | Image built below |
| - | ------------------------- | ----------------- |
| Base | Node.js 22 image, CLI run by Node (`dap-bpa` is on `PATH`) | Ubuntu 24.04 with the packaged binary |
| User | `bpa` (uid 1001), home `/home/bpa` | `root`, home `/root` |
| Config mount | `-v ~/.blueprint-assist:/home/bpa/.blueprint-assist` | `-v ~/.blueprint-assist:/root/.blueprint-assist` |
| Working directory | `/app`, so add `-w /workspace` next to `-v "$(pwd)":/workspace` | `/workspace` |
| `jq` | Not installed: run `jq` on the host, or gate on lint's exit code (v0.35.0+) | Installed |

Because the container runs as uid 1001, commands that write files
(`blueprint lint --autofix`, `blueprint visualize`) need a workspace that uid can
write to, or add `--user "$(id -u):$(id -g)"`.

```bash
# Lint with the prebuilt image (lint exits 1 on errors)
docker run --rm \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace -w /workspace \
  dap-bpa:0.35.0 \
  blueprint lint --file my-blueprint/blueprint.yaml
```

The examples in the rest of this section use the image built below (root,
`/workspace`, `jq` installed).

### Build the Image

Put the Linux package next to this `Dockerfile`:

```dockerfile
FROM ubuntu:24.04

RUN apt-get update \
 && apt-get install -y --no-install-recommends unzip ca-certificates jq \
 && rm -rf /var/lib/apt/lists/*

ARG BPA_ZIP=bpa-linux-x64-<version>.zip
COPY ${BPA_ZIP} /tmp/bpa.zip

# Run the package's own installer, as on any Linux host. It installs the binary
# to /usr/local/bin (or ~/.local/bin) and stages ~/.blueprint-assist, which for
# root is /root/.blueprint-assist.
RUN unzip -q /tmp/bpa.zip -d /tmp/bpa \
 && cd /tmp/bpa/<bpa-linux-package> && ./install.sh \
 && rm -rf /tmp/bpa /tmp/bpa.zip
ENV PATH="/root/.local/bin:${PATH}"

WORKDIR /workspace
ENTRYPOINT ["dap-bpa"]
```

```bash
docker build -t dap-bpa:0.35.0 --build-arg BPA_ZIP=bpa-linux-x64-<version>.zip .
docker run --rm dap-bpa:0.35.0 version
```

Replace `<version>` and `<bpa-linux-package>` with the names in the zip you
downloaded (see Section 002 for what `install.sh` installs). Keep the image in your own registry if your pipelines need it.

### Run a Command

```bash
# Lint a blueprint in the current directory
docker run --rm \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace \
  dap-bpa:0.35.0 \
  blueprint lint --file my-blueprint/blueprint.yaml

# Validate every node template
docker run --rm \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace \
  dap-bpa:0.35.0 \
  blueprint validate-all --file my-blueprint/blueprint.yaml
```

`TERMS_VERSION_ACCEPT=revision-18-March-2025` records your acceptance of the ISG
Boot Terms for that one run. Without it (and without `dap-bpa legal --accept`),
the command fails with exit `1`:

```json
{
  "error": "The ISG Boot Terms (version revision-18-March-2025) are not accepted. Run `dap-bpa legal` to read the terms, then accept them with `dap-bpa legal --accept` or, for one run, by setting TERMS_VERSION_ACCEPT=revision-18-March-2025. AI agents: do not accept unless the user has told you to; otherwise ask the user to read the terms and accept."
}
```

---

## Workflow: Testing Blueprints in Containers

### Single-Command Validation

Lint and validate a blueprint with a pinned CLI version. From v0.35.0
`blueprint lint` exits `1` when it reports errors; 0.34.0 and earlier exited `0`,
so the script checks `errorsFound` in the `--json` output, which works on every
version. `validate-all` exits `0` when nodes are invalid, so the script checks its
`Summary:` line:

```bash
#!/bin/bash
set -o pipefail
BLUEPRINT="my-blueprint/blueprint.yaml"
IMAGE="dap-bpa:0.35.0"

docker run --rm \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace \
  --entrypoint bash \
  "$IMAGE" -c "
    dap-bpa blueprint lint --file $BLUEPRINT --json > /tmp/lint.json
    jq -e '.errorsFound | not' /tmp/lint.json > /dev/null \
      || { jq -r '.diagnostics[] | \"\(.code): \(.message)\"' /tmp/lint.json; echo 'Lint errors found'; exit 1; }
    dap-bpa blueprint validate-all --file $BLUEPRINT 2>&1 | tee /tmp/validate.txt
    grep -q 'Summary: .*, 0 invalid' /tmp/validate.txt || { echo 'Invalid node templates'; exit 1; }
    echo 'Blueprint valid'
  "
```

### Multi-Version Regression Testing

Build one image per package version you want to compare, then run the same check
with each:

```bash
#!/bin/bash
VERSIONS=("0.34.0" "0.35.0")   # images you loaded or built: dap-bpa:<version>

for VERSION in "${VERSIONS[@]}"; do
  echo "=== dap-bpa ${VERSION} ==="
  docker run --rm \
    -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
    -v "$(pwd)":/workspace \
    "dap-bpa:${VERSION}" \
    blueprint lint --file my-blueprint/blueprint.yaml --json > "lint-${VERSION}.json"

  if jq -e '.errorsFound | not' "lint-${VERSION}.json" > /dev/null; then
    echo "✓ ${VERSION}: no lint errors"
  else
    echo "✗ ${VERSION}: lint errors"
    exit 1
  fi
done
```

Older packages may ship a different terms version (or none); set
`TERMS_VERSION_ACCEPT` to the version that package's `dap-bpa legal` prints.

### Interactive Shell in Container

For debugging or exploration:

```bash
docker run --rm -it \
  -v ~/.blueprint-assist:/root/.blueprint-assist \
  -v "$(pwd)":/workspace \
  --entrypoint bash \
  dap-bpa:0.35.0

# Inside container:
dap-bpa version
dap-bpa blueprint lint --file my-blueprint/blueprint.yaml
```

With a terminal (`-it`) and the host config mounted, `dap-bpa` uses the acceptance
already recorded in your host `config.json`, or asks you on first use.

---

## CI/CD Integration Examples

All three examples assume you have pushed the image you built to a registry the
runner can pull from (shown as `<your-registry>/dap-bpa:0.35.0`), and they gate on
lint's `errorsFound`, which also works with images older than v0.35.0 (whose lint
exited `0` on errors).

### GitHub Actions

```yaml
name: Blueprint Lint

on: [push, pull_request]

jobs:
  lint-blueprint:
    runs-on: ubuntu-latest
    container:
      image: <your-registry>/dap-bpa:0.35.0
    env:
      TERMS_VERSION_ACCEPT: revision-18-March-2025   # your acceptance of the ISG Boot Terms

    steps:
      - uses: actions/checkout@v4

      - name: Lint blueprint
        run: |
          # lint exits 1 on errors (v0.35.0+); '|| true' lets the next line print them
          dap-bpa blueprint lint --file my-blueprint/blueprint.yaml --json > lint.json || true
          jq -e '.errorsFound | not' lint.json > /dev/null || { jq '.diagnostics' lint.json; exit 1; }

      - name: Validate nodes
        run: |
          dap-bpa blueprint validate-all --file my-blueprint/blueprint.yaml 2>&1 | tee validate.txt
          grep -q 'Summary: .*, 0 invalid' validate.txt
```

### GitLab CI: Pre-Deployment Validation

```yaml
stages:
  - validate

validate-blueprint:
  stage: validate
  image:
    name: <your-registry>/dap-bpa:0.35.0
    entrypoint: [""]
  variables:
    TERMS_VERSION_ACCEPT: revision-18-March-2025   # your acceptance of the ISG Boot Terms
  script:
    - dap-bpa blueprint lint --file my-blueprint/blueprint.yaml --json > lint.json || true   # exits 1 on errors (v0.35.0+); the next line reports them
    - jq -e '.errorsFound | not' lint.json > /dev/null || { jq '.diagnostics' lint.json; exit 1; }
    - dap-bpa blueprint validate-all --file my-blueprint/blueprint.yaml 2>&1 | tee validate.txt
    - grep -q 'Summary: .*, 0 invalid' validate.txt
```

### Jenkins: Declarative Pipeline

```groovy
pipeline {
  agent any

  environment {
    TERMS_VERSION_ACCEPT = 'revision-18-March-2025'   // your acceptance of the ISG Boot Terms
  }

  stages {
    stage('Lint Blueprint') {
      steps {
        sh '''
          docker run --rm \
            -e TERMS_VERSION_ACCEPT \
            -v "$PWD":/workspace \
            <your-registry>/dap-bpa:0.35.0 \
            blueprint lint --file my-blueprint/blueprint.yaml --json > lint.json
          jq -e '.errorsFound | not' lint.json > /dev/null
        '''
      }
    }

    stage('Deploy') {
      when {
        branch 'main'
      }
      steps {
        echo 'Blueprint validated. Ready for deployment.'
      }
    }
  }
}
```

---

## Advanced Usage

### Mount the Host Configuration

Reuse the profiles, knowledge base, and pattern sets from your host:

```bash
docker run --rm -it \
  -v ~/.blueprint-assist:/root/.blueprint-assist \
  -v "$(pwd)":/workspace \
  dap-bpa:0.35.0 \
  orchestrator blueprints list
```

The mount replaces the image's own `/root/.blueprint-assist`, so the container then
uses your host's config, knowledge base, and terms acceptance. This allows:

- Reusing orchestrator profiles across runs
- Persisting downloaded plugin documentation
- Maintaining pattern learning sets

Create the host config first with `dap-bpa setup` on the host. Never paste a client
secret into an agent chat to configure a container; mount the config or use the
environment variables below.

### Credentials from Environment Variables

Pass the complete `DAP_*` set at container creation. The variables take precedence
over `config.json`:

```bash
docker run --rm \
  -e DAP_ORCHESTRATOR_DOMAIN \
  -e DAP_PORTAL_DOMAIN \
  -e DAP_ORG_ID \
  -e DAP_CLIENT_ID \
  -e DAP_CLIENT_SECRET \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace \
  dap-bpa:0.35.0 \
  orchestrator blueprints list
```

`-e NAME` without a value passes the variable from your shell (or CI secret store),
so the secret never appears on the command line. `DAP_TOKEN` can replace
`DAP_CLIENT_SECRET`.

### Serve the Visualizer from a Container

`blueprint visualize --serve` binds to `127.0.0.1` by default, which is not
reachable from outside the container. Bind to all interfaces and publish the port:

```bash
docker run --rm -it -p 7788:7788 \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace \
  dap-bpa:0.35.0 \
  blueprint visualize --file my-blueprint/blueprint.yaml --serve --port 7788 --host 0.0.0.0
```

Then open `http://localhost:7788` on the host. `--host 0.0.0.0` serves the file to
anything that can reach the port.

---

## Troubleshooting

### "The ISG Boot Terms ... are not accepted"

**Cause**: the container has no terminal to prompt on, and no acceptance is
recorded.

**Solution**: read the terms (`docker run --rm dap-bpa:0.35.0 legal`), then set
`TERMS_VERSION_ACCEPT=revision-18-March-2025`, or mount a host config in which you
ran `dap-bpa legal --accept`.

### Permission Denied in Container

**Symptom**: `permission denied` when Docker tries to access the socket or volumes

**Solution**:

```bash
# Add user to docker group (Linux)
sudo usermod -aG docker $USER
newgrp docker

# Restart Docker service if needed
sudo systemctl restart docker
```

### Knowledge Base or Config Not Persisted

**Symptom**: plugin docs, pattern sets, or profiles disappear between runs

**Cause**: each `docker run --rm` starts from the image's own
`/root/.blueprint-assist`

**Solution**: mount a host directory at `/root/.blueprint-assist`
(`-v ~/.blueprint-assist:/root/.blueprint-assist`), or a named volume.

### "Blueprint path must be within the current working directory"

**Cause**: `blueprint visualize` only reads files under its working directory, and
the image's working directory is `/workspace`

**Solution**: mount the project at `/workspace` and pass paths relative to it.

---

## Best Practices

### 1. Pin Versions in CI/CD

```bash
# ✗ WRONG - unpredictable
<your-registry>/dap-bpa:latest

# ✓ CORRECT - reproducible
<your-registry>/dap-bpa:0.35.0
```

### 2. Use Read-Only Volumes

Mount blueprints read-only when the container only checks them:

```bash
docker run --rm \
  -e TERMS_VERSION_ACCEPT=revision-18-March-2025 \
  -v "$(pwd)":/workspace:ro \
  dap-bpa:0.35.0 \
  blueprint validate-all --file my-blueprint/blueprint.yaml
```

Do not use `:ro` with `blueprint lint --autofix` or `blueprint visualize`, which
write files.

### 3. Gate on Lint Findings

From v0.35.0, `blueprint lint` exits `1` on errors (warnings alone exit `0`), so
`dap-bpa blueprint lint ... || exit 1` works. If a pipeline also runs older images,
whose lint exited `0` on errors, check `errorsFound` instead:

```bash
dap-bpa blueprint lint --file my-blueprint/blueprint.yaml --json > lint.json
jq -e '.errorsFound | not' lint.json > /dev/null || exit 1
```

### 4. Clean Up After Testing

```bash
# Remove dangling images
docker image prune -f

# Remove stopped containers
docker container prune -f
```

---

## Next Steps

1. **Build your image** from the Linux package (see [Build the Image](#build-the-image))
2. **Add a lint gate** to your pipeline with one of the CI examples
3. **Read the terms** with `dap-bpa legal` and decide how your pipeline records
   acceptance
4. **See Section 026** for minting MCP gateway tokens in automation
