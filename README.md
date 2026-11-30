# Splunk ES (Custom) n8n node

This package is a standalone n8n community node. It does not modify or replace the
built-in Splunk node.

- Node type: `n8n-nodes-splunk-es-custom.splunkEsCustom`
- Node display name: `Splunk ES (Custom)`
- Credential type: `splunkEsApi`
- Credential display name: `Splunk ES Custom API`

The built-in node keeps its own type `n8n-nodes-base.splunk` and credential
`splunkApi`. Both nodes can run in the same n8n instance.

## Operations

The node has one resource, Enterprise Security, with 12 operations:

- Get Current User
- Get Finding
- Get Many Findings
- Get Many Investigations
- Create Investigation
- Update
- Set Disposition
- Assign
- Add Note
- Get Many Notes
- Add Findings to Investigation
- Get History

ES writes never retry. A retry can duplicate a note or an investigation after an
ambiguous timeout.

Use the full finding `event_id`, including `@@notable@@time<epoch>`. Do not strip the
suffix to a bare GUID. Investigation IDs are GUIDs and pass through unchanged.

## Build

The `dist` folder in this package is already built. To rebuild it:

```bash
cd n8n-nodes-splunk-es-custom
npm run build
```

The build needs TypeScript and `n8n-workflow` types. In this workspace,
`node_modules/n8n-workflow` points to the local n8n source package.

## Install in self-hosted n8n

Copy this package directory into the n8n community nodes folder and restart n8n.
For Docker, mount or copy the package into `/home/node/.n8n/nodes/`.

Create a credential of type `Splunk ES Custom API`:

- Auth Token: Splunk Bearer token or session key.
- Base URL: `https://<splunk-host>:8089`.
- Skip TLS Verification: leave off unless explicitly needed.

The credential fields match the built-in `splunkApi` fields. The type name is
different, so the two credentials do not conflict.
