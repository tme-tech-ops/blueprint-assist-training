---
title: "Utilities Plugin: Use Cases"
---

# Utilities Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types or workflows involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit most `inputs` and display metadata for brevity.

All fragments start from the same header:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:utilities-plugin?version=>=3.2.6.1,<4.0.0.0
```

| # | Use case | Main node types and workflows |
|---|---|---|
| 1 | [Call a REST API and parse the response](#1-call-a-rest-api-and-parse-the-response) | `rest.Requests`, `rest.BunchRequests` |
| 2 | [Cloud-init ISO for a vSphere VM](#2-cloud-init-iso-for-a-vsphere-vm) | `CloudInit.CloudConfig` with `vsphere.CloudInitISO` |
| 3 | [Secrets and SSH keys for a deployment](#3-secrets-and-ssh-keys-for-a-deployment) | `keys.RSAKey`, `secrets.Writer`, `secrets.Reader` |
| 4 | [Scale nodes with per-instance data and a value pool](#4-scale-nodes-with-per-instance-data-and-a-value-pool) | `resources.List`, `resources.ListItem`, `scaleuplist`, `scaledownlist` |
| 5 | [Recover from a failed install](#5-recover-from-a-failed-install) | `rollback_deprecated`, `alt_*`, `update_operation_filtered` |
| 6 | [Download external artifacts for later steps](#6-download-external-artifacts-for-later-steps) | `download_external_resource`, `resources.ModifiedIso` |

---

## 1. Call a REST API and parse the response

**Goal:** Call a REST API that has no dedicated plugin (here, an IT service management system), log in, create a record, wait until it reaches an expected status, and expose the new record's ID to later nodes and to the deployment outputs.

**Flow:**
1. On `create`, the node renders `templates/create-ticket.yaml` with the node `params` and the operation `params`.
2. The first call logs in. `response_translation` stores the token as `auth_token`.
3. The second call uses <!-- {% raw %} -->`{{ auth_token }}`<!-- {% endraw %} --> and stores the new `ticket_id`.
4. The third call reads the ticket until `response_expectation` matches. Until then the operation is retried.
5. On `delete`, a second template closes the ticket. It can use <!-- {% raw %} -->`{{ ticket_id }}`<!-- {% endraw %} --> because the node's runtime properties are template variables.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Utilities plugin<br/>rest.Requests]
        S[Secret store] -.->|username, password| P
    end
    U[User / Portal] -->|deploy| O
    P -->|1 POST login| A[ITSM REST API<br/>itsm.example.com]
    A -->|token| P
    P -->|2 POST ticket<br/>3 GET status until match| A
    P -->|ticket_id,<br/>ticket_status| R[Runtime properties<br/>outputs, later nodes]
```

Template packaged in the blueprint, `templates/create-ticket.yaml`:

<!-- {% raw %} -->
```yaml
rest_calls:
  - path: /api/v1/auth/token
    method: POST
    headers:
      Content-Type: application/json
    payload:
      username: '{{ username }}'
      password: '{{ password }}'
    response_format: json
    response_translation:
      access_token: [auth_token]

  - path: /api/v1/tickets
    method: POST
    headers:
      Content-Type: application/json
      Authorization: 'Bearer {{ auth_token }}'
    payload:
      summary: '{{ summary }}'
      site: '{{ site }}'
    response_format: json
    recoverable_codes: [429, 503]
    response_translation:
      id: [ticket_id]

  - path: '/api/v1/tickets/{{ ticket_id }}'
    method: GET
    headers:
      Authorization: 'Bearer {{ auth_token }}'
    response_format: json
    response_expectation: ['status', 'approved|scheduled']
    response_translation:
      status: [ticket_status]
```
<!-- {% endraw %} -->

Node template:

```yaml
node_templates:
  change_ticket:
    type: dell.nodes.rest.Requests
    properties:
      host: itsm.example.com
      ssl: true
      verify: { get_secret: itsm_ca_certificate }   # CA content, or true
      params:
        username: { get_secret: [itsm_credentials, username] }
        password: { get_secret: [itsm_credentials, password] }
        site: edge-site-01
    interfaces:
      dell.interfaces.lifecycle:
        create:
          inputs:
            template_file: templates/create-ticket.yaml
            params:
              summary: Provision edge site 01
            remove_calls: true            # write translated values directly
        delete:
          inputs:
            template_file: templates/close-ticket.yaml

outputs:
  ticket_id:
    value: { get_attribute: [change_ticket, ticket_id] }
```

**Several templates in one operation:** use `dell.nodes.rest.BunchRequests`. Each entry in `templates` can save its result under `save_to` and take values from earlier results with `params_attributes`:

```yaml
  network_config:
    type: dell.nodes.rest.BunchRequests
    properties:
      hosts: [controller-a.example.com, controller-b.example.com]
      ssl: true
    interfaces:
      dell.interfaces.lifecycle:
        create:
          inputs:
            templates:
              - template_file: templates/login.yaml
                save_to: login
              - template_file: templates/create-vlan.yaml
                params: { vlan_id: 120 }
                params_attributes:
                  token: [login, result_properties, auth_token]
                save_to: vlan
```

**Outputs:** where the values land depends on `save_path` and `remove_calls`:

| `save_path` | `remove_calls` | Runtime properties |
|---|---|---|
| not set | `false` (default) | `result_properties.<name>` and `calls` |
| not set | `true` | `<name>` directly, for example `ticket_id` |
| `<key>` | `false` | `<key>.result_properties.<name>` and `<key>.calls` |
| `<key>` | `true` | `<key>.<name>` |

**Watch for:**
- The API must be reachable from the orchestrator. Set `proxies` if it is only reachable through a proxy.
- Translated values, including tokens such as `auth_token`, are stored in runtime properties in clear text.
- `response_expectation` turns a mismatch into a retry, so an expectation that can never match keeps the operation retrying until the platform's retry limit.
- A finished `create` is not repeated on a re-run of the same instance. Pass `force_rerun: true` as an operation input to force it.
- With several `hosts`, the platform's REST library chooses the host, normally the first one that answers. A call can override them with its own `hosts`.

---

## 2. Cloud-init ISO for a vSphere VM

**Goal:** Build the cloud-init user data for a new VM in the blueprint, package it as a NoCloud ISO on a datastore, and boot the VM with it attached, so the guest configures itself on first boot.

**Flow:**
1. `dell.nodes.CloudInit.CloudConfig` renders `resource_config` into a `#cloud-config` document in `cloud_config`. A `write_files` entry pulls a file from the blueprint and renders it.
2. `dell.nodes.vsphere.CloudInitISO` from the [vSphere](../vsphere-plugin/content.md) plugin writes `user-data` and `meta-data` to an ISO with volume label `cidata` on a datastore.
3. `dell.nodes.vsphere.Server` attaches the ISO as its CD-ROM (`cdrom_image`). Cloud-init in the guest reads it on boot.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Utilities plugin<br/>CloudInit.CloudConfig]
        O --> V[vSphere plugin]
        P -->|cloud_config| V
    end
    U[User / Portal] -->|deploy| O
    V -->|1 create cidata ISO| D[vSphere datastore]
    V -->|2 create VM,<br/>attach ISO as CD-ROM| VM[VM]
    D --> VM
    VM -->|first boot| C[cloud-init applies<br/>users, NTP, files]
```

```yaml
imports:
  - dell/types/types.yaml
  - plugin:utilities-plugin?version=>=3.2.6.1,<4.0.0.0
  - plugin:vsphere-plugin

node_templates:
  user_data:
    type: dell.nodes.CloudInit.CloudConfig
    properties:
      resource_config:
        hostname: edge-vm-01
        users:
          - name: automation
            sudo: ['ALL=(ALL) NOPASSWD:ALL']
            ssh_authorized_keys:
              - { get_input: ssh_public_key }
        ntp:
          servers: [192.0.2.123]
        write_files:
          - path: /etc/motd
            content:
              resource_type: file_resource
              resource_name: files/motd.j2
              template_variables:
                site: edge-site-01

  cloud_init_image:
    type: dell.nodes.vsphere.CloudInitISO
    properties:
      connection_config: { get_input: vsphere_connection }
      datacenter_name: { get_input: datacenter_name }
    interfaces:
      dell.interfaces.lifecycle:
        create:
          inputs:
            vol_ident: cidata
            files:
              meta-data: 'instance-id: edge-vm-01'
              user-data: { get_attribute: [user_data, cloud_config] }
    relationships:
      - type: dell.relationships.depends_on
        target: user_data

  vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: { get_input: vsphere_connection }
      server:
        name: edge-vm-01
        # template, CPU, memory and network: see the vSphere guide
      cdrom_image: { get_attribute: [cloud_init_image, storage_image] }
    relationships:
      - type: dell.relationships.connected_to
        target: cloud_init_image
```

**Outputs:** `cloud_config` (the document as text), `json_config` and `resource_config` on `user_data`. `storage_image` on `cloud_init_image` (from the vSphere plugin).

**Watch for:**
- Leave `encode_base64` at `false` when the document goes into an ISO file. Use Base64 only for targets that expect encoded user data.
- With `secrets.enabled: true`, `cloud_config` is **not** written as a runtime property. It is stored in the secret `<prefix>-cloud_config` instead, and that secret is not deleted on uninstall.
- CloudConfig does not validate cloud-init keys. Check the cloud-init documentation for your guest image.
- Without vSphere, use `dell.nodes.resources.ModifiedIso` to add `user-data` and `meta-data` to an ISO image that is on the orchestrator worker (see [use case 6](#6-download-external-artifacts-for-later-steps)).

---

## 3. Secrets and SSH keys for a deployment

**Goal:** Give each deployment its own SSH key pair and settings without anyone typing secrets into the blueprint: generate the key into the secret store, write deployment-specific secrets, read structured settings back, and pass the public key and settings to cloud-init.

**Flow:**
1. `dell.nodes.keys.RSAKey` generates a 4096-bit RSA key and stores it as the secrets `<key_name>_private` and `<key_name>_public`.
2. `dell.nodes.secrets.Writer` writes the site's secrets. The `variant` and `separator` make the names unique per site.
3. `dell.nodes.secrets.Reader` reads the structured settings back.
4. `dell.nodes.CloudInit.CloudConfig` uses the public key and one setting.
5. Uninstall deletes the key secrets and the written secrets.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Utilities plugin]
        S[Secret store]
    end
    U[User / Portal] -->|deploy with site_name| O
    P -->|1 generate key pair,<br/>store _private and _public| S
    P -->|2 write site secrets| S
    S -->|3 read settings| P
    P -->|4 public key and endpoint<br/>into cloud-config| C[cloud_config<br/>for the VM]
```

```yaml
inputs:
  site_name:
    type: string
    default: edge-site-01
  admin_password:
    type: string
    # mark as sensitive in your input definition

node_templates:
  deploy_key:
    type: dell.nodes.keys.RSAKey
    properties:
      use_secret_store: true
      use_secrets_if_exist: false
      resource_config:
        key_name: { concat: [{ get_input: site_name }, '-deploy-key'] }
        bits: 4096
        openssh_format: true
        public_key_path: ''            # do not write a key file on the orchestrator worker

  site_secrets:
    type: dell.nodes.secrets.Writer
    properties:
      entries:
        admin_password: { get_input: admin_password }
        api_settings:
          endpoint: https://api.example.com/edge
          tenant: retail
      variant: { get_input: site_name }
      separator: '--'                  # names: admin_password--edge-site-01, api_settings--edge-site-01
      update_if_exists: true

  read_settings:
    type: dell.nodes.secrets.Reader
    properties:
      keys: [api_settings]
      variant: { get_input: site_name }
      separator: '--'
    relationships:
      - type: dell.relationships.depends_on
        target: site_secrets

  user_data:
    type: dell.nodes.CloudInit.CloudConfig
    properties:
      resource_config:
        users:
          - name: automation
            ssh_authorized_keys:
              - { get_attribute: [deploy_key, public_key_export] }
        write_files:
          - path: /etc/edge/endpoint
            content: { get_attribute: [read_settings, data, api_settings, value, endpoint] }
    relationships:
      - type: dell.relationships.depends_on
        target: deploy_key
      - type: dell.relationships.depends_on
        target: read_settings
```

**Outputs:** `secret_key_name`, `secrets_key_owner` and `public_key_export` on `deploy_key`. `data` and `do_not_delete` on `site_secrets`. `data` on `read_settings` (value under `data.<key>.value`, JSON parsed).

**Watch for:**
- Without `update_if_exists: true`, `create` fails if a secret with the same name already exists, for example after a previous deployment with `do_not_delete: true`.
- The Reader keeps secret **values** in its `data` runtime property. Read only what the blueprint needs, and prefer `get_secret` for credentials.
- To share one key pair between deployments, give them the same `key_name` and set `use_secrets_if_exist: true`. Only the deployment that created the secrets deletes them on uninstall.
- `passphrase` and `comment` are ignored, so the private key is stored unencrypted in the secret store. Restrict access to the `_private` secret.
- Leave `store_private_key_material` at `false` so the private key does not appear in runtime properties.

---

## 4. Scale nodes with per-instance data and a value pool

**Goal:** Add several instances of a node in one step, give each new instance its own data (here a role), give each one a unique management IP address from a pool, and later remove one specific instance and return its address to the pool.

**Flow:**
1. `dell.nodes.resources.List` holds the pool of IP addresses.
2. Each `dell.nodes.resources.ListItem` instance reserves the next free address during `preconfigure` of `reserve_list_item`.
3. `scaleuplist` adds one instance per dictionary in `scalable_entity_properties` and writes that dictionary into the new instance's runtime properties. Which new instance gets which dictionary is not guaranteed.
4. `scaledownlist` removes the instance whose `role` matches. On `unlink` its address goes back to the pool.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Utilities plugin<br/>scale list workflows]
        P -->|add or remove<br/>instances| D[Deployment<br/>worker_slot instances]
        D -->|reserve on preconfigure,<br/>return on unlink| L[resources.List<br/>IP pool]
    end
    U[User / Portal] -->|run scaleuplist<br/>or scaledownlist| O
    D -->|reservation| N[Next nodes<br/>VM, device, REST call]
```

```yaml
node_templates:
  mgmt_ips:
    type: dell.nodes.resources.List
    properties:
      resource_config: [192.0.2.21, 192.0.2.22, 192.0.2.23, 192.0.2.24]

  worker_slot:
    type: dell.nodes.resources.ListItem
    relationships:
      - type: dell.relationships.resources.reserve_list_item
        target: mgmt_ips
```

Day-2 workflow parameters:

```yaml
# scaleuplist: two new worker_slot instances, each with its own role
scalable_entity_properties:
  worker_slot:
    - { role: edge-a }
    - { role: edge-b }
rollback_on_failure: true
```

```yaml
# scaledownlist: remove only the instance with role edge-b
scale_node_name: worker_slot
scale_node_field: role
scale_node_field_value: edge-b
scale_transaction_field: ''     # do not also remove instances from the same scale-up
```

To scale real workloads, put the ListItem and the nodes that use it (VM, device, REST call) in one scaling group. `scaleuplist` scales the group when the named node is a member of it.

**Outputs:** on each `worker_slot` instance, `reservation` (its IP address), `role` and `_transaction_id` (the scale-up that created it). On `mgmt_ips`, `free_resources` and `reservations` (instance ID and value).

**Watch for:**
- By default `scaledownlist` also removes every instance that shares the matched instance's `_transaction_id`. Set `scale_transaction_field: ''` to remove only the matched instances.
- `scaledownlist` requires `scale_node_field`. If nothing matches, it logs that the list is empty and does nothing.
- With `force_remove: true` (default), a failed scale-down falls back to uninstalling the matched instances directly, and the workflow still ends successfully. Check the log.
- A reservation fails when the pool is empty. Size `resource_config` for the largest scale-out.
- Changing the List's `resource_config` and running update keeps reservations by position, so existing instances can receive a different value.

---

## 5. Recover from a failed install

**Goal:** After an install fails part-way, bring the deployment back to a consistent state and re-run only what is needed, without uninstalling everything.

| Situation | Workflow | Effect |
|---|---|---|
| Instances are stuck in `creating`, `configuring` or `starting` | `rollback_deprecated` with `full_rollback: false` | `starting` instances are stopped and set to `configured`. `creating` and `configuring` instances are unlinked, deleted and set to `uninitialized` |
| You want to start again from nothing | `rollback_deprecated` with `full_rollback: true` | Uninstalls the deployment |
| One operation must run again on chosen nodes | `alt_create`, `alt_configure` … with `node_ids` | Runs only that operation, in dependency order. States are not changed. `alt_start` does not work in this release |
| Run a day-2 operation on a filtered set | `update_operation_filtered` | Runs `operation` on instances filtered by ID, type or runtime property value |

**Flow:**
1. The install fails, for example because a REST endpoint rejected the credentials during `configure`.
2. Fix the cause, for example correct the secret.
3. Run `rollback_deprecated` limited to the failed nodes. Their instances return to a resolved state.
4. Run install again. Utilities operations that had already finished on intact instances are skipped, so their REST calls and terminal commands are not repeated.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Utilities plugin<br/>rollback workflows]
        P -->|stop or delete<br/>unresolved instances| D[Deployment<br/>node instances]
    end
    U[User / Portal] -->|1 install fails| O
    U -->|3 rollback_deprecated<br/>node_ids| O
    U -->|4 install again<br/>or alt_ workflow| O
    D -->|re-run operations| T[Targets<br/>REST APIs, hosts]
```

Day-2 workflow parameters:

```yaml
# rollback_deprecated: only the node that failed
node_ids: [register_site]
full_rollback: false
```

```yaml
# alt_configure: run configure again on one node, forcing a Utilities operation to repeat
node_ids: [register_site]
operation_parms:
  force_rerun: true
run_by_dependency_order: true
```

**Outputs:** node instance states in the deployment. For Utilities nodes, `_finished_operations` shows which lifecycle operations completed.

**Watch for:**
- `rollback_deprecated` is marked deprecated in this release.
- With `full_rollback: true`, the second uninstall pass covers **every** node instance, whatever `node_ids`, `node_instance_ids` or `type_names` you set.
- The `alt_*` workflows run the operation only. After `alt_configure` the instance state is unchanged, so do not use them to replace install or uninstall.
- `alt_start` fails in this release with a missing `ignore_failure` argument, because the plugin definition does not declare that parameter. Use `alt_configure` or `alt_create` instead.
- Operations of other plugins on instances that were not rolled back may run again when you repeat install. Check that they are safe to repeat.
- `delete` on a Utilities node clears all its runtime properties, including `_finished_operations`, so a rolled-back node runs all its operations again.

---

## 6. Download external artifacts for later steps

**Goal:** Fetch artifacts from an HTTPS repository with credentials from the secret store, unpack an archive, and customise a downloaded installer ISO for one site, so later steps can use local copies on the orchestrator worker.

**Flow:**
1. `download_external_resource`, mapped as the `create` operation of plain `dell.nodes.SoftwareComponent` nodes, downloads a configuration bundle (extracted from `tar.gz`) and an installer ISO.
2. Each download appends its local path to `downloaded_resource_path`.
3. `dell.nodes.resources.ModifiedIso` adds a site file to the downloaded ISO.
4. Later steps use the paths, for example the [vSphere](../vsphere-plugin/content.md) `dell.nodes.vsphere.ISO` node, which uploads an ISO from `iso_file_path`.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Utilities plugin<br/>download_external_resource]
        S[Secret store] -.->|token, username, password| P
        P -->|writes| W[Orchestrator worker<br/>/opt/dell/artifacts]
        W --> M[ModifiedIso<br/>site ISO]
    end
    U[User / Portal] -->|deploy| O
    R[HTTPS artifact<br/>repository] -->|bundle.tar.gz,<br/>installer.iso| P
    M -->|later step| N[vSphere ISO upload<br/>or other plugin]
```

```yaml
node_templates:
  config_bundle:
    type: dell.nodes.SoftwareComponent
    interfaces:
      dell.interfaces.lifecycle:
        create:
          implementation: external_resource.plugins_external_resource.tasks.download_external_resource
          inputs:
            source_path: https://downloads.example.com/edge/config-bundle-2.4.tar.gz
            file_type: tar.gz                 # extracted, the directory path is recorded
            dir: /opt/dell/artifacts/edge
            token: { get_secret: artifact_repo_token }
            headers:
              Accept: application/octet-stream

  base_iso:
    type: dell.nodes.SoftwareComponent
    interfaces:
      dell.interfaces.lifecycle:
        create:
          implementation: external_resource.plugins_external_resource.tasks.download_external_resource
          inputs:
            source_path: https://downloads.example.com/images/installer.iso
            dir: /opt/dell/artifacts/iso
            username: { get_secret: [artifact_repo, username] }
            password: { get_secret: [artifact_repo, password] }

  site_iso:
    type: dell.nodes.resources.ModifiedIso
    properties:
      iso_path: { get_attribute: [base_iso, downloaded_resource_path, 0] }
      output_iso_path: /opt/dell/artifacts/iso/installer-edge-site-01.iso
      new_directories:
        - { iso_path: /SITE, joliet_path: /site }
      new_files:
        - iso_path: /SITE/SITE.CFG;1
          joliet_path: /site/site.cfg
          file_context: 'site=edge-site-01'
    relationships:
      - type: dell.relationships.depends_on
        target: base_iso

capabilities:
  bundle_dir:
    value: { get_attribute: [config_bundle, downloaded_resource_path, 0] }
  site_iso_path:
    value: { get_attribute: [site_iso, modified_iso_path] }
```

**Outputs:** `downloaded_resource_path` (a **list**, one entry per download on that node, in order). `modified_iso_path` on `site_iso`.

**Watch for:**
- `downloaded_resource_path` is a list even after one download. Index it with `0`. If one node downloads in both `create` and `configure`, the second path is at index `1`.
- The files exist only on the orchestrator worker. Only operations that run there can read them, and they are not removed on uninstall. ModifiedIso does delete its output ISO on uninstall.
- With both `token` and `username`/`password`, the token is used. An `Authorization` header in `headers` is replaced by the authentication settings.
- HTTP 401 or 404 fails the operation without retry. Check the URL and the secret.
- In `new_directories` and `new_files`, use `joliet_path` only for Joliet images, `rr_name` and `file_mode` only for Rock Ridge images, and `udf_path` only for UDF images.
