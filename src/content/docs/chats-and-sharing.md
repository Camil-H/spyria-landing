# Chats and sharing

There are two types of chats: channels and AI chats. A channel is where members talk with each other. An AI chat is where members work with an agent, which runs in the chat owner's runtime ([Agents](./agents.md)).

## Prompts from someone other than the owner

The agent runs in the owner's runtime, but each prompt uses the **prompter's own key and accounts**, so it never does more than the prompter could:

- Model calls use the prompter's key.
- A tool server each member signs in to uses the prompter's sign-in; without it, the prompter gets a **Connect** link.
- GitHub acts with the prompter's account, within their GitHub access.

What a tool returns is visible to everyone in the chat. Every call is recorded with its prompter, owner and approval. Sessions on a member's own machine take prompts from the owner only.

## Starting an AI chat from a channel thread

**Start AI chat from this message** turns a channel discussion into an AI chat you own, seeded with the whole thread as context. Its images and files come along: they show on the AI chat's first message, and the first prompt saves them in the runtime for the agent to open. A fork carries those of its source chat the same way. The thread's other authors join as Readers, and the two chats link to each other.
