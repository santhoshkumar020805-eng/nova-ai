import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, 'text_db');

// ─── Real Knowledge Entries ───────────────────────────────────────────────────
// Format: ## Topic Name\nDefinition: ...\nExplanation: ...\nExample: ...\nCode Example:\n```lang\ncode\n```\nBest Practices: ...\nCommon Errors: ...\nInterview Questions: ...\n

const PROGRAMMING = `
## Variables and Data Types
Definition: Variables are named containers that store data values. Data types define what kind of data a variable holds — numbers, text, booleans, etc.
Explanation: Every programming language has data types. In statically typed languages (Java, C++), the type is declared at compile time. In dynamically typed languages (Python, JavaScript), the type is inferred at runtime. Common types include integers, floats, strings, booleans, arrays, and objects.
Example: In Python, x = 10 creates an integer variable. In JavaScript, let name = "NOVA" creates a string.
Code Example:
\`\`\`python
# Python examples
x = 42          # int
name = "NOVA"   # str
pi = 3.14       # float
flag = True     # bool
items = [1,2,3] # list
\`\`\`
Best Practices: Use descriptive variable names. Avoid single-letter names except in short loops. Prefer constants (ALL_CAPS) for fixed values.
Common Errors: Using a variable before declaring it. Assigning the wrong type (e.g., passing a string where a number is expected).
Interview Questions: What is the difference between strongly typed and weakly typed languages? Explain type coercion in JavaScript.

## Functions and Methods
Definition: A function is a reusable block of code that performs a specific task. Methods are functions defined inside a class.
Explanation: Functions promote DRY (Don't Repeat Yourself) principles. They take inputs (parameters), perform operations, and optionally return a value. Functions can be pure (no side effects) or impure. Higher-order functions take or return other functions.
Example: A function that adds two numbers and returns the result.
Code Example:
\`\`\`javascript
// Pure function - no side effects
function add(a, b) {
  return a + b;
}

// Arrow function (ES6+)
const multiply = (x, y) => x * y;

// Higher-order function
const applyTwice = (fn, val) => fn(fn(val));
console.log(applyTwice(x => x * 2, 3)); // 12
\`\`\`
Best Practices: Keep functions small and focused on one task. Use clear parameter names. Avoid side effects in pure functions.
Common Errors: Forgetting to return a value. Incorrect scope of variables inside functions. Infinite recursion without a base case.
Interview Questions: What is the difference between a function declaration and a function expression? What is a closure? What are pure functions?

## Object-Oriented Programming
Definition: OOP is a programming paradigm that organizes code around objects, which encapsulate data (attributes) and behavior (methods).
Explanation: The four pillars of OOP are: Encapsulation (bundling data and methods), Abstraction (hiding complex details), Inheritance (child classes reuse parent class code), and Polymorphism (same interface, different behavior). OOP helps model real-world entities and build maintainable, scalable code.
Example: A Car class with attributes like make and model, and methods like startEngine().
Code Example:
\`\`\`python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        raise NotImplementedError

class Dog(Animal):
    def speak(self):
        return f"{self.name} says Woof!"

class Cat(Animal):
    def speak(self):
        return f"{self.name} says Meow!"

d = Dog("Rex")
print(d.speak())  # Rex says Woof!
\`\`\`
Best Practices: Favor composition over inheritance when possible. Keep classes cohesive (single responsibility). Use interfaces/abstract classes for polymorphism.
Common Errors: Overusing inheritance (deep hierarchies become fragile). Not calling super().__init__() in Python. Mutating shared state through objects.
Interview Questions: Explain the 4 pillars of OOP. What is the difference between an abstract class and an interface? What is method overriding vs overloading?

## Algorithms and Big O Notation
Definition: An algorithm is a step-by-step procedure to solve a problem. Big O notation describes how the runtime or memory of an algorithm scales with input size.
Explanation: Common Big O complexities: O(1) constant, O(log n) logarithmic (binary search), O(n) linear, O(n log n) efficient sorting, O(n²) quadratic (nested loops), O(2^n) exponential. Lower = better performance. Analyzing complexity helps choose the right algorithm for the scale.
Example: Linear search is O(n). Binary search on a sorted array is O(log n).
Code Example:
\`\`\`python
# O(n) - Linear Search
def linear_search(arr, target):
    for i, item in enumerate(arr):
        if item == target:
            return i
    return -1

# O(log n) - Binary Search
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target: return mid
        elif arr[mid] < target: lo = mid + 1
        else: hi = mid - 1
    return -1
\`\`\`
Best Practices: Always consider time AND space complexity. Profile before optimizing. Know the complexity of built-in operations (e.g., list.insert() is O(n) in Python).
Common Errors: Nested loops where a hash map could reduce to O(n). Copying large arrays unnecessarily. Ignoring space complexity when optimizing for time.
Interview Questions: What is the time complexity of quick sort in the worst case? How does a hash map achieve O(1) average lookup? Explain amortized complexity.

## Recursion
Definition: Recursion is when a function calls itself to solve a smaller subproblem until it reaches a base case.
Explanation: Every recursive solution has two parts: a base case (the stopping condition) and a recursive case (the self-call with a smaller input). Recursion is elegant for tree traversal, divide-and-conquer, and problems with natural recursive structure. It uses the call stack, so deep recursion can cause stack overflow.
Example: Fibonacci sequence, factorial, tree traversal, merge sort.
Code Example:
\`\`\`python
def factorial(n):
    if n <= 1:   # Base case
        return 1
    return n * factorial(n - 1)  # Recursive case

# Fibonacci with memoization
from functools import lru_cache
@lru_cache(maxsize=None)
def fib(n):
    if n < 2: return n
    return fib(n-1) + fib(n-2)

print(fib(50))  # Fast!
\`\`\`
Best Practices: Always define a clear base case. Use memoization (dynamic programming) to avoid redundant computation. Consider iterative solutions if stack depth is a concern.
Common Errors: Missing or incorrect base case causes infinite recursion. Not reducing the problem size in the recursive call. Stack overflow for very deep recursion.
Interview Questions: How do you convert a recursive solution to an iterative one? Explain tail recursion. What is memoization?

## Design Patterns
Definition: Design patterns are reusable solutions to commonly occurring software design problems. They are templates, not finished code.
Explanation: Patterns are categorized into Creational (object creation), Structural (object composition), and Behavioral (communication between objects). Famous examples include Singleton, Factory, Observer, Strategy, and Decorator. They improve code readability and reduce duplication.
Example: The Observer pattern is used in event systems — subscribers are notified when an event occurs.
Code Example:
\`\`\`python
# Singleton Pattern
class Database:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

db1 = Database.get_instance()
db2 = Database.get_instance()
print(db1 is db2)  # True - same instance
\`\`\`
Best Practices: Don't force patterns. Apply them when they naturally solve the problem. Favor the Strategy pattern over complex if-else chains. Use dependency injection for flexibility.
Common Errors: Over-engineering with patterns when simple code suffices. Misapplying the Singleton pattern causes global state issues. Confusing Decorator pattern with Python decorators.
Interview Questions: What is the difference between Factory and Abstract Factory? Explain the Strategy pattern. When would you use the Observer pattern?

## Data Structures
Definition: Data structures are ways of organizing and storing data so it can be accessed and modified efficiently.
Explanation: Key data structures include: Arrays/Lists (indexed, O(1) access), Linked Lists (O(n) access, O(1) insert at head), Stacks (LIFO — last in first out), Queues (FIFO), Hash Maps (O(1) average lookup), Trees (hierarchical), Graphs (network relationships), Heaps (priority queues).
Example: A hash map stores user sessions by ID for O(1) lookup. A queue manages task scheduling.
Code Example:
\`\`\`python
# Stack using list
stack = []
stack.append(1)   # push
stack.append(2)
top = stack.pop() # pop -> 2

# Queue using deque
from collections import deque
q = deque()
q.append("a")
q.append("b")
front = q.popleft()  # "a"

# Hash Map
cache = {}
cache["user_1"] = {"name": "Alice"}
print(cache.get("user_1"))
\`\`\`
Best Practices: Choose the right structure for the access pattern. Use deque for queues, not list.pop(0). Prefer dicts over lists for key-based lookup.
Common Errors: Using a list for frequent membership checks (use a set instead). Not accounting for hash collisions. Misunderstanding tree vs graph.
Interview Questions: What is the difference between a stack and a queue? How does a hash table handle collisions? Explain a binary search tree.

## Sorting Algorithms
Definition: Sorting algorithms arrange elements of a list in a specific order (ascending/descending).
Explanation: Common sorts: Bubble Sort O(n²) — simple but slow. Merge Sort O(n log n) — divide and conquer, stable. Quick Sort O(n log n) avg — in-place, fastest in practice. Heap Sort O(n log n) — uses a heap. Counting Sort O(n+k) — non-comparison, great for integers in a known range. Python's sorted() uses Timsort (hybrid merge + insertion sort).
Example: Sorting a list of 1 million names — Quick Sort or Merge Sort is required; Bubble Sort would be too slow.
Code Example:
\`\`\`python
# Merge Sort
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    return result + left[i:] + right[j:]
\`\`\`
Best Practices: Use built-in sorts in production (they're optimized). Understand when a stable sort matters (preserving order of equal elements). Use counting/radix sort for integer-range data.
Common Errors: Implementing Quick Sort without a good pivot strategy (worst case O(n²) on sorted input). Forgetting that Merge Sort requires O(n) extra space.
Interview Questions: What makes Merge Sort stable? Explain the partition step in Quick Sort. When would you use Counting Sort over comparison-based sorts?
`;

const PYTHON = `
## Python Basics
Definition: Python is a high-level, interpreted, dynamically-typed programming language known for its clean syntax and readability.
Explanation: Python uses indentation instead of braces for code blocks. It supports multiple paradigms: procedural, OOP, and functional. Everything in Python is an object. The standard library is extensive ("batteries included"). Python runs on CPython (the default), PyPy, Jython, and more.
Example: Print "Hello World" in Python: print("Hello, World!")
Code Example:
\`\`\`python
# Basic Python syntax
name = "Alice"
age = 30

if age >= 18:
    print(f"{name} is an adult")
else:
    print(f"{name} is a minor")

# List comprehension
squares = [x**2 for x in range(10)]
print(squares)  # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
\`\`\`
Best Practices: Follow PEP 8 style guide. Use f-strings for formatting. Prefer list comprehensions over loops for simple transformations. Use virtual environments (venv).
Common Errors: Mutable default arguments in functions. Forgetting that strings are immutable. Using == to compare None (use is None instead).
Interview Questions: What is the GIL in Python? Explain the difference between is and ==. What are *args and **kwargs?

## Python Decorators
Definition: Decorators are functions that wrap another function to modify or extend its behavior without changing its source code.
Explanation: A decorator takes a function as input, adds some functionality, and returns a new function. They use the @syntax as syntactic sugar. Common uses: logging, timing, authentication, caching, and validation. Python's built-in decorators include @staticmethod, @classmethod, and @property.
Example: A timer decorator measures function execution time.
Code Example:
\`\`\`python
import time
from functools import wraps

def timer(func):
    @wraps(func)  # Preserves func metadata
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        end = time.time()
        print(f"{func.__name__} took {end-start:.4f}s")
        return result
    return wrapper

@timer
def slow_function():
    time.sleep(1)

slow_function()  # slow_function took 1.0012s
\`\`\`
Best Practices: Always use @wraps to preserve function metadata. Stack decorators in the right order (they apply bottom-up). Use functools.lru_cache or functools.cache for memoization.
Common Errors: Forgetting @wraps causes __name__ to show the wrapper name. Applying decorators that return None instead of the wrapped function. Calling the decorated function instead of returning it.
Interview Questions: How does @wraps work? Explain the execution order of stacked decorators. How would you implement a rate-limiting decorator?

## Python List Comprehensions
Definition: List comprehensions provide a concise way to create lists from iterables with optional filtering.
Explanation: Syntax: [expression for item in iterable if condition]. They are faster than equivalent for-loops because they're optimized at the C level. Dict comprehensions {k:v for k,v in items}, set comprehensions {x for x in items}, and generator expressions (x for x in items) use similar syntax.
Example: Filter even numbers from a list and square them in one line.
Code Example:
\`\`\`python
# List comprehension
evens_squared = [x**2 for x in range(20) if x % 2 == 0]
# [0, 4, 16, 36, 64, 100, 144, 196, 256, 324]

# Dict comprehension
word_lengths = {word: len(word) for word in ["python", "java", "go"]}
# {'python': 6, 'java': 4, 'go': 2}

# Generator (memory efficient)
gen = (x**2 for x in range(1000000))
print(next(gen))  # 0 - computed lazily
\`\`\`
Best Practices: Keep comprehensions simple and readable. For complex logic, use a regular for loop. Use generators when working with large datasets to avoid loading all data into memory.
Common Errors: Nested comprehensions that become unreadable. Using comprehensions with side effects (e.g., printing inside). Forgetting that generator expressions are lazy.
Interview Questions: How do comprehensions differ from map/filter? When should you use a generator expression vs a list comprehension? What is a generator?

## Python Classes and OOP
Definition: Python classes are blueprints for creating objects. Python supports full OOP with inheritance, encapsulation, and polymorphism.
Explanation: __init__ is the constructor. __str__/__repr__ control string representation. Dunder (double underscore) methods allow operator overloading. Python supports multiple inheritance. @property creates computed attributes. @classmethod gets the class itself, @staticmethod is a plain utility function.
Example: A BankAccount class with deposit/withdraw methods and balance tracking.
Code Example:
\`\`\`python
class BankAccount:
    interest_rate = 0.05  # Class variable

    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance  # Protected

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount > 0:
            self._balance += amount

    def __repr__(self):
        return f"BankAccount({self.owner!r}, {self._balance})"

acc = BankAccount("Alice", 1000)
acc.deposit(500)
print(acc.balance)  # 1500
print(acc)          # BankAccount('Alice', 1500)
\`\`\`
Best Practices: Use @property instead of getter/setter methods. Prefix private attributes with _ or __. Implement __repr__ for all classes for easier debugging.
Common Errors: Mutable class-level variables shared between instances. Not calling super().__init__() in subclasses. Confusing self with cls in class methods.
Interview Questions: What is the MRO (Method Resolution Order)? Explain metaclasses. What is the difference between __str__ and __repr__?

## Python Error Handling
Definition: Python uses try/except/finally blocks to handle exceptions gracefully without crashing the program.
Explanation: Exceptions are objects derived from BaseException. Python has many built-in exceptions (ValueError, TypeError, FileNotFoundError, etc.). You can create custom exception classes. raise re-raises the current exception or raises a new one. The else block runs if no exception occurs. finally always runs (for cleanup).
Example: Opening a file — handle cases where the file doesn't exist.
Code Example:
\`\`\`python
class InsufficientFundsError(Exception):
    """Custom exception"""
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFundsError(
            f"Cannot withdraw {amount}, balance is {balance}"
        )
    return balance - amount

try:
    new_balance = withdraw(100, 200)
except InsufficientFundsError as e:
    print(f"Error: {e}")
except (TypeError, ValueError) as e:
    print(f"Invalid input: {e}")
else:
    print(f"Success! New balance: {new_balance}")
finally:
    print("Transaction complete")
\`\`\`
Best Practices: Catch specific exceptions, not bare except. Create custom exception classes for domain-specific errors. Use context managers (with statement) for resource cleanup.
Common Errors: Using bare except: catches even KeyboardInterrupt. Swallowing exceptions silently. Raising Exception directly instead of a custom subclass.
Interview Questions: What is the difference between Exception and BaseException? When would you use raise from? How do context managers relate to exception handling?

## Python Async/Await
Definition: Python's asyncio library provides asynchronous I/O using coroutines with async/await syntax for high-concurrency I/O-bound tasks.
Explanation: async def defines a coroutine. await suspends execution until the awaited task completes, allowing other tasks to run. asyncio.gather() runs multiple coroutines concurrently. This is NOT parallelism — it's cooperative multitasking on a single thread. Best for I/O tasks (network calls, DB queries), not CPU-bound work.
Example: Fetch multiple URLs concurrently instead of sequentially for 10x speedup.
Code Example:
\`\`\`python
import asyncio
import aiohttp

async def fetch_url(session, url):
    async with session.get(url) as response:
        return await response.text()

async def main():
    urls = [
        "https://api.example.com/data/1",
        "https://api.example.com/data/2",
    ]
    async with aiohttp.ClientSession() as session:
        tasks = [fetch_url(session, url) for url in urls]
        results = await asyncio.gather(*tasks)
    return results

asyncio.run(main())
\`\`\`
Best Practices: Use asyncio.gather() for concurrent tasks. Use aiohttp for async HTTP, asyncpg for async DB. Don't mix sync and async code (it blocks the event loop).
Common Errors: Calling time.sleep() instead of asyncio.sleep() in async code. Forgetting to await a coroutine (returns coroutine object, not result). Using CPU-bound tasks with asyncio (use multiprocessing instead).
Interview Questions: What is the difference between asyncio, threading, and multiprocessing? Explain the event loop. When should you NOT use async/await?
`;

const JAVASCRIPT = `
## JavaScript Closures
Definition: A closure is a function that remembers the variables from its outer scope even after the outer function has finished executing.
Explanation: When a function is defined inside another function, the inner function forms a closure over the outer function's variables. This is fundamental to JavaScript and enables patterns like data privacy, function factories, and the module pattern. Closures capture the variable reference, not its value.
Example: A counter function factory that maintains private state.
Code Example:
\`\`\`javascript
function makeCounter(start = 0) {
  let count = start; // This is "closed over"

  return {
    increment() { count++; },
    decrement() { count--; },
    getCount()  { return count; }
  };
}

const counter = makeCounter(10);
counter.increment();
counter.increment();
console.log(counter.getCount()); // 12
// count is private — can't access it directly
\`\`\`
Best Practices: Use closures for data privacy and encapsulation. Be careful with closures in loops — use let (block-scoped) or an IIFE. Understand that closures hold references to outer variables, which can prevent garbage collection.
Common Errors: Classic loop bug with var — all closures in the loop share the same i. Accidental memory leaks from closures holding large outer scopes. Confusing closure scope with this.
Interview Questions: What is a closure and why is it useful? Explain the famous loop-closure bug with var. How does a closure differ from a regular function scope?

## JavaScript Promises and Async/Await
Definition: Promises represent eventual completion or failure of asynchronous operations. Async/await is syntactic sugar over Promises for cleaner async code.
Explanation: A Promise has three states: pending, fulfilled, or rejected. .then() handles success, .catch() handles errors, .finally() always runs. Promise.all() waits for all promises; Promise.race() resolves with the first. async functions always return a Promise. await can only be used inside async functions.
Example: Fetching user data from an API.
Code Example:
\`\`\`javascript
// Promise chain
fetch('/api/user/1')
  .then(res => res.json())
  .then(user => console.log(user.name))
  .catch(err => console.error('Failed:', err));

// Async/Await (cleaner)
async function getUser(id) {
  try {
    const res = await fetch(\`/api/user/\${id}\`);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    const user = await res.json();
    return user;
  } catch (err) {
    console.error('Error fetching user:', err);
    throw err; // Re-throw if needed
  }
}

// Parallel requests
const [user, posts] = await Promise.all([
  getUser(1),
  fetch('/api/posts').then(r => r.json())
]);
\`\`\`
Best Practices: Always handle errors with .catch() or try/catch. Use Promise.all() for parallel independent requests. Avoid Promise.all() if one failure shouldn't cancel the others (use Promise.allSettled()).
Common Errors: Forgetting to await inside an async function. Not catching errors in promise chains. Accidentally creating promise chains that don't return, losing the chain.
Interview Questions: What is the difference between Promise.all and Promise.allSettled? Explain the event loop and microtask queue. What happens if you use await without async?

## JavaScript Event Loop
Definition: The event loop is the mechanism that allows JavaScript to perform non-blocking operations despite being single-threaded, by offloading tasks to the browser/Node APIs.
Explanation: JavaScript has a single call stack. When async tasks (setTimeout, fetch, etc.) complete, their callbacks are pushed to the task queue. The event loop checks if the call stack is empty, then processes tasks from the queue one at a time. Microtasks (Promise callbacks) have higher priority than macrotasks (setTimeout, setInterval).
Example: Understanding why setTimeout(fn, 0) doesn't execute immediately.
Code Example:
\`\`\`javascript
console.log('1 - start');

setTimeout(() => console.log('2 - setTimeout'), 0);

Promise.resolve()
  .then(() => console.log('3 - Promise'));

console.log('4 - end');

// Output order:
// 1 - start
// 4 - end
// 3 - Promise    (microtask — runs before macrotask)
// 2 - setTimeout (macrotask)
\`\`\`
Best Practices: Understand task vs microtask priority to predict execution order. Avoid blocking the event loop with heavy synchronous computation. Use Web Workers for CPU-intensive tasks.
Common Errors: Assuming setTimeout(fn, 0) runs immediately. Blocking the event loop with a long synchronous loop. Expecting microtasks and macrotasks to run in declaration order.
Interview Questions: Explain the event loop in your own words. What is the difference between a microtask and a macrotask? How does Node.js differ from browser JS execution?

## JavaScript ES6+ Features
Definition: ES6 (ECMAScript 2015) and later versions introduced major improvements to JavaScript's syntax and capabilities.
Explanation: Key ES6+ features: Arrow functions (lexical this), Destructuring (arrays & objects), Spread/rest operator (...), Template literals (\`\`), let/const (block scoped), Default parameters, Modules (import/export), Classes, Optional chaining (?.), Nullish coalescing (??), and Array methods (map, filter, reduce, find, some, every).
Example: Modern data transformation using array methods and destructuring.
Code Example:
\`\`\`javascript
const users = [
  { name: 'Alice', age: 28, role: 'admin' },
  { name: 'Bob', age: 22, role: 'user' },
  { name: 'Carol', age: 35, role: 'admin' }
];

// Destructuring + filter + map
const adminNames = users
  .filter(({ role }) => role === 'admin')
  .map(({ name, age }) => \`\${name} (\${age})\`);

console.log(adminNames); // ['Alice (28)', 'Carol (35)']

// Optional chaining & nullish coalescing
const user = null;
const displayName = user?.profile?.name ?? 'Anonymous';
\`\`\`
Best Practices: Use const by default, let when mutation is needed, never var. Use optional chaining to safely access nested properties. Prefer destructuring over manual property access.
Common Errors: Arrow functions don't have their own this — avoid them as object methods. Using const on objects doesn't make them immutable (just the binding). Confusion between null and undefined with nullish coalescing.
Interview Questions: What is the difference between let, const, and var? How does the spread operator differ from rest parameters? Explain optional chaining and nullish coalescing.

## JavaScript Prototypes and Inheritance
Definition: JavaScript is a prototype-based language. Every object has a [[Prototype]] chain that is checked when a property isn't found on the object itself.
Explanation: Before ES6 classes, inheritance was done via prototype chains directly. Object.create() creates an object with a specific prototype. Function.prototype is where methods live. ES6 classes are syntactic sugar over prototypal inheritance — under the hood, it's the same mechanism. instanceof checks the prototype chain.
Example: All arrays share methods (map, filter) via Array.prototype.
Code Example:
\`\`\`javascript
function Person(name) {
  this.name = name;
}
Person.prototype.greet = function() {
  return \`Hi, I'm \${this.name}\`;
};

// ES6 class equivalent (recommended)
class Animal {
  constructor(name) { this.name = name; }
  speak() { return \`\${this.name} makes a sound.\`; }
}

class Dog extends Animal {
  speak() { return \`\${this.name} barks.\`; }
}

const d = new Dog('Rex');
console.log(d.speak()); // Rex barks.
console.log(d instanceof Animal); // true
\`\`\`
Best Practices: Use ES6 class syntax for clarity. Avoid modifying built-in prototypes (Array.prototype, etc). Use Object.create(null) for pure hash maps with no prototype.
Common Errors: Forgetting new when calling a constructor function (this becomes global). Adding heavy methods directly to instance (duplicates for each object). Not understanding the prototype chain causes "is not a function" errors.
Interview Questions: How does prototypal inheritance differ from classical inheritance? Explain how the new keyword works step by step. What is the prototype chain?
`;

const REACT = `
## React Hooks - useState
Definition: useState is a React Hook that lets you add state to functional components. It returns the current state value and a function to update it.
Explanation: Before hooks, only class components could have state. useState accepts an initial value (or a function for expensive initialization). The state update function can take a new value or an updater function. State updates are asynchronous and batch together in event handlers.
Example: A simple counter with increment and decrement buttons.
Code Example:
\`\`\`jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  // Functional update - always safe for derived values
  const increment = () => setCount(prev => prev + 1);
  const decrement = () => setCount(prev => prev - 1);
  const reset = () => setCount(0);

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}
\`\`\`
Best Practices: Use the functional update form (prev => ...) when new state depends on old state. Group related state into an object or use useReducer for complex state. Don't mutate state directly — always use the setter.
Common Errors: Setting state is asynchronous — don't read it immediately after. Infinite re-renders from calling setState in the body of the component without conditions. Storing derived data in state instead of computing it on render.
Interview Questions: What is the difference between useState and useReducer? When does React batch state updates? What causes infinite re-render loops?

## React Hooks - useEffect
Definition: useEffect is a React Hook that lets you synchronize a component with external systems (API calls, subscriptions, timers, DOM manipulation).
Explanation: useEffect runs after every render by default. The dependency array controls when it re-runs: [] runs once on mount, [dep1, dep2] runs when deps change, omitting it runs on every render. The cleanup function (returned function) runs before the next effect and on unmount — essential for preventing memory leaks.
Example: Fetching data when a userId prop changes, with cleanup.
Code Example:
\`\`\`jsx
import { useState, useEffect } from 'react';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false; // Prevent stale state update

    async function fetchUser() {
      setLoading(true);
      const res = await fetch(\`/api/users/\${userId}\`);
      const data = await res.json();
      if (!cancelled) {
        setUser(data);
        setLoading(false);
      }
    }

    fetchUser();

    return () => { cancelled = true; }; // Cleanup
  }, [userId]); // Re-run when userId changes

  if (loading) return <p>Loading...</p>;
  return <h2>{user?.name}</h2>;
}
\`\`\`
Best Practices: Always clean up subscriptions, timers, and event listeners. Include all reactive values in the dependency array (use ESLint react-hooks/exhaustive-deps). Use AbortController for cancellable fetch requests.
Common Errors: Missing dependencies causes stale closures. Not cleaning up leads to memory leaks and setting state on unmounted components. Putting objects/arrays in deps without memoization causes infinite loops.
Interview Questions: How do you prevent an API call from setting state on an unmounted component? When does the cleanup function run? What does an empty dependency array [] mean?

## React Context API
Definition: React Context provides a way to pass data through the component tree without manually passing props at every level (prop drilling).
Explanation: Create context with React.createContext(defaultValue). A Provider component makes the value available to all descendants. useContext(MyContext) consumes the value in any child. Context is best for global data: theme, language, auth status. Overuse causes unnecessary re-renders — every context consumer re-renders on context change.
Example: A theme context that provides dark/light mode to the entire app.
Code Example:
\`\`\`jsx
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

function ThemedButton() {
  const { theme, toggle } = useContext(ThemeContext);
  return (
    <button
      style={{ background: theme === 'dark' ? '#333' : '#fff' }}
      onClick={toggle}
    >
      Toggle Theme ({theme})
    </button>
  );
}
\`\`\`
Best Practices: Split contexts by concern (AuthContext, ThemeContext separately). For complex global state, prefer Zustand or Redux. Memoize context values to prevent unnecessary re-renders.
Common Errors: Passing a new object as context value on every render causes all consumers to re-render. Forgetting to wrap the app with the Provider. Using context for frequently-changing values (use Zustand instead).
Interview Questions: What is prop drilling and how does Context solve it? What are the performance implications of Context? When would you use Context vs Zustand/Redux?

## React Performance Optimization
Definition: React renders components efficiently but may re-render unnecessarily. Optimization techniques prevent wasted renders and improve responsiveness.
Explanation: React.memo() prevents re-rendering if props didn't change. useMemo() memoizes computed values. useCallback() memoizes functions (stable reference across renders). Key prop on list items tells React how to reconcile. React DevTools Profiler identifies bottlenecks. Virtualization (react-window) for large lists.
Example: Memoizing an expensive computation and preventing child re-renders.
Code Example:
\`\`\`jsx
import { useState, useMemo, useCallback, memo } from 'react';

// Memoized child - won't re-render unless onSubmit changes
const ExpensiveButton = memo(({ onSubmit }) => {
  console.log('Button rendered');
  return <button onClick={onSubmit}>Submit</button>;
});

function Parent() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([1,2,3,4,5]);

  // useMemo - only recomputes when items changes
  const total = useMemo(() => {
    return items.reduce((sum, n) => sum + n, 0);
  }, [items]);

  // useCallback - stable function reference
  const handleSubmit = useCallback(() => {
    console.log('Submitted! Total:', total);
  }, [total]);

  return (
    <div>
      <p>Count: {count}</p>
      <p>Total: {total}</p>
      <button onClick={() => setCount(c => c + 1)}>Re-render Parent</button>
      <ExpensiveButton onSubmit={handleSubmit} />
    </div>
  );
}
\`\`\`
Best Practices: Profile before optimizing — don't prematurely memoize. Keys on list items must be unique and stable. Use code splitting (React.lazy + Suspense) for large components.
Common Errors: Using array index as key breaks reconciliation on reorder. Wrapping everything in useMemo/useCallback adds overhead without benefit. Not using the Profiler — optimizing the wrong thing.
Interview Questions: What is reconciliation in React? When should you use useMemo vs useCallback? Why should you avoid using array indexes as keys?
`;

const AI_ML = `
## Machine Learning Fundamentals
Definition: Machine Learning is a subset of AI that enables systems to learn from data and improve their performance without being explicitly programmed.
Explanation: ML algorithms find patterns in data. Types: Supervised Learning (labeled training data — classification, regression), Unsupervised Learning (unlabeled data — clustering, dimensionality reduction), Reinforcement Learning (agent learns via rewards and penalties). The ML pipeline: collect data → preprocess → feature engineering → model selection → training → evaluation → deployment.
Example: Training a model to predict house prices based on square footage, location, and number of bedrooms.
Code Example:
\`\`\`python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
import numpy as np

# Sample data
X = np.array([[1200, 3], [1500, 4], [900, 2], [2000, 5]])  # [sqft, rooms]
y = np.array([250000, 320000, 180000, 450000])              # prices

# Split into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Train model
model = LinearRegression()
model.fit(X_train, y_train)

# Evaluate
predictions = model.predict(X_test)
mse = mean_squared_error(y_test, predictions)
print(f"MSE: {mse}, RMSE: {np.sqrt(mse)}")
\`\`\`
Best Practices: Always split data into train/validation/test sets. Normalize features before training. Evaluate using cross-validation, not just a single train-test split.
Common Errors: Data leakage (using test data info during training). Not scaling features — distance-based algorithms suffer. Overfitting — model memorizes training data but fails on new data.
Interview Questions: Explain bias-variance tradeoff. What is overfitting and how do you prevent it? What is cross-validation?

## Neural Networks
Definition: Neural networks are computational models inspired by the brain, consisting of layers of interconnected nodes (neurons) that learn to map inputs to outputs.
Explanation: A neural network has an input layer, hidden layers, and an output layer. Each connection has a weight. Forward propagation computes predictions. Backpropagation computes gradients. Gradient descent updates weights to minimize loss. Activation functions (ReLU, Sigmoid, Softmax) introduce non-linearity, enabling the network to learn complex patterns.
Example: A simple network for classifying handwritten digits (MNIST).
Code Example:
\`\`\`python
import tensorflow as tf

# Build a simple neural network
model = tf.keras.Sequential([
    tf.keras.layers.Flatten(input_shape=(28, 28)),    # Input layer
    tf.keras.layers.Dense(128, activation='relu'),    # Hidden layer
    tf.keras.layers.Dropout(0.2),                     # Regularization
    tf.keras.layers.Dense(10, activation='softmax')   # Output (10 classes)
])

model.compile(
    optimizer='adam',
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

# Train
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.mnist.load_data()
x_train, x_test = x_train / 255.0, x_test / 255.0  # Normalize

model.fit(x_train, y_train, epochs=5, validation_split=0.1)
model.evaluate(x_test, y_test)
\`\`\`
Best Practices: Use Dropout to prevent overfitting. Normalize input data. Use batch normalization for deeper networks. Monitor training with validation loss, not just training loss.
Common Errors: Forgetting to normalize inputs. Using Sigmoid in hidden layers (causes vanishing gradients — use ReLU). Not shuffling training data between epochs.
Interview Questions: Explain backpropagation. What is the vanishing gradient problem? What is the difference between batch, mini-batch, and stochastic gradient descent?

## Natural Language Processing (NLP)
Definition: NLP is the field of AI that enables computers to understand, interpret, and generate human language.
Explanation: NLP tasks include: Text classification, Sentiment analysis, Named Entity Recognition (NER), Machine Translation, Question Answering, Text summarization, and Language generation. Key techniques: tokenization, stemming, lemmatization, TF-IDF, word embeddings (Word2Vec, GloVe), and transformer models (BERT, GPT). Modern NLP uses Large Language Models (LLMs) trained on massive corpora.
Example: Sentiment analysis of product reviews — classify as positive, negative, or neutral.
Code Example:
\`\`\`python
from transformers import pipeline

# Zero-shot text classification with BERT
classifier = pipeline("sentiment-analysis")

reviews = [
    "This product is absolutely amazing! Highly recommend.",
    "Terrible quality. Broke after one week.",
    "It's okay, nothing special."
]

results = classifier(reviews)
for review, result in zip(reviews, results):
    print(f"{result['label']} ({result['score']:.2f}): {review[:50]}")
\`\`\`
Best Practices: Use pre-trained transformer models for most NLP tasks. Fine-tune on domain-specific data rather than training from scratch. Evaluate models with task-appropriate metrics (F1 for classification, BLEU for translation).
Common Errors: Not preprocessing text (lowercasing, removing noise). Using accuracy for imbalanced datasets (use F1/precision/recall). Treating all tokens equally — context matters (use embeddings).
Interview Questions: What is the transformer architecture? Explain attention mechanism. What is BERT and how does it differ from GPT?

## Large Language Models (LLMs)
Definition: LLMs are massive neural networks trained on vast amounts of text data that can understand and generate human language across diverse tasks.
Explanation: LLMs like GPT-4, Claude, Gemini, and LLaMA are based on the transformer architecture with billions of parameters. They are trained via next-token prediction (self-supervised) on web-scale data. Fine-tuning with RLHF (Reinforcement Learning from Human Feedback) aligns them with human preferences. Key concepts: temperature (randomness), context window (max tokens), prompting, RAG (Retrieval-Augmented Generation).
Example: Using an LLM API for code generation, summarization, and Q&A.
Code Example:
\`\`\`python
from openai import OpenAI

client = OpenAI()

# Chat completion
response = client.chat.completions.create(
    model="gpt-4",
    messages=[
        {"role": "system", "content": "You are a helpful coding expert."},
        {"role": "user", "content": "Explain async/await in Python in 3 sentences."}
    ],
    temperature=0.7,   # 0 = deterministic, 1 = creative
    max_tokens=200
)

print(response.choices[0].message.content)
\`\`\`
Best Practices: Write clear, specific prompts (prompt engineering matters). Use RAG to ground LLMs in your proprietary data. Set temperature low for factual tasks, higher for creative tasks. Monitor for hallucinations.
Common Errors: Trusting LLM output without verification (hallucinations are real). Sending sensitive data to external APIs. Not chunking documents properly for RAG. Ignoring rate limits and token costs.
Interview Questions: What is RLHF? Explain RAG and when to use it. How do you handle LLM hallucinations in production?
`;

const DATABASES = `
## SQL Fundamentals
Definition: SQL (Structured Query Language) is the standard language for managing relational databases — querying, inserting, updating, and deleting data.
Explanation: Relational databases store data in tables with rows and columns. SQL operations: SELECT (query data), INSERT (add rows), UPDATE (modify rows), DELETE (remove rows), CREATE/DROP (DDL). JOINs combine data from multiple tables. Indexes speed up queries. Transactions ensure data integrity with ACID properties.
Example: Query all orders from the last 30 days with customer information.
Code Example:
\`\`\`sql
-- Create tables
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES customers(id),
    total DECIMAL(10, 2),
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Query with JOIN, filtering, and aggregation
SELECT
    c.name,
    c.email,
    COUNT(o.id) AS order_count,
    SUM(o.total) AS total_spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.created_at >= NOW() - INTERVAL '30 days'
GROUP BY c.id, c.name, c.email
HAVING SUM(o.total) > 100
ORDER BY total_spent DESC
LIMIT 10;
\`\`\`
Best Practices: Index columns used in WHERE, JOIN, and ORDER BY. Use parameterized queries to prevent SQL injection. Use EXPLAIN ANALYZE to debug slow queries. Normalize your schema (3NF) to avoid data duplication.
Common Errors: N+1 query problem — fetching related data in a loop instead of a JOIN. Missing indexes on foreign keys. Using SELECT * instead of selecting specific columns. Not using transactions for multi-step operations.
Interview Questions: What is the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN? Explain database normalization. What is an index and how does it work?

## NoSQL Databases (MongoDB)
Definition: NoSQL databases store data in non-tabular formats (documents, key-value, column-family, graph) and are designed for flexible schemas and horizontal scalability.
Explanation: MongoDB stores data as BSON documents (like JSON). Collections are like tables; documents are like rows but can have different fields. No schema enforcement by default. Supports complex nested data naturally. Horizontal scaling via sharding. Aggregation pipeline for complex queries. Best for flexible schemas, high write throughput, and hierarchical data.
Example: Storing and querying blog posts with embedded comments.
Code Example:
\`\`\`javascript
// Insert a document
await db.collection('posts').insertOne({
  title: "Getting Started with MongoDB",
  author: { name: "Alice", id: "user_123" },
  tags: ["mongodb", "nosql", "database"],
  views: 0,
  comments: [],
  createdAt: new Date()
});

// Aggregation pipeline
const topPosts = await db.collection('posts').aggregate([
  { $match: { tags: "mongodb" } },
  { $addFields: { commentCount: { $size: "$comments" } } },
  { $sort: { views: -1, commentCount: -1 } },
  { $limit: 5 },
  { $project: { title: 1, views: 1, commentCount: 1 } }
]).toArray();
\`\`\`
Best Practices: Design documents around your query patterns (embed for reads, reference for writes). Create indexes on frequently queried fields. Use the aggregation pipeline for analytics. Use MongoDB Atlas for managed cloud deployment.
Common Errors: Embedding unbounded arrays in documents (they can grow without limit). Not creating indexes (full collection scans are slow). Storing relational data that needs complex JOINs in MongoDB.
Interview Questions: When would you choose MongoDB over PostgreSQL? What is the aggregation pipeline? How does MongoDB handle transactions?

## Database Indexing
Definition: An index is a data structure (usually a B-tree) that allows the database to find data quickly without scanning every row in a table.
Explanation: Without an index, queries do a full table scan O(n). With a B-tree index, lookup is O(log n). Types: B-tree (default, great for range queries), Hash (exact match only), GIN (full-text, JSON), BRIN (sorted data like timestamps), Partial indexes (index a subset of rows). Indexes speed up reads but slow down writes (index must be updated on insert/update/delete).
Example: Adding an index to speed up user lookups by email.
Code Example:
\`\`\`sql
-- See query plan BEFORE index
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'alice@example.com';
-- Seq Scan... cost=0..4500 rows=1 width=50 (slow!)

-- Create index
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);

-- Check plan AFTER index  
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'alice@example.com';
-- Index Scan... cost=0..8 rows=1 width=50 (fast!)

-- Composite index (for queries on multiple columns)
CREATE INDEX idx_orders_customer_date ON orders(customer_id, created_at DESC);

-- Partial index (only active users)
CREATE INDEX idx_active_users ON users(last_login) WHERE status = 'active';
\`\`\`
Best Practices: Index columns in WHERE, JOIN ON, and ORDER BY. Use CONCURRENTLY to create indexes without locking. Don't over-index — each index costs write performance. Remove unused indexes.
Common Errors: Not indexing foreign key columns (joins become slow). Indexing low-cardinality columns (boolean — the optimizer may not use the index). Index on expression not being used because query doesn't match the expression.
Interview Questions: What is a covering index? Explain the difference between clustered and non-clustered indexes. When would you NOT want to add an index?
`;

const GENERAL = `
## Git Version Control
Definition: Git is a distributed version control system that tracks changes in source code and enables collaboration among developers.
Explanation: Git maintains a history of commits. Key concepts: repository (project), commit (snapshot), branch (parallel line of development), merge (combine branches), rebase (rewrite commit history), and pull request/merge request (code review workflow). Remote repositories (GitHub, GitLab) enable team collaboration.
Example: Feature branch workflow — create branch, develop, code review, merge.
Code Example:
\`\`\`bash
# Start a new feature
git checkout -b feature/user-authentication

# Stage and commit changes
git add src/auth.js tests/auth.test.js
git commit -m "feat: Add JWT-based user authentication

- Implement login/logout endpoints
- Add token refresh mechanism
- Include unit tests"

# Update with latest main
git fetch origin
git rebase origin/main

# Push and open PR
git push origin feature/user-authentication

# After PR is merged, clean up
git checkout main
git pull origin main
git branch -d feature/user-authentication
\`\`\`
Best Practices: Write clear commit messages (conventional commits format: feat:, fix:, docs:). Use feature branches, never commit directly to main. Rebase to maintain a clean history. Use .gitignore for sensitive files and build artifacts.
Common Errors: Committing secrets (API keys, passwords) — use environment variables. Large binary files in Git — use Git LFS. Merge conflicts from not pulling frequently enough. Force-pushing to shared branches.
Interview Questions: What is the difference between git merge and git rebase? Explain git stash and when to use it. How do you undo a commit that has already been pushed?

## REST API Design
Definition: REST (Representational State Transfer) is an architectural style for building web APIs using HTTP methods and standard conventions.
Explanation: REST principles: Stateless (each request is self-contained), Resource-based URLs (nouns not verbs), HTTP methods (GET=read, POST=create, PUT/PATCH=update, DELETE=remove), Standard status codes (200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 500 Server Error), and JSON request/response bodies.
Example: Designing a RESTful API for a blog application.
Code Example:
\`\`\`
GET    /api/posts           → List all posts
POST   /api/posts           → Create a post
GET    /api/posts/:id       → Get a specific post
PUT    /api/posts/:id       → Replace a post
PATCH  /api/posts/:id       → Update part of a post
DELETE /api/posts/:id       → Delete a post
GET    /api/posts/:id/comments → Get post's comments

// Status codes
201 Created + Location header on POST
204 No Content on successful DELETE
400 Bad Request for invalid input
401 Unauthorized (not logged in)
403 Forbidden (logged in but no permission)
404 Not Found if resource doesn't exist
\`\`\`
Best Practices: Version your API (/api/v1/). Use plural nouns for resources. Include pagination for list endpoints (limit/offset or cursor). Return consistent error response format.
Common Errors: Returning 200 OK for errors. Verbs in URLs (/getUser instead of GET /users/:id). Not validating input — causes security vulnerabilities. Inconsistent naming conventions.
Interview Questions: What is the difference between PUT and PATCH? Explain REST vs GraphQL. What is HATEOAS?

## Docker and Containers
Definition: Docker is a platform for packaging applications and their dependencies into containers — lightweight, portable, isolated environments that run consistently anywhere.
Explanation: A container is a runnable instance of an image. An image is a snapshot built from a Dockerfile. Containers share the host OS kernel (unlike VMs which have separate kernels). Docker Compose manages multi-container apps. Key commands: docker build, docker run, docker push/pull, docker-compose up.
Example: Dockerizing a Node.js API for consistent development and production environments.
Code Example:
\`\`\`dockerfile
# Dockerfile for Node.js app
FROM node:20-alpine          # Small base image

WORKDIR /app

# Layer caching — copy package files first
COPY package*.json ./
RUN npm ci --only=production  # Install deps

COPY . .

EXPOSE 3000

# Run as non-root user
USER node

CMD ["node", "server.js"]
\`\`\`
\`\`\`yaml
# docker-compose.yml
version: '3.9'
services:
  api:
    build: .
    ports: ["3000:3000"]
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/mydb
    depends_on: [db]
  db:
    image: postgres:15
    environment:
      - POSTGRES_PASSWORD=pass
    volumes:
      - db_data:/var/lib/postgresql/data
volumes:
  db_data:
\`\`\`
Best Practices: Use alpine-based images to minimize size. Run containers as non-root. Use multi-stage builds to keep production images small. Never hardcode secrets — use environment variables or Docker secrets.
Common Errors: Running as root inside the container. Including .env files in the image. Large images from not using .dockerignore. Not pinning image versions (using :latest is risky).
Interview Questions: What is the difference between a Docker image and a container? How do containers differ from VMs? What is the purpose of a multi-stage build?
`;

const TROUBLESHOOTING = `
## Debugging JavaScript
Definition: Debugging is the process of identifying, analyzing, and removing errors (bugs) from your code.
Explanation: Key browser developer tools: Console (console.log, console.error, console.table), Debugger (breakpoints, step over, step into, watch expressions), Network tab (inspect API calls, headers, responses), Performance profiler (CPU, memory). Node.js: use --inspect flag to connect Chrome DevTools. VS Code has built-in debugging.
Example: Debugging an async API call that's returning unexpected data.
Code Example:
\`\`\`javascript
// Instead of console.log everywhere...
console.table(users); // Shows array as a table
console.group('API Call'); // Grouped logs
console.time('fetch');    // Start timer
const data = await fetchUsers();
console.timeEnd('fetch'); // End timer (shows duration)
console.groupEnd();

// Using debugger statement (pause code in DevTools)
function processOrder(order) {
  debugger; // Execution pauses here
  const total = order.items.reduce((sum, item) => sum + item.price, 0);
  return total;
}

// Node.js inspection
// node --inspect server.js
// Then open chrome://inspect
\`\`\`
Best Practices: Use the debugger instead of console.log for complex bugs. Binary search debugging — narrow down where the bug occurs. Write failing tests to reproduce bugs before fixing. Check error messages carefully — they often tell you exactly the problem.
Common Errors: console.log shows the object reference, not the value at that moment — use JSON.parse(JSON.stringify(obj)) to snapshot. Async bugs where the state has changed by the time you inspect it. Not checking the Network tab when API calls fail.
Interview Questions: How do you debug a memory leak in a JavaScript application? What are breakpoints and how do you use them? How do you debug minified production code?

## CORS Errors
Definition: CORS (Cross-Origin Resource Sharing) is a browser security mechanism that restricts web pages from making requests to a different origin than the one that served the page.
Explanation: An origin is protocol + domain + port. The browser blocks cross-origin requests by default. The server must include CORS headers (Access-Control-Allow-Origin) to permit cross-origin requests. Preflight OPTIONS requests check permissions before the actual request. CORS is a browser restriction — it doesn't affect server-to-server communication.
Example: A React app on localhost:3000 calling an API on localhost:5000 triggers CORS.
Code Example:
\`\`\`javascript
// Express.js CORS setup (server-side fix)
import cors from 'cors';

app.use(cors({
  origin: ['https://myapp.com', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,  // Allow cookies
}));

// For preflight requests
app.options('*', cors());
\`\`\`
Best Practices: Configure CORS on the server, not the client. Whitelist specific origins, not '*' in production. For development, use a proxy (Vite's proxy config, or http-proxy-middleware).
Common Errors: Enabling Access-Control-Allow-Origin: '*' with credentials: true (browsers reject this). Forgetting to handle preflight OPTIONS requests. Trying to fix CORS on the frontend (wrong side).
Interview Questions: Explain what triggers a CORS preflight request. How would you debug a CORS error? Why can't you fix CORS from the frontend?

## Memory Leaks
Definition: A memory leak occurs when a program allocates memory but fails to release it, causing memory usage to grow indefinitely over time.
Explanation: In JavaScript, the garbage collector (GC) frees memory of objects with no references. Leaks occur when references are accidentally kept: forgotten event listeners, closures holding large data, global variables, detached DOM nodes, and setInterval with no clearInterval. In Node.js, also watch for caches that grow unbounded.
Example: An event listener added in useEffect without cleanup is re-added on every render.
Code Example:
\`\`\`javascript
// ❌ Memory leak - event listener never removed
function BadComponent() {
  useEffect(() => {
    window.addEventListener('resize', handleResize);
    // No cleanup!
  }, []);
}

// ✅ Correct - cleanup removes listener
function GoodComponent() {
  useEffect(() => {
    const handleResize = () => console.log(window.innerWidth);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize); // Cleanup!
    };
  }, []);
}

// ❌ setInterval leak
const id = setInterval(pollServer, 1000);
// ✅ Clean up when done
return () => clearInterval(id);
\`\`\`
Best Practices: Always clean up event listeners, timers, and subscriptions. Use WeakMap/WeakSet for caches (entries auto-removed when key is garbage collected). Use Chrome DevTools Memory tab — take heap snapshots to find leaks.
Common Errors: Adding event listeners in loops without removing them. Storing large data in closures that live long. Circular references in manual memory management.
Interview Questions: How do you detect a memory leak in a Node.js application? What is the difference between WeakMap and Map? How does JavaScript's garbage collector work?
`;

// Write all files
const files = {
    'programming.txt': PROGRAMMING,
    'python.txt': PYTHON,
    'javascript.txt': JAVASCRIPT,
    'react.txt': REACT,
    'ai.txt': AI_ML,
    'machine_learning.txt': AI_ML,
    'databases.txt': DATABASES,
    'general_knowledge.txt': GENERAL,
    'troubleshooting.txt': TROUBLESHOOTING,
    'interview_questions.txt': [PROGRAMMING, PYTHON, JAVASCRIPT, REACT, AI_ML, DATABASES].join('\n\n')
};

for (const [filename, content] of Object.entries(files)) {
    const filePath = join(outDir, filename);
    writeFileSync(filePath, content.trim(), 'utf8');
    console.log(`✅ Written: ${filename} (${content.length} chars)`);
}

console.log('\n🚀 All knowledge files regenerated with real, high-quality content!');
