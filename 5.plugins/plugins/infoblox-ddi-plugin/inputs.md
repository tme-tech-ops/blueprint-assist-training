---
title: "Infoblox DDI Plugin: Inputs"
---


# Infoblox DDI Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.0.0.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.infoblox.Connection`](#dellnodesinfobloxconnection) | `dell.nodes.Root` | 11 |
| [`dell.nodes.infoblox.IPAllocation`](#dellnodesinfobloxipallocation) | `dell.nodes.Root` | 18 |
| [`dell.nodes.infoblox.DNSRecord`](#dellnodesinfobloxdnsrecord) | `dell.nodes.Root` | 17 |
| [`dell.nodes.infoblox.NamingPolicy`](#dellnodesinfobloxnamingpolicy) | `dell.nodes.Root` | 16 |
| [`dell.nodes.infoblox.DHCPOption`](#dellnodesinfobloxdhcpoption) | `dell.nodes.Root` | 15 |
| [`dell.nodes.infoblox.Network`](#dellnodesinfobloxnetwork) | `dell.nodes.Root` | 14 |
| [`dell.nodes.infoblox.NetworkDiscovery`](#dellnodesinfobloxnetworkdiscovery) | `dell.nodes.Root` | 15 |
| [`dell.nodes.infoblox.ExtensibleAttribute`](#dellnodesinfobloxextensibleattribute) | `dell.nodes.Root` | 14 |
| [`dell.nodes.infoblox.NetworkExtensibleAttribute`](#dellnodesinfobloxnetworkextensibleattribute) | `dell.nodes.Root` | 14 |

### `dell.nodes.infoblox.Connection`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |

### `dell.nodes.infoblox.IPAllocation`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts on transient network failures. After exhaustion the operation raises NonRecoverableError. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `ipam_network` | `string` | yes |  | CIDR network to allocate from, e.g. '192.0.2.10/24'. Must exist as an Infoblox network object. |
| `gateway` | `string` | no | `""` | IPv4 address of the gateway/router for the network. When provided, this address is excluded from the next-available IP pool to avoid allocating the gateway address to a host. |
| `allocation_type` | `string` | no | `dynamic` | 'dynamic' to request the next available IP from the pool; 'static' to reserve a specific IP address; 'skip' to leave IP allocation to DHCP and bypass IPAM. Allowed values: `dynamic`, `static`, `skip`. |
| `ip_address` | `string` | no | `""` | Explicit IPv4 address to allocate. Required when allocation_type is 'static'; ignored for dynamic allocation. |
| `name` | `string` | no | `""` | Hostname or DNS name to associate with the fixed address record. Optional; maps to the Infoblox fixedaddress 'name' field. |
| `comment` | `string` | no | `""` | Descriptive comment stored on the Infoblox fixed address record. Optional; maps to the Infoblox fixedaddress 'comment' field. |
| `mac_address` | `string` | no | `""` | MAC address to associate with the fixed address record, e.g. 'aa:bb:cc:dd:ee:ff'. Optional; maps to the Infoblox fixedaddress 'mac' field. Must be in colon-separated hex format (xx:xx:xx:xx:xx:xx) when provided. |

### `dell.nodes.infoblox.DNSRecord`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `hostname` | `string` | yes |  | Hostname (short) for the DNS record, e.g. 'vm-001'. Combined with 'domain' to form the FQDN. |
| `domain` | `string` | yes |  | DNS domain, e.g. 'example.com'. Combined with 'hostname' to form the fully-qualified domain name. |
| `record_type` | `string` | no | `A` | DNS record type to create. Supported values: A, AAAA, PTR, CNAME, TXT. Allowed values: `A`, `AAAA`, `PTR`, `CNAME`, `TXT`. |
| `record_value` | `string` | yes |  | Value for the DNS record. For A/AAAA/PTR: an IP address. For CNAME: the canonical (target) hostname. For TXT: the text string value. |
| `comment` | `string` | no | `""` | Optional descriptive comment stored on the DNS record. |
| `view` | `string` | no | `default` | Infoblox DNS view name. Defaults to 'default'. |

### `dell.nodes.infoblox.NamingPolicy`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | no | `""` | Infoblox server URL - required only when check_conflict is true. |
| `infoblox_credentials` | *(untyped)* | no | `{}` | Infoblox credentials - required only when check_conflict is true. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `hostname` | `string` | yes |  | Hostname to validate against the naming policy. |
| `domain` | `string` | no | `""` | DNS domain - used for conflict detection when check_conflict is true. |
| `naming_pattern` | `string` | no | `""` | Regex pattern the hostname must fully match. Example: '^[a-z]{2,4}-[a-z0-9]{3,10}$'. Leave empty to skip pattern validation. |
| `max_length` | `integer` | no | `63` | Maximum allowed hostname length. Set to 0 to skip length validation. |
| `check_conflict` | `boolean` | no | `false` | When true, queries Infoblox for an existing A record for the FQDN before allowing DNS creation. Requires infoblox_server and infoblox_credentials to be set. |
| `max_retries` | `integer` | no | `3` | Maximum number of internal retry attempts for transient errors. **Note:** Not used by the NamingPolicy code. |

### `dell.nodes.infoblox.DHCPOption`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `dhcp_network` | `string` | yes |  | CIDR network to apply DHCP options to, e.g. '192.0.2.10/24'. The network must already exist as an Infoblox network object. |
| `gateway` | `string` | no | `""` | Default gateway IP address to set for the network scope. Leave empty to omit from the DHCP option set. |
| `lease_time` | `integer` | no | `86400` | DHCP lease time in seconds. Set to 0 to omit from the option set. |
| `option_sets` | `list` | no | `[]` | List of DHCP option dicts to apply to the network scope. Each entry should include: name, num, value, use_option (bool). Example: [{name: domain-name-servers, num: 6, value: "8.8.8.8", use_option: true}] |

### `dell.nodes.infoblox.Network`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | [`dell.datatypes.infoblox.Credentials`](#delldatatypesinfobloxcredentials) | no |  | Infoblox credentials resolved via get_secret in the blueprint. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `network` | `string` | yes |  | IPv4 CIDR of the network object to create, e.g. '192.0.2.10/24'. |
| `network_view` | `string` | no | `default` | Infoblox network view name. |
| `comment` | `string` | no | `""` | Optional comment stored on the network object. |

### `dell.nodes.infoblox.NetworkDiscovery`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `network_view` | `string` | no | `default` | Infoblox network view to query. Leave empty to query all views. |
| `vsphere_network_name` | `string` | no | `""` | vSphere network name to look up in Infoblox extensible attributes. Used by lookup_by_vsphere_name operation to find matching CIDR blocks. |
| `network_cidr` | `string` | no | `""` | IPv4 CIDR to look up directly in Infoblox (e.g., '192.0.2.10/24'). Used by lookup_by_cidr operation when you already know the CIDR and need to retrieve gateway and other network details. |
| `user_context` | `dict` | no | `{}` | User context for network filtering (username/tenant). Auto-populated by DAP during blueprint execution. Used for Phase 2 user-context filtering. **Note:** Accepted, but has no effect in this release. Lookup results are not filtered by user or tenant. |

### `dell.nodes.infoblox.ExtensibleAttribute`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `attribute_name` | `string` | yes |  | Name of the extensible attribute to create (e.g., 'vsphere_network_name'). |
| `attribute_type` | `string` | no | `STRING` | Data type of the attribute: STRING, INTEGER, EMAIL, URL, DATE. Note: LIST type is not supported as it requires additional configuration for list values. Only basic attribute configuration is currently supported. Default is 'STRING'. Allowed values: `STRING`, `INTEGER`, `EMAIL`, `URL`, `DATE`. |
| `attribute_comment` | `string` | no | `""` | Description/comment for the attribute. |

### `dell.nodes.infoblox.NetworkExtensibleAttribute`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `infoblox_server` | `string` | yes |  | URL of the Infoblox Grid Manager or Member, e.g. https://infoblox.example.com. Must include the scheme. |
| `infoblox_credentials` | *(untyped)* | yes |  | Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}. |
| `infoblox_certificate_credentials` | *(untyped)* | no | `{}` | Client certificate credentials resolved via get_secret in the blueprint, as {cert, private_key}. Used instead of infoblox_credentials when use_certificate is true. |
| `use_certificate` | `boolean` | no | `false` | Select certificate authentication without setting authentication_method. When true, credentials are read from infoblox_certificate_credentials. Takes precedence over authentication_method. |
| `authentication_method` | `string` | no | `basic` | Authentication method - 'basic' or 'certificate'. Allowed values: `basic`, `certificate`. |
| `connection_timeout` | `integer` | no | `30` | Connection timeout in seconds. |
| `wapi_version` | `string` | no | `2.12` | Infoblox WAPI version to use. |
| `verify_ssl` | `boolean` | no | `false` | Verify Infoblox server SSL certificate. Set false for self-signed certs. **Note:** When certificate_data is empty the plugin forces verify_ssl to false, whatever you set here. To verify TLS, supply certificate_data. |
| `certificate_data` | `string` | no | `""` | PEM-encoded CA certificate used to verify the Infoblox server. Optional - when set it is used as the trust store instead of the system CAs, so verification can be enabled against a grid using its own CA. When empty, verification follows verify_ssl. In blueprints, resolve it with get_secret. |
| `sensitive_keys` | `list` | no | `["infoblox_credentials", "infoblox_certificate_credentials", "certificate_data"]` | Property paths holding secret material. Listed so the orchestrator masks them in logs and stored deployment state. |
| `max_retries` | `integer` | no | `3` | Number of retry attempts for transient failures. **Note:** Network lookups raise retries directly, so this cap does not apply to them. |
| `network_cidr` | `string` | yes |  | CIDR of the network to add extensible attributes to, e.g. '192.0.2.10/21'. The network must already exist in Infoblox. |
| `network_view` | `string` | no | `default` | Network view containing the network. |
| `extattrs` | `dict` | no | `{}` | Extensible attributes to add to the network. Format: {'attribute_name': {'value': 'attribute_value'}}. These are merged with existing attributes on the network. **Note:** Bare values ({name: value}) are also accepted. An empty map is a no-op. |

## Data types

### `dell.datatypes.infoblox.Credentials`

Infoblox credentials resolved via get_secret in the blueprint. For basic auth: {username, password}. For cert auth: {cert, private_key}.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `username` | `string` | no | `""` | Username for basic authentication. |
| `password` | `string` | no | `""` | Password for basic authentication. |
| `cert` | `string` | no | `""` | Client certificate PEM for certificate authentication. |
| `private_key` | `string` | no | `""` | Private key PEM for certificate authentication. |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- Example CIDRs shown above as `192.0.2.10/24` or `192.0.2.10/21` were rewritten from private example addresses during publishing. A CIDR must be a network address, for example `192.0.2.0/24`.
