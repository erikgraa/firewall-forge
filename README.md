<div align="center">

<img src="public/icon.svg" alt="Firewall Forge icon" width="120" />

# 🔥 Firewall Forge

[![GitHub release](https://img.shields.io/github/v/release/erikgraa/firewall-forge?label=release)](https://github.com/erikgraa/firewall-forge/releases)

**Define your firewall rules once — forge config for every platform.** 🛡️

A static TypeScript + React app. Everything runs in your browser, nothing is sent anywhere. 🔒

🌐 [firewallforge.graa.dev](https://firewallforge.graa.dev)

</div>

> ⚠️ **Community-driven, unofficial tool.** Firewall Forge is an independent open-source project and is **not affiliated with, endorsed by, or supported by any vendor**. All product names and trademarks (VMware, NSX, Broadcom, Microsoft, Azure, Cisco, Palo Alto Networks, Red Hat and others) belong to their respective owners and are used for identification only. Output is provided as is, without warranty.

## 🎯 Targets

| | Target | Output |
| --- | --- | --- |
| ☁️ | NSX DFW | Terraform (`vmware/nsxt`) or PowerShell (`VMware.Sdk.Nsx.Policy` module, or the Policy REST API via `Invoke-RestMethod`); selectable DFW category (Emergency, Infrastructure, Environment, Application); optionally project-scoped (`nsxt_policy_project` data source + `context` block, project-scoped cmdlet / API path) |
| 🪟 | Windows Server SDN ACL | PowerShell (Network Controller cmdlets) |
| 🔥 | Azure Firewall (policy) | Terraform (`azurerm_firewall_policy_rule_collection_group`), Bicep, PowerShell (Az.Network), or Azure CLI (REST); network rules |
| 🔷 | Azure Local NSG | `az stack-hci-vm network nsg` commands, or Bicep (`Microsoft.AzureStackHCI/networkSecurityGroups`) |
| 🧱 | Windows Defender Firewall | `New-NetFirewallRule` |
| 🐧 | firewalld (RHEL / Fedora) | `firewall-cmd` rich rules and policies, or Ansible (`ansible.posix.firewalld`) |
| 🌐 | Cisco ACL | IOS extended access lists, Ansible (`cisco.ios.ios_acls`) or Terraform (`CiscoDevNet/iosxe`, IOS XE only) |
| 🐧 | nftables | `nft -f` ruleset (`table inet`), or Ansible |
| 🐧 | iptables (legacy) | `iptables -A` commands, or Ansible (`ansible.builtin.iptables`) |
| 🛡️ | Cisco FMC (Firepower) | Terraform (`CiscoDevNet/fmc` 2.x: `fmc_access_control_policy`) |
| 🔥 | Palo Alto (PAN-OS) | Terraform (`PaloAltoNetworks/panos` 2.x: `panos_security_policy`; or 1.x: `panos_security_rule_group`) or Ansible (`paloaltonetworks.panos`) |
| 📡 | MikroTik RouterOS 7.x | Native append-only `.rsc` or Terraform-managed IPv4 filter rules (`input` / `forward` / `output`); no NAT or browser-to-router connectivity |

## ✨ Features

- 🌗 Light / dark mode toggle (follows your system by default, remembered per browser), with a matching icon for each
- 📂 Collapsible Policy workspace and Generated output, both expanded by default; collapsing preserves rules and the selected workspace tab
- 🧩 Platforms with switchable output formats (e.g. NSX: Terraform / PowerShell, Azure Local: az CLI / Bicep, Linux: native / Ansible)
- 🎨 Distinct Import / Export / Clear all action colors and decorative icons, neutral Rules / Topology view tabs, and format-specific output colors with selection checkmarks and keyboard focus states in both themes. Equal-sized product buttons sit in a separate labeled box. Action selectors use green ALLOW, red DROP and amber REJECT; native dropdown menus may retain operating-system styling
- 📝 Linked **Rules / Topology** tabs: inline rule editing, enable/disable, reorder, duplicate and delete, plus a live SVG rule-intent map with a shared editor, search, chain filters and disabled-rule visibility
- 📚 Well-known endpoints (Any, Internet, RFC1918, public DNS) and services (HTTP(S), SSH, RDP, DNS, LDAP, SMB, WinRM, SQL and more)
- 🎛️ Extra columns that change with the selected target (priority, logging, zone, profile, applied-to scope and so on); firewalld rules can be permanent or runtime-only, per rule
- 🕒 Optional recurring UTC schedules for iptables Shell, with live output and overnight intervals
- ✅ Validation: duplicate or empty names, invalid ports and CIDRs, allow any-any, shadowed rules
- 📥 Import / export as CSV or JSON (switchable). JSON is lossless; CSV is spreadsheet-friendly and its columns follow the selected target (e.g. NSX adds scope / logging / notes, Azure Local adds priority), with a built-in template, 📋 copy and 💾 download of the generated output
- 🧰 New workspaces start empty, with configurable **SSH server**, **Web server** and **DNS server** starter templates. Templates append rules without replacing existing work; saved configurations are preserved
- 🗂️ Rules are saved in your browser's local storage
- 🔗 Share link: the whole rule set is compressed into the URL hash (nothing is uploaded)
- ⚠️ Per-target warnings, e.g. no reject on Windows/Cisco, Windows block-before-allow, default-accept chains

## 🧰 Starter templates

A new browser workspace starts with no rules; existing saved rules and shared configurations still load normally. Each icon-labelled **Starter templates** button adds its rules immediately, without a separate address form: **SSH** adds one TCP 22 rule, **Web** one HTTPS TCP 443 rule, and **DNS** two rules for UDP and TCP 53. All starters are **disabled**, with editable `Any` source/destination defaults. Set the intended client/server addresses in the normal rule editor and enable each rule only after review. No HTTP rule is silently added; use the editor or Add rule if HTTP is required.

Each application creates fresh IDs and unique names and inserts rules in recipe order at the end of Unsectioned, before later named sections if present, without changing existing rules. Templates can be used repeatedly, or you can add/import rules manually. The addition notice disappears when you change a source or destination on one of the newly added starters in the table or Topology. Disabled starters remain disabled in saved/exported/shared configurations and do not emit active firewall rules. CSV exports include a trailing `enabled` column; imports without it retain the legacy enabled-by-default behavior, including older headerless target-specific rows.

These are inbound **allow-rule starters**, not complete hardening policies. They do not add default-deny, NAT, established/related or return-traffic rules. Review addresses, evaluation order, priorities, zones, scope and the target's defaults before enabling/applying. For MikroTik, starters use `forward` for traffic through the router; change Chain to `input` for services on the router or `output` for router-originated traffic when appropriate. Templates do not restrict the editor's existing address capabilities. Empty workspaces show an output placeholder with Copy and Download disabled, rather than generating an empty firewall configuration.

## iptables schedule demo

Run `npm ci` and `npm run dev`, open the local address printed by Vite, select **iptables** and **Shell**, and add a rule. Scheduling is off by default: enable **Schedule** for that rule, then enter both **Start (UTC)** and **End (UTC)**; output updates as you edit. Optionally enter comma-separated starting weekdays such as `Mon,Tue,Wed,Thu,Fri`; leave days blank for every day. Times are UTC, start inclusive and end exclusive. An end earlier than the start crosses midnight: `Sun` 23:00–01:00 includes early Monday. Equal times are invalid. Turning the switch off removes the time restriction while preserving the fields for later.

The generator converts the exclusive end to the previous second for iptables' inclusive `--timestop` and uses `--contiguous` for overnight matches. Both the LOG and verdict rules receive the time match. The target needs an iptables/kernel time match supporting these options; syntax was reviewed against the iptables 1.8.13 time-match manual, not a live firewall. The documented default date range ends on 2038-01-19; verify the installed version's behavior. Existing rules earlier in the chain, connection tracking, default policies and persistence can affect actual traffic; scheduling does not remove existing rules or terminate connections.

Schedules and their on/off state are preserved in local workspace storage, JSON, share links and header-based CSV (exports add schedule columns only when needed). Other targets and iptables Ansible block generation and Copy/Download while any schedule is enabled, even on a disabled rule. Schedule controls remain visible after switching targets so they can be switched off or edited. The Ansible module does not expose the time options; use iptables Shell or configure schedules manually outside this demo.

## Disabled rules in generated output

Disabled rules are retained with a **native disabled state** in Windows PowerShell (`-Enabled False`, a text enum—not `$false`), NSX Terraform/REST/SDK (`disabled`), PAN-OS Terraform 1.x/2.x and Ansible (`disabled`), FMC Terraform (`enabled = false`), and MikroTik `.rsc`/Terraform (`disabled=yes` / `disabled = true`). Their matchers, ordering, service dependencies and generated identities remain present, including disabled-only Windows and NSX sections. Enabling a managed rule changes its native state rather than removing/recreating it solely because of the toggle.

Other output formats still omit disabled rules and show a warning both in the preview and copied/downloaded code. **Ansible exception:** for firewalld, iptables, nftables and Cisco ACL, when every supplied rule is disabled, generated output is truly blank and Copy/Download are disabled; the UI omission warning remains. Mixed enabled/disabled inputs still include the warning in generated code. PAN-OS Ansible retains its native disabled rules. Blank output does not change or disable deployed rules. There is no generic Ansible/Terraform disable switch: omission can delete previously managed rules when replacing a policy or applying Terraform, and does **not** disable an existing append-only rule. We do not substitute `count = 0`, removal tasks or commented-out rules for a real disabled state. Saved/exported/shared rule data always retains the rules and their enabled state.

**Review existing deployments:** Windows `New-NetFirewallRule` and RouterOS `.rsc` still create/append rules; a newly generated disabled rule does not disable an earlier deployed copy. Update/disable those existing objects separately. Managed Terraform, NSX policy updates and PAN-OS Ansible can update their corresponding managed objects, subject to their existing identity and ownership rules. Policies containing retained disabled rules block generation/Copy/Download on validation errors instead of emitting a partial policy; blocked Terraform output includes an impossible version guard against accidental deletion. RouterOS validates every emitted rule, enabled or disabled. Native state fields were checked against the references and versions in [docs/SOURCES.md](docs/SOURCES.md); this is not live firewall verification.

## 🗂️ Experimental rule sections

**Flat list remains the default.** The experimental-sections warning appears only in **Sections** view, beneath the organization controls. Switch to **Sections** to create named collapsible sections alongside permanent **Unsectioned**. Drag a rule onto a section or use its Move menu to change its actual evaluation position. Within a section's contiguous run, drag above/below another rule or use the local up/down controls; disabled rules retain their positions and section boundaries are protected. Global position numbers show the underlying rule order, not an effective-policy simulation. Flat list keeps whole-list ordering controls.

Add rule sits at the bottom of Flat list, in each section footer, and below the Topology workspace. Templates, CSV / legacy rule-only JSON imports and duplication enter the end of Unsectioned, which can precede later named sections. Section-local Add rule appends directly to that section's evaluation position. No presentation-only sorting is performed.

**Section labels, membership, stable section IDs and the separate-policy output selection persist** in browser-local workspace storage (`fwgen.v3`), JSON exports (format version 2) and share links (`s=2.`). Reloads and roundtrips retain the exact rule array order, including disabled rules and noncontiguous section runs; empty named sections are retained. JSON/share imports regenerate rule IDs, so section membership is stored by original rule position rather than by transient rule ID. Flat / Sections view and collapsed-section preferences are not saved; Flat remains the default.

Existing `fwgen.v2` local workspaces, version 1 JSON and version 1 share links remain readable. These older formats never stored sections: their rules return to Unsectioned with single-policy NSX output. Malformed section metadata retains valid portions, makes affected rules Unsectioned and disables the restored separate-policy layout with a review warning, without sorting rules. Stale/deleted rule references are removed. Unreadable or unsupported saved workspace versions are not overwritten automatically; export new work before reviewing or clearing browser storage.

**CSV remains rule-only.** It preserves the rule fields and their row order, but not section names, membership or NSX layout. The UI discloses this loss when exporting a sectioned workspace and in the CSV import dialog. Imported CSV rules enter Unsectioned without deleting existing sections; use JSON or share links for section-aware roundtrips.

Section-bearing JSON restores section and target/policy settings into an empty rules workspace. In a nonempty workspace it appends the incoming rules as an intact block, retaining existing target/policy/layout settings. Different section IDs remain distinct even with identical labels. Overlapping section IDs reject the import without adding rules, rather than silently merge or change generated policy identities; clear the workspace first or open a share link to replace it. Share-link replacement asks for confirmation when saved rules or section metadata would be replaced. Retain the reviewed generated artifact when reproducing a deployment.

For **NSX Terraform, REST PowerShell and SDK PowerShell**, optionally enable **one policy per section**. Enabled and disabled rules are emitted in contiguous section order with unique policy and rule sequence numbers. Separate, repeated runs of the same section block this mode rather than silently sorting rules. Disabled-only sections retain policies with disabled rules; genuinely empty sections do not emit policies. Rule actions, matchers, direction, scope, logging, category and project context are retained. Review placement against existing NSX policies: sequence numbers are unique within this output, not reserved globally, and updates are not atomic across policies. Switching modes or using older / CSV data without section metadata changes generated resource identities; review Terraform plans for recreation/deletion, and manage obsolete REST/SDK policy objects manually. No catch-all deny is inserted.

For **Windows PowerShell**, section names appear as comments with spacing between sections, while adjacent commands within a section have no blank line between them. Sections do not change Windows' block-before-allow evaluation or create separate Windows policy objects. Other target formats retain their existing generators and use actual rule order where supported.

NSX policy/rule ordering and project/category fields were checked against [NSXT provider 3.12.0 documentation](https://github.com/vmware/terraform-provider-nsxt/blob/v3.12.0/docs/resources/policy_security_policy.md); the provider remains constrained to 3.x. Windows commands retain [`New-NetFirewallRule`](https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netfirewallrule?view=windowsserver2025-ps) semantics. Behavioral tests cover grouping and escaping; PowerShell syntax checks are separate from live verification. No live NSX deployment, grouped Terraform apply or Windows firewall application has been performed. Default-deny controls and target-aware fallback generation are deliberately not part of this change.

## 🗺️ Rule-intent topology

Switch between **Rules** and **Topology** in the collapsible Policy workspace. Both views edit the same saved rule set; table selection, imports, duplication, reordering and deletion are reflected in the diagram and generated output. Select a route or rule to edit its matchers, service, action and target-specific fields, or use **Open in Rules** to focus its table row. Search by name or address matcher, and optionally show disabled rules. Tabs support arrow keys/Home/End; routes support Enter/Space selection. Narrow screens stack the inspector and allow horizontal scrolling of the diagram.

The SVG shows **configured rule intent**, not discovered devices, live traffic, an effective-policy simulation or guaranteed reachability. Nodes are address matchers, including grouped presets and lists—not individual devices or generated resource counts. Route numbers preserve table order but do not simulate target evaluation. DROP/REJECT destination links are dashed matcher associations without delivery arrows; disabled routes have no arrows. Invalid matchers, services, ports and duplicate names are excluded with editable diagnostics rather than replaced with Any. Shared target warnings and generation guards still apply.

Only MikroTik native and Terraform output show `input` / `forward` / `output` lanes, using the same Auto/explicit-chain mapping as the generators. Other platforms use a generic policy context: scope, zones, priorities, inherited rules and platform defaults must be reviewed in the target-specific fields and warnings. No default deny, established/related or return-traffic rules are added. The Mermaid/zone-view and diagram-export roadmap remains a separate follow-up.

## 🔥 Azure Firewall script outputs

Select **Azure Firewall → PowerShell (Az.Network)** or **Azure CLI (REST)** and download `azure-firewall.ps1` or `azure-firewall.sh`. Both generate **network rules only** for one named rule collection group in an **existing Firewall Policy**. They do not create a firewall/policy, attach a policy, configure routing/DNS/diagnostics, or connect from the browser.

**Review first:** run `./azure-firewall.ps1` in PowerShell or `bash azure-firewall.sh` in Bash. Without explicit apply consent, PowerShell prints the native rule/collection construction code and group name/priority locally; CLI prints the ARM JSON. Neither makes Azure calls or requires a module/login for review. PowerShell uses splatted hashtables, arrays and native Az.Network objects, with no embedded JSON or JSON conversion. Empty/all-disabled policies generate no create/update operation. Invalid mappings block generation and Copy/Download. Credentials, sign-in and execution belong outside the browser.

**Applying replaces the entire named group**, including any existing application/DNAT collections in it; it does not merge or append. Back up that group and choose a dedicated group name. Repeated application converges that group's contents; other groups/policy settings remain untouched. There is no concurrent-edit protection: coordinate ownership. This same group may be Terraform/Bicep-managed—do not manage it simultaneously through multiple tools. The policy/ACL name field determines the sanitized group name; collection names include index/action. Existing Terraform/Bicep output now uses valid unique collection names instead of `--`, so review deployment diffs before applying.

- **PowerShell:** emitted native cmdlet parameters are checked with **Az.Network 7.14.0**; the script requires at least that version. Sign in and select your subscription separately, then run `./azure-firewall.ps1 -SubscriptionId '<uuid>' -ResourceGroupName '<rg>' -FirewallPolicyName '<policy>' -Apply`. It checks the current context and asks for replacement confirmation; `-WhatIf` stops before Azure access. `-GroupPriority 1000` is configurable from 100–65000. The reviewed group cmdlet uses CreateOrUpdate; its serialization replaces apostrophes, so Notes containing apostrophes are blocked for PowerShell—use CLI to preserve them. Check installed module behavior when upgrading.
- **CLI:** uses **core `az rest`**, checked with **Azure CLI 2.91.0**, and ARM API **2024-05-01** (same as Bicep); no preview `azure-firewall` extension is needed. Sign in separately with `az login`, set `AZURE_SUBSCRIPTION_ID`, `AZURE_RESOURCE_GROUP`, and `AZURE_FIREWALL_POLICY`, then run `bash azure-firewall.sh --apply`. Uses the CLI's configured ARM cloud endpoint; resource path inputs are restricted to ASCII safe names. Group priority is 1000 in the reviewable JSON; edit it deliberately if needed. PUT may return while provisioning: independently verify the group's `provisioningState` is `Succeeded` before relying on it.

List order produces consecutive same-action collections at priorities 1000, 1100, etc. (lower first); DROP maps to Deny and ALLOW to Allow. REJECT, explicit per-rule priority/logging, foreign-target fields, IPv6, IP/named groups, service tags, wildcard FQDNs, and ICMP/ANY with port restrictions are blocked rather than silently changed. Supports IPv4/CIDR, endpoint presets, Any/`*`, TCP/UDP ports/ranges, and exact destination FQDNs. IP and FQDN destinations cannot coexist in one network rule; use separate same-action rules. FQDN network rules require policy DNS proxy (checked before apply) and match resolved IPs, **not** HTTP host/SNI. Direction is informational source→destination matching; TCP/UDP return traffic is stateful. Parent policies/earlier groups may win; DNAT precedes network rules, which precede application rules. Group priorities must not conflict with existing groups; no live policy inventory is available in the browser.

Official references, local checks and remaining live-deployment gaps are recorded in [docs/SOURCES.md](docs/SOURCES.md). These outputs have **not been validated on a live Azure firewall**.

## 📡 MikroTik RouterOS

Generate native **RouterOS 7.x IPv4 filter** commands as `mikrotik-firewall.rsc`, entirely in the browser. Firewall Forge does not connect to routers. There is no NAT, IPv6, raw/mangle, custom-chain, interface/interface-list, connection-state or Ansible support, and no reverse `.rsc` import. Terraform is available as a separate output format with managed-rule lifecycle and ordering, described below.

- **Chain:** `Auto` maps Inbound to `input` (traffic **to the router**) and Outbound to `output` (traffic **from the router**). Select `forward` for traffic **through the router**. Explicit chains override Direction; the saved Direction is retained but its control is disabled.
- **Matchers:** literal IPv4 hosts/CIDRs (prefix 0–32), comma-separated address lists, Any (`*`), RFC1918 and public-DNS presets. Lists expand source × destination, preserving table/list order. `Internet`, IPv6, names/groups, empty list entries and malformed addresses block generation; they are never substituted with Any.
- **Actions and services:** ALLOW → `accept`, DROP → `drop`, REJECT → `reject reject-with=icmp-admin-prohibited`. TCP/UDP use destination ports and ascending ranges (0–65535); empty ports mean all ports. ICMP and ANY require empty ports. Names/notes become escaped comments; logging uses `log=yes` with the rule name as an escaped log prefix. The policy name is a descriptive label, not a RouterOS policy object. Logging destinations are not configured.
- **Unsupported inherited fields:** program, profile, scope, zones and runtime-only permanence block generation rather than broadening a rule. Clear these fields in the relevant target's editor or a JSON export before reimporting. RouterOS rules persist normally. Shared Priority is not applied: RouterOS `priority` matches packet priority, not evaluation order; table order controls the generated sequence.
- **Imports:** select MikroTik before importing CSV or a bare JSON array. Invalid JSON field types/enums are rejected, and invalid CSV actions, directions, protocols or conflicting service ports remain errors rather than being replaced by permissive defaults. JSON exports retain every rule field and Chain; older files without Chain default to Auto.
- **Append-only, not idempotent:** only `/ip firewall filter add` commands are emitted. Nothing existing is removed, reset or reordered. Reimporting creates duplicates. Earlier router rules can make the appended rules unreachable. Any rule error, including errors in retained disabled rules, blocks the entire configuration, including direct generator calls. Disabled rules are appended with `disabled=yes`; they do not disable existing copies.

**Review before applying:** filter chains accept packets when no rule matches. No catch-all deny, established/related accepts, FastTrack or return-traffic rules are inserted. Existing established/related accepts and FastTrack can bypass later deny rules; bridge filtering and hardware offload also affect which traffic reaches the IP firewall. Review the router's current rules and packet flow, and protect management access. These outputs are not a complete router-hardening template.

Download the ordinary `.rsc` file, review it, and upload it using your own router-management tools. **Do not rename it `.auto.rsc`**: that suffix can trigger automatic execution on upload. On RouterOS releases supporting import dry-run, check syntax without applying changes:

```routeros
/import file-name=mikrotik-firewall.rsc verbose=yes dry-run=yes
```

The minimum 7.x minor version supporting this check is not confirmed; inspect `/import` help on your device. After review and with an appropriate backup/recovery path, apply manually:

```routeros
/import file-name=mikrotik-firewall.rsc
```

Imports are not atomic: a device-side failure can leave earlier commands applied. Safe Mode can help with recovery, but its finite history can be exhausted by large imports; it is not a substitute for console access and a backup. Syntax/semantics were checked against the [current official filter CLI reference](https://manual.mikrotik.com/docs/cli-reference/ip/firewall/filter/) and [scripting documentation](https://manual.mikrotik.com/docs/developer-guides/scripting/), and covered by behavioral tests. **No RouterOS native parser, import dry-run or live firewall test has been performed**, and compatibility with every 7.x minor release is not guaranteed. See [configuration management](https://manual.mikrotik.com/docs/getting-started/configuration-management/) for import and Safe Mode details.

### Terraform-managed filters

Choose **MikroTik RouterOS → Terraform** to download `mikrotik-firewall.tf`. This uses the community-maintained [`terraform-routeros/routeros`](https://registry.terraform.io/providers/terraform-routeros/routeros/latest) provider, constrained to `~> 1.99` by `src/providers.json`; provider **1.99.1** was checked. It is not a MikroTik-official provider. The shared IPv4 validation, chain, matcher and action limitations above apply to both formats.

- **Lifecycle differs from `.rsc`:** Terraform creates and updates its managed `routeros_ip_firewall_filter` resources. Disabling a table rule retains its managed resource with `disabled = true`, preserving its identity and position. Removing a table rule removes it from configuration and can **delete it on apply**. An empty configuration can delete every previously managed rule; an all-disabled table instead retains disabled resources. Keep one configuration and state per router/rule set, and review the plan before applying; do not manage the same rules simultaneously through another state or repeated `.rsc` imports.
- **Ordering:** `routeros_move_items` references the managed filters in table/expansion order when there are at least two filters. Creation dependencies serialize initial additions; updates and moves are **not atomic**. This does not manage the whole rulebase or guarantee placement relative to existing/unmanaged rules, contiguity after external edits, or uninterrupted packet behavior during changes. Inspect the live order and keep management/recovery access before applying.
- **Resource identity:** addresses use the rule name plus source/destination expansion indices, remaining stable when table rows move. Renaming a rule recreates its resources; edits to an address list change the matchers associated with its indexed expansions. The policy name is descriptive only, not a separate namespace. Plan review is essential.
- **Invalid output is deliberately unapplyable:** errors in enabled or disabled rules disable Copy/Download and emit diagnostics plus an impossible `required_version = "< 0.0.0"` constraint. This prevents an invalid, otherwise empty configuration from destroying rules already in state. Fix the rules and regenerate; do not remove the guard to apply an invalid file.

Enable [RouterOS 7 REST over `www-ssl`](https://manual.mikrotik.com/docs/developer-guides/rest-api/) with a trusted certificate using your own management tools; the generator does not configure the service or upload anything. Restrict access and use an appropriately permissioned account. Supply `routeros_hosturl` (an `https://` base URL), `routeros_username` and sensitive `routeros_password` through Terraform's `TF_VAR_` environment variables or a secured, untracked variable file **outside the browser**. Certificate verification is enabled (`insecure = false`). For a private CA, the provider supports `ROS_CA_CERTIFICATE` pointing to its PEM certificate file. Never put credentials in Firewall Forge, share links or Git. Protect Terraform state, saved plans and local variable files; `sensitive` does not encrypt them.

On your own machine, initialize and validate the downloaded configuration, then review a plan before deciding whether to apply:

```sh
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Local checks with **Terraform 1.16.6 / RouterOS provider 1.99.1** passed formatting and provider-backed validation for sample, template/Unicode escaping, mixed matcher expansion, single-filter and empty configurations; the blocked-output version guard was also checked. Provider schema inspection confirmed the emitted filter, move and connection fields. **No Terraform plan/apply, live router connection, or live rule-order/packet-behavior test has been performed.**

## 🛠️ Develop

```sh
npm install
npm run dev     # 🚀 dev server
npm test        # 🧪 vitest: generator snapshots and unit tests
npm run build   # 📦 type-check and production build
npm run check-sources      # 🔎 refresh the reviewable source release inventory
npm run update-providers   # 🔄 propose provider constraints locally; review and validate before committing
```

Pushes to `main` deploy to GitHub Pages via `.github/workflows/pages.yml`. 🚢

The production hostname is `firewallforge.graa.dev`. For a hostname change, an administrator must verify domain ownership and set **Settings → Pages → Custom domain** to that hostname, with its DNS `CNAME` pointing to `erikgraa.github.io` (not a repository path). Wait for DNS validation and a certificate covering the new hostname, then enable or confirm **Enforce HTTPS** and check the deployed page and social image over HTTPS. This repository uses a custom Actions deployment: GitHub Pages ignores the artifact's `CNAME` for domain configuration, so editing `public/CNAME` does **not** update live Pages settings or provision a certificate. See [GitHub's custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). A DNS alias for a previous hostname does not provide an HTTP redirect or certificate coverage; preserving old links requires separately managed HTTPS and redirects.

### Social link previews

`index.html` includes static description, canonical, Open Graph and Twitter-card metadata so Discord and similar crawlers do not need to run React. The generic 1200 × 630 PNG at `public/social-preview.png` uses the existing app logo, not a user's policy or screenshot. Shared-rule query/hash content is never copied into this metadata; this is not a guarantee that an unfurling service won't receive or cache the URL you paste, so avoid posting sensitive share links.

Canonical and social-image URLs match the production HTTPS hostname recorded in `public/CNAME` (`https://firewallforge.graa.dev/`). The image is copied unchanged to the build root; app assets still use Vite's relative `base: './'`. If hosting a fork at another origin or a project subpath, update the canonical, `og:url`, `og:image` and `twitter:image` URLs together, including that subpath. Crawlers must be able to fetch the initial HTML and PNG publicly without authentication.

Preview changes take effect after deployment, and Discord/other services may cache older previews or suppress embeds through user/server settings. Local HTML/image checks do not prove a live unfurl or force a cache refresh; verify the deployed URLs and a fresh paste after release.

## 📋 Changelog

See [CHANGELOG.md](CHANGELOG.md) for user-facing changes and the release checklist. The current release is **0.9.0** (release tag **v0.9.0**), adding Azure Firewall Policy PowerShell and Azure CLI outputs after **0.8.5** and the initial **0.8.0** baseline; versions 0.8.1–0.8.4 were not published. The footer displays the app version injected by Vite from `package.json` in development, tests and production; update package/lock versions together with `npm version <version> --no-git-tag-version`, rather than editing a second footer constant. Restart the dev server after a version change.

The README badge tracks the latest **published GitHub release**, not an unpublished package version or tag alone; badge caches may delay newly published releases. Before 1.0, minor releases may introduce incompatible changes; use patch releases for compatible fixes and document breaking changes/migrations explicitly. Version 0.8.0 is a project maturity baseline, not evidence of eight previous releases or complete live validation across targets. See [docs/SOURCES.md](docs/SOURCES.md) for verification gaps.

The footer version is not a unique build identifier or a guarantee of byte-identical artifacts.

## 📚 Product and tool references

See [docs/SOURCES.md](docs/SOURCES.md) for product documentation, output-tool references, version information, and known validation gaps for each supported target.

🔎 **Source monitoring:** `.github/workflows/source-monitor.yml` checks the Terraform Registry for each configured provider and the firewalld project's latest GitHub release every Monday at 06:17 UTC, or manually on `main`. It proposes changes to [release observations](docs/PROVIDER-RELEASES.md) in one reusable PR, not generator or constraint changes. GitHub Actions must be allowed to create pull requests in repository settings; branch protection still applies. `GITHUB_TOKEN`-created PRs do not normally trigger other workflows, so reviewers must run appropriate checks themselves. Source failures fail the job, appear in its summary, and leave the inventory and any existing PR unchanged. GitHub may delay scheduled runs or disable them in inactive repositories.

The monitor does not cover the other products, APIs, tools, modules or mutable documentation in [docs/SOURCES.md](docs/SOURCES.md). Release observations do not verify compatibility or live behavior. Review release notes, provider schemas and generated outputs before changing committed constraints; a major change is a manual schema migration. Pages and container builds use committed constraints. `npm run update-providers` is a local helper, not a compatibility check; update related documentation and tests before proposing its changes. Dependabot covers npm packages and GitHub Actions.

## 🗺️ Roadmap / TODO

**Discussion priority:** change preview + undo first, packet what-if testing second. Build confidence in current targets before expanding the target list. These are tracked follow-ups, not implemented features or release commitments; the default-deny project remains deferred.

- [ ] ↩️ **Change preview + undo:** highlight evaluation-order changes when dragging rules between or within sections, show affected positions before/after, and allow a move to be undone. Existing drag/drop, global position labels and accessible move controls are implemented; they are not an order-diff preview or undo history. Coordinate with the rule-set diff backlog item below.
- [ ] 🧪 **Packet what-if tester:** browser-local source/destination/protocol/port inputs with matching-rule explanations and target-specific assumptions/limitations. The existing topology is a rule-intent diagram, not packet evaluation. Do not imply complete live-firewall simulation, discovered reachability or knowledge of unmanaged rules, connection state, NAT, offload or platform defaults.
- [ ] 🔎 **Policy diagnostics:** semantic duplicate detection, overlapping-rule shadowing, overly broad allows and unreachable-rule explanations using each target's evaluation model; distinguish uncertain findings from proven ones.
  - [x] Basic duplicate-name/input validation, any-any warnings, catch-all ordering checks and target-specific warnings already exist. RouterOS catch-all analysis is chain-aware and enabled-only; Windows warns about block-before-allow.
  - [ ] Extend beyond those checks to semantic overlap/duplicates and target-aware reachability; do not present current simple catch-all checks as a complete shadowing analysis.
- [ ] 📊 **Validation matrix:** track syntax/parser, provider/module/schema and live-tested status separately for every target/output, with versions, reproducible checks, evidence and explicit gaps. Link the incremental audit and actionable findings to [#25](https://github.com/erikgraa/firewall-forge/issues/25), using [docs/SOURCES.md](docs/SOURCES.md) as the reference inventory rather than duplicating it.
  - [x] The source index records versions and gaps; native disabled-state work has PowerShell parser and selected Terraform provider validation evidence.
  - [ ] Complete the per-output matrix, including unverified CLI/module/native syntax and live-system behavior. A parser/schema check is not live verification.
- [ ] ⌨️ **Large-policy usability:** rule-list search and filters, bulk edits and dedicated keyboard navigation, while preserving actual evaluation order, section membership and visible/hidden rule context.
  - [x] Topology search, disabled-rule visibility and MikroTik chain filters already exist; move buttons/menus and normal keyboard focus are available.
  - [ ] Extend to the main rule list, multi-rule operations and efficient keyboard workflows; filtering must not silently reorder or change policy.
- [ ] 🧹 **Roadmap cleanup / acceptance review:** compare existing work with open issue criteria and track only outstanding follow-ups; do not close issues automatically.
  - [x] [Sources #27](https://github.com/erikgraa/firewall-forge/issues/27): the README-linked source index covers outputs with references or explicit gaps, version constraints and maintenance guidance. The inventory acceptance criteria appear satisfied; completing the full audit remains separate under #25.
  - [x] [Changelog #24](https://github.com/erikgraa/firewall-forge/issues/24): root changelog, README link, Unreleased section, Keep a Changelog conventions and documented SemVer release/contribution process are present, without invented historical release sections.
  - [ ] Obtain maintainer acceptance review for #27 and #24; both remain open. Keep release entries aligned with merged work and preserve any newly identified criterion gaps as concrete follow-ups.

### Existing backlog

- [x] 🐧 nftables output
- [x] 🐧 iptables output
- [ ] 😈 FreeBSD ipfw output
- [ ] 🐡 pf output (FreeBSD / OpenBSD / OPNsense / pfSense)
- [ ] ☁️ AWS security groups and Azure NSGs (Terraform)
- [x] 🔥☁️ Azure Firewall policy rule collection groups: Terraform and Bicep (network rules only)
- [x] 🔥📜 Azure Firewall PowerShell (Az.Network) and Azure CLI (REST) network-rule outputs with review-only defaults and explicit group-replacement consent — [#49](https://github.com/erikgraa/firewall-forge/issues/49); live Azure validation remains outstanding.
- [ ] 🌍 Azure Firewall application rules (FQDN / FQDN tags) and DNAT rules
- [ ] ☸️ Kubernetes mode: a separate **Firewall | Kubernetes** switch with its own rule table (pod/VM label selectors, namespaces, ingress/egress) and outputs for NetworkPolicy and AdminNetworkPolicy first, then Antrea (vSphere Kubernetes), OVN EgressFirewall (OpenShift Virtualization), Cilium and Calico; warn that NetworkPolicy is allow-only
- [x] ⚠️ Per-target warnings for unsupported options (no reject on Windows, deny-only on Cisco)
- [ ] 🔄 Reverse import from `iptables-save`, `nft list ruleset` and NSX JSON
- [x] 🔗 Shareable links (rules encoded in the URL hash)
- [ ] 🏷️ Named address groups that expand per target
- [ ] 🔍 Diff view between two rule sets
- [ ] 🧰 Broader scenario templates: additional example rule sets and a reviewed load/replace workflow beyond the current append-only starters; everything stays in the browser
  - [x] One-click SSH, Web and DNS starters already append disabled, editable rules without replacing existing work
- [x] 🧪 Unit tests for the generators
- [ ] 🧾 Verify generated syntax against real NSX, SDN, Azure Local, firewalld, Cisco and Palo Alto systems
- [x] 🗺️ Live SVG rule-intent topology with linked Rules / Topology tabs, shared editing, filtering and a collapsible Policy workspace ([#36](https://github.com/erikgraa/firewall-forge/issues/36))
- [ ] 🗺️ Mermaid diagrams generated from the rules: traffic flow, rule evaluation order (compact rectangles, not diamonds) and a zone view for Palo Alto / FMC; lazy-load Mermaid and offer Copy Mermaid / Download SVG
- [ ] 🤖 Cisco FMC Ansible (`cisco.fmcansible`) once the module names are checked
- [x] 🏢 NSX project-scoped (multitenancy) output for Terraform and PowerShell (optional project ID)
- [ ] 🔷 Azure Local Bicep: offer the newer `2026-07-01-preview` API version
- [x] 🔁 Make firewalld Ansible policy setup and policy-rule tasks idempotent with query-before-add checks
- [ ] 🔌 Attach generated ACLs to interfaces (Cisco `ios_acl_interfaces` / `iosxe_interface_ethernet`, NSX applied-to groups)

## ⚠️ Caveats

Generated output is a starting point. Provider schemas, cmdlet parameters and CLI flags vary by version, so review it against your environment before applying. Several parameter names (the SDN `AclRule*` objects, `az stack-hci-vm` flags, firewalld rich-rule `priority`, some predefined NSX service names) were written from documentation and memory and have not been tested against live systems.

Platform limits are not hidden: 🧱 Windows Firewall evaluates Block before Allow regardless of order, 🐧 firewalld zones only filter inbound traffic (outbound uses a policy), and 🌐 Cisco ACLs end in an implicit deny.

The firewalld Ansible output uses `ansible.posix.firewalld` for zone rules and checks policy state before adding policies, zone associations, or rich rules. These generated tasks are covered by unit tests, but have not been validated on a live firewalld host; review them against the firewalld version and policy configuration in your environment.

🐳 **Run it as a container** (Docker or Podman):

```sh
docker run --rm -p 8080:8080 ghcr.io/erikgraa/firewall-forge:latest
podman run --rm -p 8080:8080 ghcr.io/erikgraa/firewall-forge:latest
```

Then open http://localhost:8080. The image is a static nginx site (no runtime internet access needed) that runs as a non-root user, so it also works with rootless Podman. It is rebuilt nightly by `.github/workflows/container.yml` to refresh the base image, and on relevant changes merged to `main` (application, public assets, dependency/configuration files, build scripts, Docker inputs, or the container workflow). Provider constraints come from the committed source. Documentation-only changes do not publish an image. Tags include the exact `package.json` version (for example `0.9.0`), `latest`, a UTC date (`YYYYMMDD`) and the short commit SHA (`sha-<commit>`). The version tag is mutable: nightly and other builds of the same app version can replace it with newer base images or other changes. Pin an image digest for reproducible deployments. Version tags reflect the version on `main`, not necessarily a published GitHub release; old releases are not backfilled. A package version that is not a valid Docker tag (including SemVer build metadata with `+`) fails the build rather than being silently changed. This does not add a `nightly` tag or release publishing. Build it yourself with `docker build -t firewall-forge .` or `podman build -t firewall-forge .`.

After a successful publication, the workflow automatically removes versions whose **only** tags are recognized dates or SHA tags and whose creation, update, and dated tags are older than 30 complete days. It preserves version tags, `latest`, any existing `nightly`, release/repository tags (including date/SHA-shaped release tags), unknown tags, recent versions, **all untagged manifests**, and manifests referenced by any existing Docker/OCI index or subject (including nested multiarchitecture and attestation children). Untagged preservation is deliberately conservative, so this is not a complete registry garbage collector.

For a non-destructive preview, run **Publish container** manually on `main` with `retention_dry_run` enabled. This skips building/pushing and prints candidate version IDs without deleting anything. The script also defaults to dry-run: `node scripts/container-retention.mjs`; only `--apply` enables deletion. It uses the Actions-provided repository, actor, token and resolved `PACKAGE_OWNER_TYPE` (`User` or `Organization`). Fixture tests run with `npm test -- scripts/container-retention.test.mjs` without contacting a registry.

Cleanup requires `packages: write` and this repository's **admin** role on the existing GHCR package; [Actions deletion via `GITHUB_TOKEN` is in public preview](https://docs.github.com/en/packages/learn-github-packages/deleting-and-restoring-a-package). The job resolves the user/organization owner and uses the corresponding [Packages REST endpoints](https://docs.github.com/en/rest/packages/packages?apiVersion=2022-11-28) with API version `2022-11-28`. It validates package/repository identity, all active pages against the package version count, repository tags/releases, registry manifest digests and dependency graphs before deleting. API/authentication errors, incomplete data, unsupported manifests, safety limits, or concurrent inventory changes stop cleanup rather than guessing. Publication and cleanup are serialized across this workflow's main/nightly/manual runs. Inventory and each candidate are rechecked before each deletion, but the API has no atomic conditional delete: unrelated external publishers should not mutate this package during cleanup. Public versions with more than 5,000 downloads may require GitHub Support to delete. A failed cleanup does not roll back the successfully published image; inspect the workflow logs and package permissions. Deleted versions may be restored within GitHub's 30-day restoration window.
