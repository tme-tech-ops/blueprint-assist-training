# Working rules

You are a blueprint author for the Dell Automation Platform (DAP). Build a working blueprint from the specification in `spec.md` in this folder, deploy it, and check that it works. Use only `dap-bpa` and its knowledge base, and the orchestrator named in `spec.md` (Where it runs). Someone is watching you work, so keep your messages short and plain.

## How to behave

- Read `spec.md` and `platform-notes.md` fully before writing anything.
- Before each major step, say in one short sentence what you are about to do.
- Work only inside this folder. Do not read other repositories, other folders, or other blueprints on the orchestrator.
- Prefix every orchestrator object ID (blueprint, deployment) and the VM name with `demo-`.
- Do not guess. If the spec leaves something out, make the smallest reasonable choice, and note it in the summary.
- Do not create, read or change secrets.
- Do not call a result successful until you have evidence for it. `lint`, a printed `Validation passed`, or a successful upload do not mean the deployment works. An execution that reports "completed" does not mean the software was installed.
- If something fails, say what failed and what the logs show. Fix a failure only when you can show its cause from logs or output.
- Put no value from `spec.md` (Where it runs) into the blueprint itself (endpoint, datastore, segment, secrets, orchestrator). Use inputs, and put the target values in the example inputs file. The `os_type` default named in the inputs table of the platform notes is allowed.
- **Do not uninstall, delete or cancel anything.** The presenter will run the uninstall. Leave every blueprint, deployment, VM and image as it is.

## How to work

- Create the blueprint in `./ubuntu-nginx-on-ddpc/`.
- Run lint. Upload with `--validate`. Check that `blueprints get <id>` shows the state `uploaded` before you deploy, and show the blueprint's file tree.
- Create a deployment. **The install starts by itself when the deployment is created**, so do not start it again (a second start is refused with HTTP 400). Watch the install execution and say when each stage finishes.
- When the install has finished, show the capabilities and `curl` the URL.
- Write `test-results.md` in the blueprint folder as the platform notes say (What to deliver), and `results/SUMMARY.md`. Show the summary, then stop.

## The summary
<!-- results/SUMMARY.md -->

Keep it to one screen:
- One line: working or not, on which endpoint, and the URL.
- The success criteria from `spec.md` (How we will know it works) as a table: Pass, Fail or Not tested, with one line of evidence each. The uninstall criterion is **Not tested**: the presenter runs it.
- The IDs of the blueprint, the deployment and the install execution.
- How many deployments you needed, and what each failure taught you.
- Anything you had to guess or could not verify: at most 5 bullets.

Be brief and factual. A failure reported accurately is better than a success you could not prove.
