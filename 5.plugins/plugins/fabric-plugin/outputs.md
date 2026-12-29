---
title: "Fabric Plugin: Outputs"
---


# Fabric Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **3.4.5.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Runtime properties found in code

_The static scan found no runtime properties beyond those declared above. It cannot detect names set from variables or constants._
