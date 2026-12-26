# Dev mode

A dev chat is an AI chat on a GitHub repository: the agent works in a clone in the chat's runtime, on its own branch, and members push and open pull requests with their own GitHub account.

## How the pieces fit

| Piece                      | Set up by                                     | Used for                                                                                                        |
| -------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| The workspace's GitHub App | an admin, in **Workspace settings > GitHub**  | listing the repositories, cloning and fetching with short-lived read-only tokens, pull request and check events |
| A member's GitHub account  | each member, in **Profile > MCP connections** | pushes and pull requests, authored by that member                                                               |
| The runtime                | the chat's first prompt                       | the clone, where the agent edits, builds and commits                                                            |
| The Spyria server          | always                                        | pushing and calling GitHub's API                                                                                |

## Runtime setup

A setup command is a convenient way to install the libraries and tools the agent needs before it starts working. An admin can set one per repository in **Workspace settings > Runtimes > Setup commands**, for example `sh .spyria/setup.sh`. It runs after the clone and again at every restart, so make it safe to run twice. To start new dev chats on the default branch at once, a repository can keep up to 5 runtimes ready, with setup already run. Every member can read the command, and chats on the repository share what setup writes to disk, so keep secrets out of both.

## Fork into my session

**Fork into my session** continues a dev chat in your own runtime. Choose **New branch**, started from the chat's working branch or any other, or **Use a branch** to work on an existing one. Spyria never pushes to the base or default branch: changes reach them through a pull request.

## Quality gates

With quality gates on, the agent checks its own work before the owner sees it: it calls `finish_work`, then Spyria runs the repository's gates in order.

| Gate             | Passes when                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Command**      | a command run in the runtime, with setup's `PATH`, exits 0 within its timeout                                                                                     |
| **Code review**  | a fresh subagent reviewing the diff against the rules files finds nothing important; nits and pre-existing findings never block                                   |
| **Pull request** | the branch is pushed and the pull request opened or updated, with the owner's account and `finish_work`'s title and description                                   |
| **CI**           | every check of the pushed commit passes; if the pull request conflicts with its base, the base is merged in the runtime first and the agent resolves any conflict |

Each gate but the pull request either sends the failure back to the agent, up to a number of times set per gate, or hands over to the owner. After a fix, the gates run again from the first. The default set is a code review, the pull request and CI.

The run hands over to the owner when every gate passed ("Ready for your review on pull request #N"), a gate keeps failing, the agent ends a turn without `finish_work`, the run hits its time or cost limit or an AI budget, a member writes in the chat, the owner or an Editor presses **Stop**, or the gates are turned off. Only the owner's prompts start a run, and the gates' messages run on the owner's key.

### Several pull requests in one chat

A chat can work through several pull requests, one branch at a time. It continues on its own after a merge or a **Request changes** review, up to 5 times in a row by default; the owner can turn off **Continue on its own**.
