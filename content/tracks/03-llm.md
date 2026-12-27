# llm: LLM engineering
Days: 31–45
Line: Treat the model as an unreliable, brilliant component. Your job is the system that makes it dependable.

## how-llms-work: How language models work
One evening here pays for itself many times. Knowing that a model predicts tokens explains hallucination, cost, context limits and odd spelling mistakes.

- [ ] Explain tokens, context window and sampling to someone who does not code
- [ ] Say what pre-training and post-training each contribute
- [ ] Predict which questions a model will get wrong without tools
- [Intro to Large Language Models](https://www.youtube.com/watch?v=zjkBMFhNj_g) by Andrej Karpathy | watch 60m | The one-hour version. If you watch one thing on this page, watch this.
- [Transformers, the tech behind LLMs](https://www.youtube.com/watch?v=wjZofJX0v4M) by 3Blue1Brown | watch 27m | The pictures you will keep in your head.
- [Deep Dive into LLMs like ChatGPT](https://www.youtube.com/watch?v=7xTGNNLPyMI) by Andrej Karpathy | watch 211m | The long version. Split it across a week.
- [Transformer Explainer](https://poloclub.github.io/transformer-explainer/) by Georgia Tech | do 30m | A real GPT-2 running in the page. Change the temperature and watch the odds move.
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) by Vaswani et al. | read 60m | The paper itself. Readable once you have seen the pictures.
- [Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html) by Andrej Karpathy | course 900m | For later, when you want to build one. Not needed for the rest of this track.

Drill 30m: Paste three texts into a tokenizer: English, code, and a language you know that is less common online. Compare tokens per word and note what that does to cost.

Q: What is a token?
A: The unit a model reads and writes: a common word, or a piece of a rarer one.
Q: Why does a model state false things confidently?
A: It produces likely text. Likely and true usually overlap, but nothing checks that they do.
Q: What does temperature change?
A: How often less likely tokens get picked. Zero is close to always taking the top choice.

## llm-apis: LLM APIs
Needs: how-llms-work, api-integrations
An API call with unusual manners: it is slow, priced by the token, forgets everything, and may stop early for several reasons.

- [ ] Stream a reply and handle every reason it might stop
- [ ] Estimate the cost of a feature before you build it
- [ ] Swap providers by changing one file
- [Get started with Claude](https://platform.claude.com/docs/en/get-started) by Anthropic | do 30m | First call, then a small working app.
- [Developer quickstart](https://developers.openai.com/api/docs/quickstart) by OpenAI | do 30m | Do both quickstarts. The differences show you what is general.
- [Stop reasons and fallback](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons) by Anthropic | read 15m | The part most tutorials skip: truncation, refusals and paused turns.
- [Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) by Anthropic | ref 10m | Measure before you send.

Drill 45m: Write one `complete()` function that works with two providers. Log model, input tokens, output tokens, seconds and stop reason for every call.

Q: Why do you resend the whole conversation each turn?
A: The API is stateless. The model only knows what is in this request.
Q: What should you check before using a reply?
A: Why it stopped. A truncated reply can look finished.
Q: Which usually costs more per token, input or output?
A: Output.

## prompt-engineering: Prompt engineering
Needs: llm-apis
Less about magic words than about writing a clear brief, giving examples, and testing changes instead of trusting a lucky run.

- [ ] Rewrite a vague prompt as a brief a new colleague could follow
- [ ] Add examples that cover the awkward cases, not the easy ones
- [ ] Show, with 20 test inputs, that version two beats version one
- [Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) by Anthropic | read 45m | Read it with the best-practices pages it links to.
- [Interactive prompt tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) by Anthropic | do 180m | Nine chapters of notebooks with exercises. Written for older models, but the habits carry over.
- [Prompt Engineering Guide](https://www.promptingguide.ai/) by DAIR.AI | ref 45m | A catalogue of techniques with the papers behind them. Look things up here.

Drill 45m: Take one prompt you use often. Collect 20 real inputs with the answers you want. Score the current prompt, change one thing, and score again.

Q: What are few-shot examples for?
A: Showing the format and the judgement you want, which is often clearer than describing them.
Q: Why put long documents before the question?
A: Models tend to answer better when the instruction comes after the material it refers to.
Q: How do you know a prompt change helped?
A: It scores better on a fixed set of inputs, not on the one you happened to try.

## structured-outputs: Structured outputs
Needs: llm-apis, pydantic
When code reads the reply, "usually valid JSON" is a bug. Constrain the shape, then still check the meaning.

- [ ] Get a typed object back and handle the case where you cannot
- [ ] Leave the model a legal way to say "unknown"
- [ ] Explain why a valid schema can still hold a wrong answer
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) by Anthropic | read 16m | Schemas enforced while the model writes.
- [Structured model outputs](https://developers.openai.com/api/docs/guides/structured-outputs) by OpenAI | read 25m | The same idea elsewhere. Read the section on supported schemas.
- [Instructor](https://python.useinstructor.com/) by Jason Liu | do 45m | One Pydantic model in, one validated object out, across many providers.
- [JSON Schema, step by step](https://json-schema.org/learn/getting-started-step-by-step) by JSON Schema | read 15m | Enough schema to read what the libraries generate.

Drill 45m: Extract structured fields from 15 messy emails. Make every field nullable, count how often the model invents a value, then tighten the field descriptions.

Q: What does constrained decoding guarantee?
A: The shape. It does not guarantee that the values are true.
Q: Why allow null in an extraction schema?
A: Otherwise a missing fact forces the model to make one up.
Q: What do you do when validation fails?
A: Send the error back once and ask for a repair, then fail clearly.

## function-calling: Function calling
Needs: structured-outputs
The model asks, your code acts. It never runs anything itself, which is exactly where your safety checks belong.

- [ ] Trace one tool call through request, execution and result
- [ ] Return an error the model can recover from
- [ ] Reject arguments that are valid but not allowed
- [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works) by Anthropic | read 12m | The concept, clearly, before any code.
- [Function calling](https://developers.openai.com/api/docs/guides/function-calling) by OpenAI | read 35m | A second view of the same loop.
- [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) by Anthropic | read 20m | Naming, descriptions and responses. Small changes here beat prompt tweaks.

Drill 45m: Give a model two tools over a small SQLite file: list tables, and run a read-only query. Ask it something that needs both. Then ask it to delete a row and watch your guard hold.

Q: Who executes a tool call?
A: Your code. The model only outputs a name and arguments.
Q: How should a tool report failure?
A: As a result the model can read, with a hint about what to try next.
Q: Why validate arguments the schema already checked?
A: The schema checks shape. Your code checks permission and sense.

## embeddings: Embeddings
Needs: how-llms-work
A way to turn meaning into coordinates, so "similar" becomes "nearby". It drives search, clustering and deduplication.

- [ ] Explain cosine similarity with a drawing
- [ ] Find near-duplicates in a list of your own notes
- [ ] Name two things embeddings are bad at
- [Embeddings: what they are and why they matter](https://simonwillison.net/2023/Oct/23/embeddings/) by Simon Willison | read 24m | The friendliest introduction, with things you can run.
- [The Illustrated Word2vec](https://jalammar.github.io/illustrated-word2vec/) by Jay Alammar | read 21m | Where the idea came from, in pictures.
- [What are embeddings?](https://vickiboykis.com/what_are_embeddings/) by Vicki Boykis | book 150m | A free short book by an engineer, for engineers.
- [Sentence Transformers](https://www.sbert.net/) by Hugging Face | do 40m | Run good models on your own machine.

Drill 40m: Embed 200 of your own notes or commit messages. For five of them, list the three nearest and mark each match good or bad. Look for a pattern in the bad ones.

Q: What does cosine similarity measure?
A: The angle between two vectors, ignoring their length.
Q: What do embeddings often miss?
A: Exact identifiers, negation and numbers. "Error 502" and "error 503" look alike.
Q: Can you compare vectors from two different models?
A: No. Each model has its own space, so you must re-embed everything.

## vector-databases: Vector databases
Needs: embeddings, postgresql
Finding the nearest vectors quickly means accepting an approximate answer. Often the right database is the one you already run.

- [ ] Say when a plain scan is good enough
- [ ] Tune recall against speed on an HNSW index
- [ ] Filter by tenant without ruining results
- [pgvector](https://github.com/pgvector/pgvector) by Andrew Kane | do 45m | Vectors inside Postgres. The README is a complete guide.
- [What is a vector database?](https://www.pinecone.io/learn/vector-database/) by Pinecone | read 21m | Vendor-written, but a clear tour of the index types.
- [Faiss: The Missing Manual](https://www.pinecone.io/learn/series/faiss/) by James Briggs | read 90m | How each index works, with good pictures. Read the HNSW chapter.
- [ANN-Benchmarks](https://ann-benchmarks.com/) by Erik Bernhardsson et al. | ref 10m | Recall against speed, measured the same way for everyone.

Drill 45m: Load 100,000 vectors into pgvector. Record recall and latency for an exact scan, then for HNSW at three `ef_search` settings.

Q: What does recall mean for a vector index?
A: The share of the true nearest neighbours the index actually returned.
Q: What do you give up with an approximate index?
A: A few correct results, in return for a large gain in speed.
Q: When do you not need a vector index at all?
A: When there are few enough rows that scanning them all is already fast.

## rag: Retrieval-augmented generation
Needs: vector-databases, prompt-engineering
Look it up, then answer from what you found. Most failures are retrieval failures, so measure that half on its own.

- [ ] Measure retrieval separately from the written answer
- [ ] Combine keyword and vector search
- [ ] Make the system say "I could not find that"
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval) by Anthropic | read 14m | A measured recipe: context on chunks, plus keywords, plus reranking.
- [Learn RAG From Scratch](https://www.youtube.com/watch?v=sVcwVQRHIc8) by Lance Martin, freeCodeCamp | watch 153m | Builds each piece in code. The first hour is the core.
- [Stop saying RAG is dead](https://hamel.dev/notes/llm/rag/not_dead.html) by Hamel Husain | read 15m | Why big context windows did not remove the need, with links to a strong series.
- [Ragas](https://docs.ragas.io/en/stable/) by Ragas | ref 30m | Ready-made measures for retrieval and faithfulness.
- [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401) by Lewis et al. | read 45m | The paper that named it.

Drill 60m: Write 25 questions about a document set you know, each with the passage that answers it. Report how often the right passage is in the top 5. Improve that number before touching the prompt.

Q: What is hybrid search?
A: Keyword and vector search together, merged into one ranking.
Q: What is recall@k?
A: How often the right passage is among the top k retrieved.
Q: The passage was retrieved but the answer is wrong. Where do you look?
A: At generation: the prompt, conflicting passages, or too much irrelevant context.

## chunking: Chunking
Needs: rag
Where you cut decides what can be found. Simple cuts at natural boundaries are hard to beat, so earn any extra complexity with a measurement.

- [ ] Pick a chunk size from evidence, not habit
- [ ] Keep a table or a code block in one piece
- [ ] Attach titles and dates so a chunk makes sense alone
- [Evaluating chunking strategies](https://www.trychroma.com/research/evaluating-chunking) by Chroma | read 40m | A careful comparison, with code you can reuse on your own documents.
- [Chunking strategies](https://www.pinecone.io/learn/chunking-strategies/) by Pinecone | read 12m | The options, briefly.
- [ChunkViz](https://chunkviz.up.railway.app/) by Greg Kamradt | do 10m | Paste text, see the cuts.
- [A systematic investigation of document chunking](https://arxiv.org/abs/2603.06976) by arXiv 2603.06976 | read 45m | A 2026 comparison of 36 strategies across six fields. Read the results tables.

Drill 40m: Chunk one long document three ways. Run your 25 questions from the RAG drill on each and keep the winner.

Q: What goes wrong when chunks are too small?
A: They lose the context that gives them meaning, so matches are vague.
Q: What goes wrong when chunks are too big?
A: One vector has to stand for several ideas, and the answer is buried.
Q: What is overlap for?
A: Keeping a sentence whole when it falls across a boundary.

## reranking: Reranking
Needs: rag
Cast a wide net cheaply, then have a slower, better judge sort the catch. Often the best return on an hour in a RAG system.

- [ ] Add a reranker and show the change in recall@5
- [ ] Merge two rankings without comparing their scores
- [ ] Budget the added latency
- [Rerankers and two-stage retrieval](https://www.pinecone.io/learn/series/rag/rerankers/) by James Briggs | read 11m | Why the second stage helps, in one sitting.
- [Retrieve and re-rank](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) by Sentence Transformers | do 30m | Free models you can run now.
- [Reciprocal rank fusion](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) by Cormack, Clarke and Büttcher | read 10m | Two pages. The formula everyone uses to merge rankings.

Drill 40m: Retrieve 50, rerank to 5, and compare with plain top 5 on your question set. Record milliseconds as well as recall.

Q: Bi-encoder or cross-encoder: which is slower and more accurate?
A: The cross-encoder. It reads the question and the passage together.
Q: What does reciprocal rank fusion add up?
A: 1 / (k + rank) from each list, with k usually 60.
Q: Why not run the reranker on everything?
A: It scores each pair separately, so the cost grows with every candidate.

## context-management: Context management
Needs: llm-apis
Context is a budget. More tokens cost more, take longer, and past some point make answers worse.

- [ ] List what is in your context window, and what each part earns
- [ ] Compact a long conversation without losing decisions
- [ ] Lay out a prompt so the cache keeps working
- [Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) by Anthropic | read 18m | The smallest set of high-signal tokens, and how to get there.
- [Context rot](https://www.trychroma.com/research/context-rot) by Chroma | read 34m | Experiments showing that long inputs hurt, even within the limit.
- [How long contexts fail](https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html) by Drew Breunig | read 8m | Four failures with names, which makes them easier to spot.
- [Lessons from building Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) by Yichao Ji | read 11m | Hard-won production advice, much of it about caching.
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) by Anthropic | ref 25m | The mechanics. Read the first half, then return when you need it.

Drill 40m: Print the full context of one call in an app you use or built. Cut it by a third and check your test set still passes.

Q: What breaks a prompt cache?
A: Any change before the cached point. Keep stable text first and changing text last.
Q: What is compaction?
A: Replacing old turns with a summary that keeps decisions, open questions and key facts.
Q: Why not fill the whole window because you can?
A: Irrelevant tokens dilute attention, and you pay for them on every call.
