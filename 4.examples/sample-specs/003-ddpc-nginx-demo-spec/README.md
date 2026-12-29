# 003: DDPC Nginx demo spec

A worked example of the spec-first workflow, from a plain-English
specification to a running, verified service. A fresh AI agent reads the files
in this folder, builds a blueprint with `dap-bpa`, deploys it to a DDPC
endpoint, and shows that Nginx answers. The presenter then removes it with the
`uninstall` workflow.

Use it with the demo script
[011.sample-demo.md](../../sample-demo-scripts/011.sample-demo.md).

## What is in this folder

| File | What it is |
|---|---|
| `spec.md` | The specification, in plain English: what we want, where it runs, what we can choose, what it must do, how we will know it works, and what is not included. The engineering names for each part (goal, inputs, functional requirements, acceptance criteria) sit next to each heading as comments. |
| `prompt.md` | A short task for the agent: six steps. |
| `platform-notes.md` | What the platform team has learned about this platform, written once so that every blueprint and target can use it, also in plain English. The agent reads it together with the spec. It grows every time a run teaches something new. |
| `working-rules.md` | How the agent should behave and report: work only in its folder, do not guess, show evidence before claiming success, and do not uninstall anything. |

The specification is what a customer writes. The platform notes and the working
rules are what the team keeps. The agent needs all four files: in our trials an
agent given only the intent of the task, and no platform notes, did not get a
reachable VM.

## How to use it

1. Copy this folder to an **empty working folder outside this repository**.
   A fresh agent started inside the repository can read the other samples and
   the training sections, which spoils the exercise.
2. In `spec.md`, replace the placeholders in the "Where it runs" table with
   your own values: the orchestrator, the endpoint service tag, the datastore
   path, the network segment, and the names of the two stored secrets.
3. Check the prerequisites below.
4. Start a fresh agent session in the working folder, with bypass mode
   enabled, and tell it:

   ```text
   Read prompt.md in this folder and follow it.
   ```

5. Watch the agent build, lint, upload and deploy. It stops after writing a
   short summary in `results/SUMMARY.md`.
6. Check the result yourself: the capabilities, the page in a browser, and the
   blueprint state on the orchestrator.
7. Run the `uninstall` workflow, then delete the deployment and the blueprint.
   The commands are in the demo script.

## Prerequisites

- `dap-bpa` v0.33.1 or later, and a DAP orchestrator you can reach.
- A DDPC endpoint that is online, with a datastore and a bridge network
  segment that hands out addresses automatically.
- Two stored secrets: one of type `binary_configuration` that says where the
  Ubuntu 24.04 cloud image is, and one of type `password` for the VM user.
- Internet access from the VM, to install Nginx.

## What to expect

In our lab, authoring and upload took about 5 to 6 minutes, the install about
3 minutes, and the uninstall about 1 minute. In our rehearsals the agent
produced a working blueprint on the first deployment, on two endpoints. That is
a small number of runs on one image and one service, so treat it as an example
and not as a guarantee.

## What this is not

- **Not a compliant reference blueprint.** The blueprint the agent produces
  passes lint with no errors or warnings, but a review against the blueprint
  constitution finds MUST rules it does not meet, and the constitution says
  that MUST rules cannot be waived. The agent records these as known
  deviations in the README it writes. The main ones are: the target is chosen
  by inputs instead of a target-mode choice, the VM password reaches run-time
  inputs because password login over SSH needs it, and some nodes that create
  nothing persistent have no paired delete or stop operation.
- **Not platform-independent.** The platform notes describe the platform
  generation we tested, including the VM interface names. Other hardware may
  differ.
- **Not tested for an unreachable VM** during uninstall, or for a segment that
  never hands out an address.

## Related

- [Demo script 011](../../sample-demo-scripts/011.sample-demo.md)
- [Section 018: Specification Considerations](../../../1.sections/section-018-spec-considerations/content.md)
- [Specification feedback loop](../../../1.sections/section-014-diagrams/specification-feedback-loop.md)
