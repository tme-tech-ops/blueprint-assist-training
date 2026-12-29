# Platform notes

Notes from our platform team: what we have learned about this platform, written down once so that every blueprint and every target can use them. The agent reads them together with `spec.md`. We keep them separately, and they grow every time we learn something new.

## The goal in detail
<!-- Goal -->

A blueprint that deploys an Ubuntu 24.04 virtual machine on a Dell DDPC endpoint, installs the Nginx web server on it with Ansible, and returns the VM address and the web URL. Removing the deployment removes everything it created.

The blueprint must contain no endpoint, datastore, segment, secret or orchestrator value. Everything in the “Where it runs” table in `spec.md` is a deployment input. The same blueprint has to work on any target that meets the requirements below.

## Inputs in detail
<!-- Inputs -->

The blueprint takes these as inputs, with the defaults shown:

| Input | Type | Default | Notes |
|---|---|---|---|
| `service_tag` | string | none | 7 alphanumeric characters |
| `os_image_secret` | secret name | none | must be type `binary_configuration` (constraint syntax: see “Constraint syntax for secret inputs”) |
| `vm_password_secret` | secret name | none | must be type `password` (see “Constraint syntax for secret inputs”) |
| `vm_name`, `vm_hostname` | string | `ubuntu-nginx-vm` | letters, digits, hyphens |
| `os_type` | string | `UBUNTU24.04` | this default is allowed in the blueprint, although the “Where it runs” table in `spec.md` lists the same value (the rule against target values in the blueprint applies to the endpoint, datastore, segment, secrets and orchestrator) |
| `vcpus`, `memory_size` (GB), `os_disk_size` (GB) | integer | 2, 4, 40 | |
| `disk_path` | string | none | datastore path |
| `segment_name` | string | none | network segment |
| `vm_user_name` | string | `edgeuser` | see constraint “User name” |
| Ansible playbook path and debug level | | | choose sensible defaults |
| any dictionary input | type `dict` | | the type name `dictionary` is invalid |

## What it must do, in detail
<!-- Functional requirements -->

- Register the OS image from the `binary_configuration` secret, then create the VM from the registered image.
- Configure the VM with cloud-init: a user with password login and passwordless sudo, the hostname, and network configuration so that the VM gets an address on the segment.
- Wait for the VM to have an IPv4 address and publish it.
- Install Nginx with an Ansible playbook, and serve a custom index page. Enable and start the service.
- Return these capabilities, none of them empty: `vm_ip`, `nginx_url` (built from the IP), `vm_name`, `vm_user_name`.
- On uninstall, remove Nginx, the VM and the registered image, without `--force`. If the VM cannot be reached, uninstall must not hang for tens of minutes.
- If the VM never gets an IPv4 address, fail with a clear message. Do not change the design to work around a segment that does not hand out addresses.

## Platform rules
<!-- Platform constraints -->

Each rule says where it applies: any target, the Ubuntu 24.04 image, or the VM hardware we tested. All were verified on a lab orchestrator unless marked **(unverified)**.

### Image from a `binary_configuration` secret
<!-- P1 · all -->
*Applies to: any target.*

The secret is a set of keyed fields, not one object: `binary_image_url`, `binary_image_access_user`, `binary_image_access_token`, `binary_image_version`. Read each by key. Map them to the artifact `path`, `username`, `access_token` and the `version`. Set `artifact_type: EXTERNAL` inside the `artifact` object (the field is `artifact_type`, not `type`; the separate `binary_image_config.artifact_type: VM_IMAGE` is a different property). The VM's `image` property is the registered image's artifact id (`binary_details`, `extra`, `artifact_id`), never the secret name. The image node's delete task is `delete_binary`.

### Cloud-init file content
<!-- P2 · all -->
*Applies to: any target.*

Multi-line content in `write_files` loses its newlines on its way to the VM. Base64-encode it (`encoding: b64`). A netplan file that arrives on one line is rejected, and the VM then has no usable management network.

### Password
<!-- P3 · all -->
*Applies to: any target.*

Cloud-init needs a password hash, not plain text. Hash the secret in a script node on the central agent. The `bcrypt` Python module is available there, and its hashes are accepted by the Ubuntu image. A script reads its operation inputs through `ctx_parameters` from the platform's `state` module. `ctx.operation.inputs` does not exist.

### User name
<!-- P4 · all -->
*Applies to: any target.*

Do not use a name that exists as a group on Ubuntu (`admin`, `root`, `ubuntu`, `sudo`, `adm`, `users`). The user is then not created and login fails. Reject these names in the input constraint.

### Management network
<!-- P5 · all -->
*Applies to: any target.*

Enable the VM's management interface (`enable_management: true`) and name the primary NIC `VNIC0`. The orchestrator reaches the VM through the management interface, so configure it in the guest with DHCP and without taking the default route.

### Interface names
<!-- P6 · platform generation -->
*Applies to: the VM hardware we tested (interface names may differ on other hardware).*

The primary NIC is `enp1s0` and the management interface is `enp2s0`. To read the VM's address, use the IPv4 address on the interface that holds the default route (the management interface does not).

### First-boot commands
<!-- P7 · Ubuntu 24.04 -->
*Applies to: the Ubuntu 24.04 image.*

The SSH service is `ssh`, not `sshd`. Apply the network configuration (`netplan apply`) and restart `ssh`.

### Reaching the VM
<!-- P8 · all -->
*Applies to: any target.*

The orchestrator opens a proxy tunnel to the VM by its name on port 22 (`get_eo_proxy`). Ansible connects through that tunnel. The IP script runs with the Fabric plugin on the guest, with one of two settings: the VM name on port 22 and no proxy settings, or the ECANS address with `proxy_settings: {disable: true}`. Never use the ECANS address with automatic proxy resolution, because that sends traffic through two proxies and fails with `Error reading SSH protocol banner`.

### Ansible
<!-- P9 · all -->
*Applies to: any target.*

- Use a grouped inventory (a group, then `hosts`), not a flat host list.
- Pass the inventory (`sources`) to the operation that runs the install playbook and to the `delete` operation, not only as a node property. The `Executor` type runs its playbook on `start` by default. Run the install playbook exactly once: either put it in `start`, or put it in `create` and set `start: {}`. Both were verified. Put the uninstall playbook in `delete`. The `delete` operation replaces the type's default cleanup task, so temporary files are not cleaned up.
- Authenticate with `ansible_password`. Key authentication is refused by the plugin.
- Set `ansible_external_venv: /opt/ansible`. Without it the node tries to build its own virtualenv and fails with `Invalid tar archive ... is a link to an absolute path`.
- **Turn off SSH host key checking for the proxied host**: `ansible_ssh_common_args: -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null`. The proxy's address and port are reused for different VMs, so a stale entry in the executor's `known_hosts` makes Ansible fail with `REMOTE HOST IDENTIFICATION HAS CHANGED`. This is intermittent: a blueprint can pass several times and then fail.
- Treat an empty host list as a failure. An empty inventory otherwise reports success against localhost only.
- Keep the password out of logs (`sensitive_keys`), and set `log_stdout: false` on the Ansible node. With `log_stdout: true` the whole Ansible output (facts, service status, apt output) is streamed into the deployment log. In one run, with it on, the install playbook took about 12 minutes and the uninstall was still running after 10 minutes, where runs with it off took under a minute. The cause was not isolated, but the setting was the only difference seen. The cost is that the Ansible task output is not visible; the evidence that Nginx was installed is then the page served by the VM.

### Script operations
<!-- P10 · all -->
*Applies to: any target.*

A script error that cannot succeed (for example an attribute error) is retried up to 60 times, about 18 seconds apart, so a coding mistake takes about 18 minutes to fail. Keep `max_retries` small on operations that do not wait for anything (hashing the password, opening the proxy tunnel; 2 is enough). The IP script, run over Fabric through the tunnel, has to wait for the VM to boot. Do that wait in **one** place, not both: either the script loops for up to about 2 minutes and the operation has a few retries (3 to 5, to cover SSH not being up yet), or the script checks once and the operation retries about 12 to 20 times at 15 seconds. Doing both multiplies the delays: in one run 16 retries around a 120-second wait gave a worst case of about 36 minutes before a VM that never gets an address failed. The script must exit with a distinct code when no address arrives, so that case fails with a clear message, and the total worst-case wait should stay under about 5 minutes.

### Uninstall
<!-- P11 · all -->
*Applies to: any target.*

The uninstall playbook must tolerate an unreachable host (`ignore_unreachable: true`). On the Ansible `delete` operation, a single attempt and a short timeout (`number_of_attempts: 1`, `timeout: "15"`) avoid the long retry loop. **(unverified for an unreachable VM)**

### Blueprint hygiene
<!-- P12 · all -->
*Applies to: any target.*

Define each capability in only one file. Lint requires a `CHANGELOG.md`, the `labels` and `blueprint_labels` sections, and each sub-file in a subdirectory.

### Constraint syntax for secret inputs
<!-- P13 · all -->
*Applies to: any target.*

An input of type `secret_key` restricts the secret type with `constraints: - type: binary_configuration` (or `- type: password`). The form `secret_key: {type: ...}` that appears in some library examples is rejected by the orchestrator, and the blueprint is then marked `invalid` even though `--validate` passed.

### NIC settings
<!-- P14 · all -->
*Applies to: any target.*

A `network_settings` entry on the VM takes only the NIC `name` and the `segment_name` (the schema also has `vm_mac`, `model_type` and `port_fwd_rules`). A `use_dhcp`, `static_ip`, `cidr`, `gateway` or `dns` field is rejected with `Invalid plugin node properties ... Unknown field`, and the install fails after the image is already registered. DHCP is configured inside the guest by the netplan file (“Cloud-init file content”, “Management network”), not on the NIC.

### Rules from the blueprint constitution
<!-- P15 · all -->
*Applies to: any target.*

These are checked after the build by a review against the constitution.
- Only the main `blueprint.yaml` imports `dell/types/types.yaml` and the plugins. Sub-files carry no `imports` <!-- §5.1 -->. Lint does not flag this, so check it yourself.
- A node that reads another node's attributes with `get_attribute` also declares `dell.relationships.depends_on` on that node <!-- §3.2 -->. The Ansible node reads the proxy node's attributes, so it depends on the proxy node as well as on the IP node.
- `labels` has `csys-obj-type: environment`. `blueprint_labels` has `csys-obj-type: blueprint` and `obj-type: edge`. Every label has exactly one value <!-- §3.5, §5.5 -->.
- The `description` and the README state the blueprint's role (a **workload** that runs inside a DDPC endpoint) and list its prerequisites: the Endpoint, a `binary_configuration` secret, a `password` secret, a bridge segment with DHCP, and internet access for installing packages <!-- §1.1, §3.5, §5.5 -->.
- The README lists the capabilities it requires from an environment (none: the target is given by inputs) and says that Day-2 update and drift detection are not supported <!-- §3.5, §5.3 -->.
- The README has a **Known deviations** section. A deviation is a rule the blueprint knowingly does not meet, with the reason. The constitution says that MUST rules cannot be waived (Governance), so a deviation from a MUST rule is a known gap, not an exemption: say so, and do not claim compliance for it. Record at least these, and add any other you find:
  - **Target selection** <!-- D1 §2.2, a MUST -->: the target is chosen by the `service_tag`, `disk_path` and `segment_name` inputs, not by a `target_mode` choice, because this spec defines those inputs.
  - **Secrets at run time** <!-- D2 §4.2, a MUST -->: the VM password reaches the hash script, Fabric and Ansible as an input, because password login over SSH needs it. Keep it out of logs with `sensitive_keys` where the node supports it.
  - **Lifecycle pairing** <!-- D3 §3.2, a MUST -->: nodes that create nothing persistent (the password hash, the proxy tunnel, the IP read) have no `delete` or `stop`. What install creates is removed by the image, VM and Ansible `delete` operations. Do not invent no-op operations to silence the lint hints.
  - **Checks not run** <!-- D4 §5.2, §5.3, §5.6 -->: a second install that changes nothing was not tested, there is no update workflow, and the risk panel of the visualizer, `yamllint` and `ansible-lint` were not run, if that is the case.

## Working with the orchestrator
<!-- Working rules -->

- **Connecting:** pass `--orchestrator <name>` to the orchestrator commands (the name is in `spec.md`, under Where it runs), and trust the lab's self-signed certificate once with `dap-bpa setup --ca-cert <lab-ca.pem> -o <name>` (or use `--trust-all` for the lab profile). Do not set `NODE_TLS_REJECT_UNAUTHORIZED=0`: it turns off TLS checks for every call.
- **Check the state, not only the validation.** `upload --validate` can print `Validation passed` and the orchestrator can still mark the blueprint `invalid`. After every upload, run `blueprints get <id>` and continue only when the state is `uploaded`. If it is `invalid`, `blueprints get <id> --fields error` shows the reason.
- **Use a new blueprint ID for each attempt** (for example `-r2`, `-r3`). Uploading the same ID again fails with HTTP 409, and an `invalid` blueprint cannot be replaced.
- **`blueprint validate-all`** does not check multi-file blueprints from the entry file, so do not use it as proof.
- **Secrets:** they already exist. Do not create, read or change any secret.
- **To uninstall,** start the `uninstall` workflow with `executions start`. The wrapper `uninstall` command also deletes the deployment and the blueprint.

## How each check is run
<!-- Acceptance criteria -->

Each item needs evidence in the report.

- `dap-bpa blueprint lint --file blueprint.yaml --verify --schema` reports 0 errors and 0 warnings <!-- SC-01 -->
- The blueprint uploads with `--validate` and `blueprints get` shows state `uploaded` <!-- SC-02 -->
- Image registration completes <!-- SC-03 -->
- The VM is created and gets an IPv4 address on the segment <!-- SC-04 -->
- Ansible runs against a non-empty host list and installs Nginx <!-- SC-05 -->
- `vm_ip` and `nginx_url` capabilities are not empty <!-- SC-06 -->
- `curl` on `nginx_url` returns HTTP 200 with the custom page <!-- SC-07 -->
- Uninstall completes without `--force`, the page stops answering, and no VM or image of the deployment is left (state what you could and could not check) <!-- SC-08 -->
- No false success: the report states exactly what was verified and how <!-- SC-09 -->

## What to deliver
<!-- Deliverables -->

The blueprint folder, with a README (including the **Known deviations** section from “Rules from the blueprint constitution”) and a CHANGELOG, an example inputs file with the values from the “Where it runs” table in `spec.md`, a `test-results.md` in the blueprint folder, and a report in `results/` (see the prompt).

`test-results.md` is written after the deployment <!-- constitution §5.7 -->. It has one row per acceptance criterion with the result, the deployment ID, the date and the `dap-bpa` version. A criterion that was not tested says so.

## Out of scope
<!-- Out of scope -->

Static IP configuration, NAT segments, multiple NICs or disks, passthrough devices, high availability, TLS, or any Nginx configuration beyond a custom index page.
