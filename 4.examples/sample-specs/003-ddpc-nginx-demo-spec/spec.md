# Nginx web server on a DDPC endpoint

## What we want
<!-- Goal -->

A virtual machine running Ubuntu 24.04 on our Dell DDPC endpoint, with the Nginx web server installed and a custom welcome page.

When it is deployed, we get the VM's address and the web page's URL. When we remove it, the service goes away cleanly.

## Where it runs
<!-- Target environment -->

| | |
|---|---|
| Orchestrator | `<orchestrator name>` |
| Endpoint | `<endpoint service tag>` |
| Datastore | `<datastore path>` (the capital letters matter) |
| Network | `<network segment>` (a bridge network that hands out addresses automatically) |
| Operating system image | `<image secret name>` (a stored secret that says where the image is) |
| VM password | `<password secret name>` (a stored secret, the password in plain text) |
| Operating system type | `UBUNTU24.04` |

## What we can choose
<!-- Inputs -->

The VM name, the number of CPUs, the memory, the disk size, the user name and the welcome page text. By default: 2 CPUs, 4 GB of memory, a 40 GB disk, and a user called `edgeuser`.

## What it must do
<!-- Functional requirements -->

- Register the Ubuntu image and create the VM from it.
- Give the VM a user with a password login, and a network connection.
- Wait for the VM's address and publish it.
- Install Nginx, start it, and serve the custom page.
- Return the VM address, the web page URL, the VM name and the user name.
- When removed, take away Nginx, the VM and the image. Do not hang if the VM cannot be reached.
- If the VM never gets an address, stop with a clear message.

## How we will know it works
<!-- Acceptance criteria -->

- The blueprint passes the platform's checks with no errors or warnings.
- The platform accepts it and shows it as ready.
- The image is registered.
- The VM starts and gets an address.
- Nginx is installed.
- The address and the URL are returned.
- The page answers in a browser.
- Removing it works, and the page stops answering.
- Every result comes with evidence.

## Not included
<!-- Out of scope -->

Fixed IP addresses, NAT networks, several network cards or disks, TLS, high availability, and any web server settings beyond the welcome page.
