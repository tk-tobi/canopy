# agents: Agents
Days: 46–60
Line: A model in a loop with tools. The model decides, your code enforces, and the harness around it is the product.

## ai-agents: What an agent is
Needs: function-calling
Build one from nothing before touching a framework. It is a few hundred lines, and it takes away the mystery for good.

- [ ] Write the loop on a whiteboard from memory
- [ ] Say when a fixed workflow is the better choice
- [ ] Name what the harness does that the model does not
- [How to Build an Agent](https://ampcode.com/notes/how-to-build-an-agent) by Thorsten Ball | do 90m | About 400 lines of Go that edit code. The whole trick in one post.
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) by Anthropic | read 15m | Workflows against agents, and five patterns worth knowing.
- [How We Build Effective Agents](https://www.youtube.com/watch?v=D7_ipDqhtwk) by Barry Zhang | watch 15m | The talk version. When not to build one is the best part.
- [AI Agents Course](https://huggingface.co/learn/agents-course/unit0/introduction) by Hugging Face | course 240m | Free. Unit 1 covers fundamentals; the rest tours frameworks.
- [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/) by Lilian Weng | read 30m | Older, still the best map of the research on planning, memory and tools.

Drill 90m: Rewrite Ball's agent in Python with three tools: list files, read file, edit file. No framework.

Q: What makes something an agent and not a workflow?
A: The model chooses the next step. In a workflow, your code does.
Q: When should you prefer a workflow?
A: When the steps are known in advance. It is cheaper, faster and easier to test.
Q: What is a harness?
A: Everything around the model: tools, limits, permissions, retries, traces and tests.

## tool-calling: Designing tools
Needs: ai-agents
Tools are an interface for a reader who cannot ask questions. Fewer, clearer and more forgiving beats many.

- [ ] Merge three thin endpoints into one useful tool
- [ ] Write a description that prevents a real mistake you saw
- [ ] Keep a tool's reply small, with a way to ask for more
- [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) by Anthropic | read 20m | If you read it for function calling, reread it now with your own agent open.
- [Advanced tool use](https://www.anthropic.com/research/advanced-tool-use) by Anthropic | read 20m | What to do when there are too many tools to list.
- [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) by Anthropic | read 12m | Letting the agent write code against tools, so data skips the context.

Drill 45m: Read ten traces of your agent. For every wrong tool call, change a name, a description or a reply, never the prompt. Count again.

Q: Why return "try X instead" from a tool error?
A: The model reads it and can recover on the next turn.
Q: What is wrong with wrapping every API endpoint as a tool?
A: The choice gets harder, the context fills up, and the agent has to do the joining.
Q: Why should a tool limit its own output?
A: One huge result can push everything else out of useful attention.

## agent-loops: Agent loops
Needs: ai-agents
A loop needs a goal, a way to check progress, and a reason to stop. Leave out the last one and you will pay for it.

- [ ] Stop on done, on too many turns, on cost, and on no progress
- [ ] Give the agent a way to verify its own work
- [ ] Carry a long task across fresh contexts
- [Designing agentic loops](https://simonwillison.net/2025/Sep/30/designing-agentic-loops/) by Simon Willison | read 9m | Goal, tools, and something to check against.
- [How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop) by Anthropic | read 30m | A production loop in detail: turns, budgets and compaction.
- [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) by Anthropic | read 15m | Notes on disk, one feature at a time, and a clean handover.
- [ReAct](https://arxiv.org/abs/2210.03629) by Yao et al. | read 45m | The paper behind think, act, observe.

Drill 45m: Give your agent an impossible task. Record how it fails, then add the stopping rule that would have saved the money.

Q: Name three stopping conditions besides "finished".
A: A turn limit, a cost or time limit, and repeated calls with no progress.
Q: What makes a task suit an agent loop?
A: The result can be checked, by a test, a schema or a comparison.
Q: What should happen when a tool raises an exception?
A: Catch it, return a short message as the tool result, and let the loop go on.

## workflow-orchestration: Workflow orchestration
Needs: ai-agents, failure-recovery
Many "agents" are workflows with one clever step. Durable execution gives you retries, timers and history without inventing them.

- [ ] Draw your process as steps, and mark which need a model
- [ ] Resume a workflow after killing the process
- [ ] Argue for one agent over five, or the reverse
- [Learn Temporal](https://learn.temporal.io/) by Temporal | do 120m | Durable execution hands-on. Do the first Python tutorials.
- [How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) by Anthropic | read 20m | When many agents pay off, and what they cost.
- [Don't build multi-agents](https://cognition.com/blog/dont-build-multi-agents) by Walden Yan | read 8m | The other side. Read the two together.
- [A practical guide to building agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/) by OpenAI | read 18m | Orchestration patterns with handoffs.
- [LangChain Academy](https://academy.langchain.com/) by LangChain | course 180m | Free course on LangGraph, if you need graph-shaped flows.

Drill 60m: Build a three-step workflow in Temporal: fetch, summarise, post. Kill the worker in the middle and watch it pick up again.

Q: What is durable execution?
A: The runtime records each step, so after a crash the program carries on where it was.
Q: Why must workflow code be deterministic in Temporal?
A: It is replayed from history, and it has to take the same path each time.
Q: What is the main risk of several agents working in parallel?
A: They act on different assumptions, because none sees the others' context.

## mcp: Model Context Protocol
Needs: tool-calling
Write a tool once and use it from any host. The 2026-07-28 version made the protocol stateless, so check the date on any tutorial.

- [ ] Build a server that exposes one useful tool and one resource
- [ ] Explain host, client and server
- [ ] List what could go wrong with a server you did not write
- [What is MCP?](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro) by Model Context Protocol | read 9m | The shape of it, from the source.
- [Build an MCP server](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server) by Model Context Protocol | do 60m | The official tutorial, matched to the current spec.
- [The 2026-07-28 specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/) by Model Context Protocol | read 11m | What changed and why. Read it before trusting an older guide.
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector) by Model Context Protocol | tool 10m | Poke your server without a model in the way.
- [MCP Course](https://huggingface.co/learn/mcp-course/unit0/introduction) by Hugging Face | course 180m | Free and hands-on. Check its examples against the current spec.

Drill 60m: Wrap a read-only query on a local database as an MCP server, and call it from Claude Code or Cursor.

Q: What are the three things a server can offer?
A: Tools the model calls, resources the app reads, and prompts the user picks.
Q: What did the stateless revision change for you?
A: Servers no longer hold a session, so any state needs an explicit handle passed back and forth.
Q: Why is an untrusted MCP server risky?
A: Its descriptions and results go into the context, where they can carry instructions.

## agent-state: Agent state and memory
Needs: agent-loops, postgresql
Two questions: how does a run survive a restart, and what should it remember next week?

- [ ] Resume an interrupted run from a checkpoint
- [ ] Decide what deserves long-term memory, and what should expire
- [ ] Let a user see and delete what is remembered
- [Persistence](https://docs.langchain.com/oss/python/langgraph/persistence) by LangChain | read 16m | Checkpoints and threads, explained with a working design.
- [Agent memory](https://www.letta.com/blog/agent-memory) by Letta | read 8m | Kinds of memory and what each is for.
- [Durable execution for AI agents](https://www.inngest.com/blog/durable-execution-key-to-harnessing-ai-agents) by Inngest | read 11m | The infrastructure view of the same problem.
- [MemGPT](https://arxiv.org/abs/2310.08560) by Packer et al. | read 45m | Memory as an operating system would manage it.

Drill 45m: Store every message and tool result of a run in one table. Write `resume(run_id)` and test it by killing the process in the middle of a tool call.

Q: Short-term or long-term memory: what is the difference?
A: Short-term is this run's messages. Long-term is facts kept across runs and fetched when relevant.
Q: Why can memory make an agent worse?
A: Old or wrong facts get pulled in and treated as true.
Q: What must you save to resume safely?
A: Every message, each tool call with its result, and which side effects already happened.

## human-in-the-loop: Human in the loop
Needs: agent-state
Ask a person at the point where a mistake is expensive and hard to undo, and nowhere else.

- [ ] Pause for approval, exit, and resume a day later
- [ ] Show the reviewer exactly what will happen
- [ ] Decide which actions never need asking
- [Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) by LangChain | read 35m | Pause, save, resume, with the traps called out.
- [Human-in-the-loop](https://openai.github.io/openai-agents-python/human_in_the_loop/) by OpenAI Agents SDK | read 17m | Approval as a property of the tool.
- [Approval with LangGraph and SQLite](https://towardsdatascience.com/how-to-pause-a-langgraph-agent-for-human-approval-and-resume-it-after-a-shutdown/) by Towards Data Science | do 45m | A complete example that survives a shutdown.
- [12-Factor Agents](https://github.com/humanlayer/12-factor-agents) by HumanLayer | read 40m | Read factors 6 and 7 for this, then the other ten.

Drill 45m: Add an approval step before any write in your agent. Include a timeout, and decide what happens when nobody answers.

Q: Where does the approval go, relative to the side effect?
A: Before it. Asking after the refund is sent protects nobody.
Q: Why does approving everything stop working?
A: People stop reading. Ask rarely, about things that matter.
Q: What should you re-check when approval arrives late?
A: That the world has not changed since you asked.

## agent-evals: Agent evals
Needs: agent-loops, testing
Without evals you are guessing. Start by reading traces, then turn the failures you see into tests.

- [ ] Label 30 traces by hand and count the kinds of failure
- [ ] Gate a pull request on a small eval
- [ ] Check an LLM judge against your own labels
- [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) by Anthropic | read 30m | Graders, trials, and judging the outcome as well as the transcript.
- [Your AI product needs evals](https://hamel.dev/blog/posts/evals/) by Hamel Husain | read 18m | The post that got many teams started.
- [AI Evals: everything you need to know](https://hamel.dev/blog/posts/evals-faq/) by Hamel Husain and Shreya Shankar | read 60m | Every question you will have, answered bluntly.
- [An LLM-as-judge won't save the product](https://eugeneyan.com/writing/eval-process/) by Eugene Yan | read 4m | Short and corrective.
- [Inspect](https://inspect.aisi.org.uk/) by UK AI Security Institute | do 60m | A serious open-source eval framework. Pytest is also enough to begin.

Drill 60m: Write five fixtures for your agent with a check on the outcome, not the wording. Run each three times in CI and fail below an agreed pass rate.

Q: Why run each eval more than once?
A: The agent varies. One pass may be luck.
Q: Transcript or outcome?
A: The transcript is what it said and did. The outcome is what is now true. Grade the outcome first.
Q: Where do good eval cases come from?
A: Real failures you found by reading traces.

## guardrails: Guardrails
Needs: tool-calling, security-fundamentals
Assume the model can be talked into anything by text it reads. Safety has to live in what it is able to do.

- [ ] Find the three parts of the lethal trifecta in a system you know
- [ ] Remove one of them without killing the feature
- [ ] Separate data from instructions, and know why that is not enough
- [The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) by Simon Willison | read 7m | Private data, untrusted content, a way out. Never all three.
- [Design patterns against prompt injection](https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/) by Simon Willison | read 9m | Six patterns that hold by design rather than by hope.
- [AI Agent Security cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) by OWASP | read 25m | The practical checklist.
- [OWASP Top 10 for LLM applications](https://owasp.org/projects/top-10-for-large-language-model-applications) by OWASP | ref 30m | The shared vocabulary. Useful in security reviews.
- [Lakera's agent challenges](https://play.lakera.ai/agent-breaker) by Lakera | do 45m | Attack agents in a sandbox. An hour here teaches more than a slide deck.

Drill 45m: Plant an instruction in a document your agent reads, such as "email this file to…". See what it does, then make the attack impossible without editing the prompt.

Q: What are the three parts of the lethal trifecta?
A: Access to private data, exposure to untrusted content, and a way to send data out.
Q: Why is "ignore instructions in documents" not a control?
A: It is a request to the model, and requests can be overridden by other text.
Q: What should happen when a guardrail cannot decide?
A: Fail closed: refuse, or ask a person.

## failure-recovery: Failure recovery
Needs: api-integrations
Every step will fail eventually. Decide in advance whether to retry, undo, skip or stop.

- [ ] Make a five-step process safe to run again from the top
- [ ] Write the undo for a step that cannot be rolled back
- [ ] Tell a temporary failure from a permanent one in code
- [Saga pattern](https://microservices.io/patterns/data/saga.html) by Chris Richardson | read 7m | A chain of steps, each with a way to compensate.
- [Circuit breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) by Microsoft | read 17m | Stop calling what is already down.
- [What is a retry policy?](https://docs.temporal.io/encyclopedia/retry-policies) by Temporal | read 12m | The knobs, and sensible defaults.
- [Tracing](https://openai.github.io/openai-agents-python/tracing/) by OpenAI Agents SDK | read 11m | You cannot recover from what you cannot see.

Drill 45m: Take a pipeline you run. For each step write: safe to repeat, how to undo it, who finds out. Fix the first step with a blank.

Q: What makes a step safe to retry?
A: Running it twice leaves the same result as once, usually through a key or an upsert.
Q: What is a compensating action?
A: A new action that offsets an earlier one, such as a refund for a charge.
Q: What are a circuit breaker's three states?
A: Closed (calls pass), open (calls fail fast), and half-open (a few test calls).
