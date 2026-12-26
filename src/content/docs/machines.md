# Machines

Agents run either on the workspace's runtime hosts (Pi) or on a member's own machine (Claude Code and Codex). What the agent does is in [Agents](./agents.md).

## Runtime hosts and runtimes

- A **runtime** is a sandboxed container, one per AI chat. Its files survive sleep (after an hour idle) and restarts; it is removed 7 days after it stops.
- A **runtime host** is a machine with Docker that runs Spyria's host program. It connects out to Spyria, so it needs no open port.

|             | Workspace runtime host                         | A member's machine                        |
| ----------- | ---------------------------------------------- | ----------------------------------------- |
| Added by    | an admin, in **Workspace settings > Runtimes** | the member, in **Profile > My machine**   |
| Runs        | Pi, for any member's AI chats                  | Claude Code and Codex, for its owner only |
| Model calls | the prompter's key, through Spyria's gateway   | the owner's subscription                  |

## Hosts Spyria creates

Where your Spyria offers it, an admin can choose **Hosted by Spyria** in **Add runtime host**, and Spyria creates the machine for you. Pick its size (Small, Medium or Large, for about 6, 14 or 30 chats at once) and when it stops if idle: after 30 minutes, 1 hour or 4 hours, or never. A stopped host starts again when someone sends a chat, in about a minute.

## Removing a host

**Remove** disconnects a host or a member's machine for good; its runtimes stop. A host Spyria created is deleted, with its runtimes and their files. Tick **Also delete its runtimes and the files in them** to delete them from the machine too.

## Isolation and egress

- Runtimes cannot reach each other where Docker isolates networks (Docker Engine on Linux, not every desktop Docker).
- A runtime never holds a member's key or GitHub token.
- Outbound traffic is not filtered. On a cloud VM you set up yourself, block the metadata endpoint (`169.254.169.254`) and private ranges in the provider's firewall; the cloud modules do it for you.

## Behind an outbound proxy

Set `HTTPS_PROXY` (or `HTTP_PROXY`) and `NO_PROXY` before running the host command. Only the host's connection to Spyria uses the proxy.

## A member's own machine

Claude Code and Codex use your own subscription, on your computer; the sign-in never leaves it. **Never set it up on a machine others use**: the agent runs as you.

1. In **Profile > My machine**, click **Set up** on the Claude Code or Codex row and run the command.
2. Sign in once with the `login` command Spyria shows, then open the URL it prints.
3. In a new AI chat, set **Runs on** to **Local · Claude Code** or **Local · Codex**.

Only you prompt; others read. Model calls are not metered or budgeted, while the workspace's tools still go through Spyria with your access.

Admins can turn this off in **Workspace settings > Runtimes > Member local runtimes** (on by default). When off, members cannot add a machine or start such a session, and existing ones refuse prompts.
