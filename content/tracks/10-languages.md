# languages: Languages
Line: You do not need all of these. Pick the one your next project needs, and learn it by finishing something small.

## go: Go
Needs: python
A small language for services and command-line tools. You can be useful in a weekend.

- [ ] Handle errors the Go way without complaint
- [ ] Use goroutines and channels, and know when a mutex is simpler
- [ ] Ship one static binary
- [A Tour of Go](https://go.dev/tour/) by The Go team | do 120m | The official start, in the browser.
- [Learn Go with Tests](https://quii.gitbook.io/learn-go-with-tests) by Chris James | do 360m | Teaches the language and good habits together.
- [Go by Example](https://gobyexample.com/) by Mark McGranaghan | ref 30m | One idea per page. Keep it open while you work.
- [Effective Go](https://go.dev/doc/effective_go) by The Go team | read 75m | How to write it so other Go programmers relax.

Drill 90m: Rewrite one of your Python command-line scripts in Go. Compare size, start-up time and how the errors read.

Q: How does Go signal an error?
A: By returning it as a value, which the caller checks.
Q: What happens when you send on an unbuffered channel with no receiver?
A: The goroutine blocks until something receives.
Q: How does a type satisfy an interface in Go?
A: By having the methods. Nothing is declared.

## rust: Rust
Needs: python
The compiler is strict so that production is quiet. Expect to fight it for two weeks, then to miss it elsewhere.

- [ ] Explain ownership and borrowing with a drawing
- [ ] Return `Result` and use `?` instead of panicking
- [ ] Speed up a slow Python function with PyO3
- [The Rust Book, interactive edition](https://rust-book.cs.brown.edu/) by Brown University | book 480m | The official book with quizzes and ownership diagrams. Use this version.
- [Rustlings](https://rustlings.rust-lang.org/) by The Rust team | do 240m | Small broken programs to fix, beside the book.
- [Comprehensive Rust](https://google.github.io/comprehensive-rust/) by Google | course 480m | Google's internal course, made public.

Drill 90m: Write a tool that counts words in a large file. Get it past the compiler without a single `clone()`.

Q: What are Rust's borrowing rules?
A: Any number of shared references, or exactly one mutable one, never both at once.
Q: What does `?` do?
A: Returns the error early if there is one, and otherwise unwraps the value.
Q: When is memory freed?
A: When its owner goes out of scope.

## typescript: TypeScript and Node
Needs: python
The language of the web, and of most quick client-facing tools. The types are the reason to use it.

- [ ] Model a request that is loading, failed or done, with no impossible states
- [ ] Narrow an unknown value safely
- [ ] Explain the event loop to a Python developer
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) by Microsoft | read 180m | Short and good. Read up to "Object Types", then "Narrowing".
- [Free TypeScript tutorials](https://www.totaltypescript.com/tutorials) by Matt Pocock | do 180m | Exercises in your editor. Start with the beginners' one.
- [Learn Node.js](https://nodejs.org/learn) by Node.js | read 90m | The official guide. The event loop pages matter most.
- [Type challenges](https://github.com/type-challenges/type-challenges) by Anthony Fu | do 90m | Puzzles, for when you start to enjoy it.

Drill 60m: Write a small typed client for an API you use, with one discriminated union for its possible responses.

Q: `unknown` or `any`?
A: `unknown`. It makes you check before use, while `any` turns checking off.
Q: What is a discriminated union?
A: Several shapes sharing one tag field that tells them apart.
Q: Do TypeScript types exist at runtime?
A: No. Validate outside data yourself.

## swift: Swift
Needs: python
For iPhone and Mac apps. SwiftUI makes a first real app achievable in a few weeks.

- [ ] Build a two-screen app that saves data
- [ ] Unwrap optionals without `!`
- [ ] Call an API with `async`/`await` and show a loading state
- [100 Days of SwiftUI](https://www.hackingwithswift.com/100/swiftui) by Paul Hudson | course 1200m | Free, daily and kind. The best way in.
- [Develop in Swift](https://developer.apple.com/tutorials/develop-in-swift) by Apple | do 360m | Apple's own guided projects.
- [The Swift Programming Language](https://docs.swift.org/latest/documentation/the-swift-programming-language/) by Swift | ref 60m | The reference. Read "Closures" and "Concurrency" with care.

Drill 90m: Build an app that lists your canopy topics from a JSON file and remembers which you have ticked.

Q: What does an optional represent?
A: A value that may be absent, which the compiler makes you deal with.
Q: Struct or class by default in Swift?
A: Struct. It is copied, so nothing else can change it behind your back.
Q: What is `@State` for in SwiftUI?
A: Data a view owns. When it changes, the view redraws.

## scala: Scala
Needs: python, spark
Mostly worth it for Spark and for reading older data platforms. Case classes and pattern matching carry you a long way.

- [ ] Read a Spark job written in Scala without help
- [ ] Use case classes, pattern matching and `Option`
- [ ] Say when PySpark is enough
- [Tour of Scala](https://docs.scala-lang.org/tour/tour-of-scala.html) by Scala | read 120m | Short pages, one feature each.
- [Scala 3 Book](https://docs.scala-lang.org/scala3/book/introduction.html) by Scala | book 240m | The full official introduction.
- [Scala track](https://exercism.org/tracks/scala) by Exercism | do 120m | Practice with mentoring.

Drill 60m: Port one PySpark transformation to Scala as a typed `Dataset`, and note what the compiler catches.

Q: What does a case class give you?
A: Fields, equality, copying and pattern matching with no extra code.
Q: `Option` instead of null: why?
A: The type says a value may be missing, so you have to handle it.
Q: Dataset or DataFrame in Spark?
A: A Dataset is typed at compile time. A DataFrame is a Dataset of generic rows.

## java: Java
Needs: python
Kafka, Flink and most enterprise back ends. Modern Java is far lighter than its reputation.

- [ ] Use records, streams and `Optional` naturally
- [ ] Read a stack trace from a framework and find your own line
- [ ] Explain garbage collection pauses to someone tuning a job
- [Java Programming I and II](https://java-programming.mooc.fi/) by University of Helsinki | course 1200m | Free, with hundreds of checked exercises. Long, and worth it.
- [Learn Java](https://dev.java/learn/) by Oracle | read 180m | The official tutorials, up to date. Good if you already program.
- [Java track](https://exercism.org/tracks/java) by Exercism | do 120m | Practice in small pieces.

Drill 60m: Write a Kafka consumer in Java that counts events by key, and shut it down cleanly.

Q: What is a `record`?
A: A short, immutable data class with equality and printing built in.
Q: `==` or `.equals()` for strings?
A: `.equals()`. The first compares identity, not content.
Q: What are virtual threads for?
A: Running very many blocking tasks cheaply, without async code.

## cpp: C++
Needs: python
For embedded work, engines and anything where you count nanoseconds. Learn the modern subset and leave the rest alone.

- [ ] Manage memory with no `new` or `delete` of your own
- [ ] Find a memory bug with a sanitizer
- [ ] Look at what the compiler made of your loop
- [LearnCpp](https://www.learncpp.com/) by Alex | course 1200m | Free, thorough and kept current. The standard recommendation.
- [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) by Stroustrup and Sutter | ref 60m | What to do and why. Look things up, do not read it through.
- [Compiler Explorer](https://godbolt.org/) by Matt Godbolt | tool 20m | Your code and its assembly, side by side.

Drill 60m: Write a small ring buffer, run it under AddressSanitizer, and check that the hot loop vectorises.

Q: What is RAII?
A: An object acquires a resource when created and releases it when destroyed.
Q: `unique_ptr` or `shared_ptr` by default?
A: `unique_ptr`. Share only when ownership is really shared.
Q: What is undefined behaviour?
A: Code the standard gives no meaning to, so the compiler may do anything.
