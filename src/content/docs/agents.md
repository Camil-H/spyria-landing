# Agents

Every AI chat's agent runs in its owner's sandboxed runtime, on a workspace runtime host or on the owner's own machine ([Machines](./machines.md)). On Pi, each prompt runs on the prompter's key and accounts ([Chats and sharing](./chats-and-sharing.md)).

## Harnesses

| Harness         | Runs on                  | Model paid by                                    | Model chosen by  |
| --------------- | ------------------------ | ------------------------------------------------ | ---------------- |
| **Pi**          | a workspace runtime host | the prompter's API key, through Spyria's gateway | Spyria's routing |
| **Claude Code** | the owner's machine      | the owner's Claude subscription                  | the owner        |
| **Codex**       | the owner's machine      | the owner's ChatGPT plan                         | the owner        |

The owner picks **Runs on** before the first prompt; fork the chat to change it later. Subscription sign-ins never reach Spyria, so sessions on a member's machine take prompts from the owner only and are not routed, metered or budgeted.

## Models and routing

On Pi, the model is chosen once, at the first prompt, among the models the prompter's keys reach and the workspace's AI providers allow. A classifier on the prompter's cheapest model reads the first message and may pick a large or small model; otherwise the prompter's best medium model is used. Owners and Editors can switch the model and effort afterwards.
