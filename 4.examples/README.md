# Examples

This directory collects Blueprint Assist examples in several forms.

- **`capability-examples/`** - Focused examples organized by Blueprint Assist
  capability area (authoring, review, deployment, maintenance).
- **`sample-specs/`** - Worked specifications a blueprint can be generated from,
  such as a Windows Server VM on vSphere, and a plain-English spec for an Nginx
  VM on a DDPC endpoint that an agent builds, deploys and verifies
  (`003-ddpc-nginx-demo-spec/`).
- **`sample-prompt-specs/`** - Example prompts for getting started and for
  walking through a blueprint design.
- **`tunnel-portal-proxy/`** - A small local proxy that lets dap-bpa sign in to
  a portal reachable only through a jump host, without editing the hosts file
  (see Section 016).

## Building a blueprint from a spec

The `sample-specs/` directory shows the spec-first workflow: start from a written
specification (for example `sample-specs/002-spec-plan-blueprint/spec.md`) and ask
Blueprint Assist to generate the blueprint into the location the spec describes,
then lint, validate, and upload it.

## From a plain-English spec to a running service

`sample-specs/003-ddpc-nginx-demo-spec/` goes one step further than the spec-first
workflow above. The spec is written in plain English, the platform team's notes
sit in a separate file that grows with every run, and a fresh agent builds the
blueprint, deploys it to a DDPC endpoint, and shows that Nginx answers. The demo
script `sample-demo-scripts/011.sample-demo.md` walks through it, including the
live uninstall.
