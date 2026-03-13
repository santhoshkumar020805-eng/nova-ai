import { rawTextDatabases } from '../knowledge/text_db_loader.js';
import { translationEngine } from './translation_engine.js';
import knowledgeBase from '../knowledge/index.js';

// ─── Stop words ───────────────────────────────────────────────────────────────
const STOP_WORDS = new Set([
    'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with',
    'to', 'of', 'for', 'it', 'this', 'that', 'can', 'you', 'tell', 'me', 'about',
    'what', 'how', 'why', 'does', 'do', 'please', 'could', 'would', 'should',
    'was', 'were', 'been', 'be', 'are', 'am', 'i', 'my', 'your', 'we', 'they',
    'will', 'there', 'their', 'than', 'then', 'explain', 'define', 'describe', 'give'
]);

// ─── Common factual misconceptions to auto-correct ────────────────────────────
const MISCONCEPTIONS = [
    {
        patterns: ['python is compiled', 'python compiled language', 'python is a compiled'],
        correction: 'Python is actually an **interpreted** language (not compiled). Source code is executed line-by-line by the Python interpreter. While Python does create `.pyc` bytecode files, this is different from true compilation to machine code like C or Java.',
        topic: 'Python'
    },
    {
        patterns: ['java is interpreted', 'java not compiled'],
        correction: 'Java is actually a **compiled + interpreted** hybrid. Java source code is compiled to bytecode (`.class` files) by `javac`, then the JVM (Java Virtual Machine) interprets or JIT-compiles that bytecode to machine code at runtime.',
        topic: 'Java'
    },
    {
        patterns: ['javascript runs on server', 'javascript is only for browsers', 'js only frontend'],
        correction: 'JavaScript runs **both** in browsers AND on servers! Node.js (2009) brought JavaScript to the server side. Today, JS is used for frontends (React, Vue), backends (Express, Fastify), mobile (React Native), and even desktop apps (Electron).',
        topic: 'JavaScript'
    },
    {
        patterns: ['html is a programming language', 'html programming language', 'html is programming'],
        correction: 'HTML is a **markup language**, not a programming language. It structures content using tags but has no logic, loops, or variables. Programming languages (Python, JS, Java) can compute, store state, and make decisions — HTML cannot.',
        topic: 'HTML'
    },
    {
        patterns: ['python is the fastest language', 'python fastest', 'python is faster than c'],
        correction: 'Python is generally **slower** than compiled languages like C, C++, or Rust — often 10–100x slower for CPU-bound tasks. Its strength is developer productivity and a rich ecosystem. For speed, use NumPy (C-backed), Cython, or switch to Go/Rust for performance-critical code.',
        topic: 'Python Performance'
    },
    {
        patterns: ['sql is case sensitive', 'sql keywords case sensitive'],
        correction: 'SQL **keywords** are case-**insensitive** — `SELECT`, `select`, and `Select` all work. However, **string comparisons** may be case-sensitive depending on the database collation. Data values in WHERE clauses are case-sensitive in PostgreSQL by default, but not in MySQL.',
        topic: 'SQL'
    },
    {
        patterns: ['react is a framework', 'react framework', 'react is framework'],
        correction: 'React is a **library**, not a full framework. It only handles the View (UI rendering). For a complete framework experience, you need to add routing (React Router), state management (Zustand/Redux), and data fetching yourself — or use **Next.js**, which is a full framework built on React.',
        topic: 'React'
    },
    {
        patterns: ['git and github are the same', 'git is github', 'github is git'],
        correction: '**Git** is the open-source version control system (a tool you install locally). **GitHub** is a cloud platform that hosts Git repositories and adds collaboration features (pull requests, issues, Actions). Other Git hosting platforms include GitLab and Bitbucket.',
        topic: 'Git vs GitHub'
    },
    {
        patterns: ['mongodb is faster than sql', 'nosql always faster', 'mongodb always faster'],
        correction: 'This is a **myth**. MongoDB is faster for certain workloads (flexible schema, high write throughput, document-based access), but PostgreSQL can be equally fast or faster for relational, joined queries. Choose based on your data model, not just speed claims.',
        topic: 'MongoDB vs SQL'
    },
    {
        patterns: ['deep learning and machine learning are same', 'deep learning is machine learning', 'ml same as dl'],
        correction: '**Deep Learning** is a **subset** of Machine Learning, which is a subset of AI. All deep learning is machine learning, but not all ML is deep learning. Regular ML includes linear regression, decision trees, SVMs. Deep learning specifically uses multi-layer neural networks for tasks like image recognition and NLP.',
        topic: 'AI/ML Hierarchy'
    },
    {
        patterns: ['tcp and udp same', 'tcp same as udp'],
        correction: '**TCP** and **UDP** are different transport protocols. TCP is connection-oriented, reliable, and ordered (guarantees delivery) — used for HTTP, email, file transfer. UDP is connectionless, faster but unreliable (no guaranteed delivery) — used for video streaming, gaming, DNS, and VoIP where speed matters more than perfection.',
        topic: 'TCP vs UDP'
    },
    {
        patterns: ['process and thread same', 'process is thread', 'thread is a process'],
        correction: 'A **process** is an independent program with its own memory space. A **thread** is a unit of execution *within* a process — threads share the same memory space. Multiple threads in a process can communicate easily but must synchronize to avoid race conditions. Multiple processes are isolated from each other.',
        topic: 'Processes vs Threads'
    },
    {
        patterns: ['recursion always slow', 'recursion is bad', 'loops always better than recursion'],
        correction: 'Recursion is not inherently slow. With **memoization** (dynamic programming) or **tail recursion optimization**, it can be as fast as iteration. Recursion is often the clearest solution for tree traversal, divide-and-conquer, and backtracking algorithms. Use loops when the stack depth is a concern (risk of stack overflow).',
        topic: 'Recursion'
    }
];

// ─── Built-in Conversational Responses ───────────────────────────────────────
const CONVERSATIONAL = {
    greetings: {
        triggers: ['hi', 'hello', 'hey', 'hola', 'howdy', 'greetings', 'sup', 'yo', 'namaste', 'hii', 'helloo'],
        responses: [
            "Hey there! 👋 I'm NOVA AI, your intelligent assistant. Ask me anything about Science, History, Technology, Programming, and more!",
            "Hello! Welcome to NOVA AI. I can help with general knowledge, coding, geography, history, and much more. What's on your mind?",
            "Hi! 🌟 I'm NOVA — your knowledge companion. Try asking me about black holes, historical events, programming concepts, or any general topic!",
            "Hey! Great to see you! I'm ready to help with coding, science, history, tech, or anything you're curious about. What would you like to explore?",
        ]
    },
    howAreYou: {
        triggers: ['how are you', 'how r u', 'how are u', 'hows it going', 'how do you do', 'whats up', "what's up", 'how u doing', 'how are you doing'],
        responses: [
            "I'm running at peak performance! 🔋 My knowledge base is loaded with 10+ domains. What can I help you with?",
            "I'm doing great — ready to answer questions across programming, AI, databases, and more! ⚡ What's on your mind?",
            "Fantastic! My neural pathways are fully charged. 🧠 Ask me anything — I'm here to help!",
        ]
    },
    thanks: {
        triggers: ['thank you', 'thanks', 'thx', 'ty', 'thank u', 'appreciate it', 'thanks a lot', 'much appreciated'],
        responses: [
            "You're welcome! 😊 Feel free to ask me anything else.",
            "Happy to help! Let me know if there's anything more you'd like to explore.",
            "Anytime! Knowledge is meant to be shared. 💡",
            "Glad I could assist! Don't hesitate to ask more questions.",
        ]
    },
    goodbye: {
        triggers: ['bye', 'goodbye', 'see you', 'see ya', 'later', 'cya', 'peace', 'goodnight', 'good night', 'farewell'],
        responses: [
            "Goodbye! 👋 Come back anytime you need help!",
            "See you later! 🌟 Remember, I'm always here when you need me.",
            "Take care! It was great chatting with you. Until next time! 🚀",
            "Farewell! Keep learning and stay curious! 💡",
        ]
    },
    identity: {
        triggers: ['who are you', 'what are you', 'what is your name', "what's your name", 'your name', 'tell me about yourself', 'introduce yourself', 'who made you'],
        responses: [
            "I'm **NOVA AI** 🌟 — an intelligent local knowledge assistant with deep expertise across many domains:\n\n- 🖥️ **Programming & Tech** — Coding, AI, Databases\n- 🌌 **Science & Space** — Physics, Biology, Astronomy\n- 🏛️ **History & Humanities** — History, Art, Philosophy\n- 🌍 **General Knowledge** — Geography, Medicine, Finance\n\nI run entirely in your browser with a massive offline knowledge base. What would you like to learn today?",
        ]
    },
    capabilities: {
        triggers: ['what can you do', 'help me', 'what do you know', 'your capabilities', 'what topics', 'what domains', 'list topics', 'show topics'],
        responses: [
            "I can help you with a wide range of topics! Here's what I know:\n\n🖥️ **Programming** — Python, JS, React, Algorithms\n🗄️ **Databases** — SQL, MongoDB\n🤖 **AI/ML** — Neural Networks, NLP\n🌌 **Science & Space** — Physics, Biology, Astronomy\n🏛️ **History & Art** — World History, Philosophy, General Knowledge\n🌍 **General Topics** — From Troubleshooting to Medical Facts!\n\nI also **correct factual mistakes** — if you say something incorrect about tech or science, I'll politely set the record straight! 😊\n\nJust ask me anything!"
        ]
    }
};

// ─── Typo Map ─────────────────────────────────────────────────────────────────
const TYPO_MAP = {
    'javscript': 'javascript', 'javasript': 'javascript', 'javascrip': 'javascript',
    'pythn': 'python', 'pyhton': 'python', 'ptyhon': 'python', 'pyton': 'python', 'phyton': 'python',
    'recat': 'react', 'raect': 'react', 'reatc': 'react',
    'machien': 'machine', 'machin': 'machine', 'learnig': 'learning', 'learing': 'learning',
    'databse': 'database', 'datbase': 'database', 'databsae': 'database',
    'algorthm': 'algorithm', 'algoritm': 'algorithm', 'algorihm': 'algorithm',
    'progamming': 'programming', 'programing': 'programming', 'programmng': 'programming',
    'artifical': 'artificial', 'artifcial': 'artificial',
    'neurla': 'neural', 'nueral': 'neural', 'nural': 'neural',
    'functoin': 'function', 'fucntion': 'function', 'funciton': 'function',
    'closrue': 'closure', 'clousre': 'closure',
    'promies': 'promises', 'promsie': 'promise',
    'decortor': 'decorator', 'decoartor': 'decorator',
    'inheritnce': 'inheritance', 'inheretance': 'inheritance',
    'complier': 'compiler', 'copiler': 'compiler',
    'debuging': 'debugging', 'deubgging': 'debugging',
    'trnasformer': 'transformer', 'transfomer': 'transformer',
    'overfiting': 'overfitting', 'overfittig': 'overfitting',
    'concurency': 'concurrency', 'concurrecy': 'concurrency',
    'normalzation': 'normalization', 'normlization': 'normalization',
    'redus': 'redux', 'redxu': 'redux',
    'webscket': 'websocket', 'websokect': 'websocket',
    'monogdb': 'mongodb', 'mongdb': 'mongodb',
    'postresql': 'postgresql', 'postgrsql': 'postgresql',
    'typescrip': 'typescript', 'tyepscript': 'typescript',
    'microservces': 'microservices', 'microsrvices': 'microservices',
    'helo': 'hello', 'helloo': 'hello', 'hii': 'hi', 'hiii': 'hi',
    'waht': 'what', 'whta': 'what', 'hwat': 'what',
    'teh': 'the', 'adn': 'and', 'wiht': 'with', 'fro': 'for',
};

// ─── Levenshtein Distance ─────────────────────────────────────────────────────
function levenshtein(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    return matrix[b.length][a.length];
}

class NLPEngineV2 {
    constructor() {
        this.kb = {};
        this.memory = {
            userName: null,
            interests: new Set(),
            corrections: {},
            conversationHistory: []
        };
        this.allTopicKeywords = [];
        this.initKnowledge();
    }

    initKnowledge() {
        console.log('⚡ Initializing NOVA AI V2 NLP Engine...');

        // Parse .txt files
        for (const [domain, rawText] of Object.entries(rawTextDatabases)) {
            if (!rawText) continue;
            this.kb[domain] = this.kb[domain] || [];
            const chunks = rawText.split('## ').filter(Boolean);

            chunks.forEach(chunk => {
                const lines = chunk.split('\n');
                const topicName = lines[0].trim().toLowerCase();
                const content = lines.slice(1).join('\n').trim();
                if (!topicName || !content) return;

                const sections = {};
                const sectionHeaders = [
                    'definition:', 'explanation:', 'example:', 'code example:', 'common errors:',
                    'interview questions:', 'best practices:', 'real-world applications:',
                    'step-by-step tutorial:', 'follow-up questions:'
                ];
                let currentSection = null;
                let currentContent = [];

                content.split('\n').forEach(line => {
                    const lowerLine = line.toLowerCase().trim();
                    const matchedHeader = sectionHeaders.find(h => lowerLine.startsWith(h));
                    if (matchedHeader) {
                        if (currentSection) sections[currentSection] = currentContent.join('\n').trim();
                        currentSection = matchedHeader.replace(':', '').trim();
                        const afterHeader = line.substring(line.indexOf(':') + 1).trim();
                        currentContent = afterHeader ? [afterHeader] : [];
                    } else if (currentSection) {
                        currentContent.push(line);
                    }
                });
                if (currentSection) sections[currentSection] = currentContent.join('\n').trim();
                if (Object.keys(sections).length === 0) sections['explanation'] = content;

                const keywords = this.tokenize(topicName);
                this.kb[domain].push({
                    topic: topicName,
                    content,
                    sections,
                    keywords,
                    type: 'structured'
                });
                keywords.forEach(kw => { if (!this.allTopicKeywords.includes(kw)) this.allTopicKeywords.push(kw); });
            });
        }

        // Parse large .json datasets
        for (const [domain, data] of Object.entries(knowledgeBase)) {
            if (!data || !data.responses || data.responses.length === 0) continue;
            this.kb[domain] = this.kb[domain] || [];

            // Treat the whole JSON dataset as a dynamic domain entry
            const keywords = data.keywords || [domain];
            this.kb[domain].push({
                topic: domain,
                content: data.responses.join('\n'), // For searching
                responses: data.responses,
                keywords: keywords,
                type: 'dynamic'
            });

            keywords.forEach(kw => { if (!this.allTopicKeywords.includes(kw)) this.allTopicKeywords.push(kw); });
        }

        console.log(`✅ Knowledge loaded: ${Object.keys(this.kb).length} domains and ${Object.values(this.kb).flat().length} topics.`);
    }

    tokenize(text) {
        return text.toLowerCase()
            .replace(/[^\w\s]/gi, '')
            .split(/\s+/)
            .filter(w => w.length > 1 && !STOP_WORDS.has(w));
    }

    autoCorrect(text) {
        const words = text.toLowerCase().split(/\s+/);
        let corrected = false;
        const fixedWords = words.map(word => {
            if (TYPO_MAP[word]) { corrected = true; return TYPO_MAP[word]; }
            return word;
        });
        return { text: fixedWords.join(' '), wasCorrected: corrected, original: text };
    }

    // ─── NEW: Check if the user stated a misconception ────────────────────────
    checkMisconception(text) {
        const lower = text.toLowerCase();
        for (const m of MISCONCEPTIONS) {
            for (const pattern of m.patterns) {
                if (lower.includes(pattern)) {
                    return {
                        text: `💡 **Heads up! Small correction on ${m.topic}:**\n\n${m.correction}\n\n---\n*Want me to explain more about **${m.topic}**? Just ask!*`,
                        intent: 'misconception_correction'
                    };
                }
            }
        }
        return null;
    }

    checkConversational(text) {
        const lowerText = text.toLowerCase().trim();
        for (const [intent, data] of Object.entries(CONVERSATIONAL)) {
            for (const trigger of data.triggers) {
                // Use a proper word boundary regex to avoid partial matches (e.g. "sup" in "support")
                const regex = new RegExp(`\\b${trigger}\\b`, 'i');
                if (regex.test(lowerText)) {
                    const responses = data.responses;
                    return {
                        text: responses[Math.floor(Math.random() * responses.length)],
                        intent
                    };
                }
            }
        }
        return null;
    }

    extractContext(text) {
        const lowerText = text.toLowerCase();

        const nameMatch = lowerText.match(/(?:my name is|i am|call me|i'm)\s+([a-z]+)/);
        if (nameMatch && nameMatch[1].length > 1 && !STOP_WORDS.has(nameMatch[1])) {
            this.memory.userName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
            return `Nice to meet you, **${this.memory.userName}**! 🎉 I'll remember your name. How can I assist you today?`;
        }

        const interestMatch = lowerText.match(/(?:i like|i love|i am interested in|i enjoy|i prefer)\s+([a-z\s]+)/);
        if (interestMatch) {
            const interest = interestMatch[1].trim();
            if (interest.length > 2) {
                this.memory.interests.add(interest);
                const prefix = this.memory.userName ? `${this.memory.userName}, I` : 'I';
                return `${prefix}'ll remember that you enjoy **${interest}**! 🌟 I'll personalize our conversations around that.`;
            }
        }

        const correctionMatch = lowerText.match(/(?:no,?\s*|actually,?\s*|wrong,?\s*|incorrect,?\s*)(.+?)\s+(?:is|are|was|should be)\s+(.+)/);
        if (correctionMatch) {
            const trigger = correctionMatch[1].trim();
            const correction = correctionMatch[2].trim();
            if (trigger.length > 2 && correction.length > 1) {
                this.memory.corrections[trigger] = correction;
                return `Thank you for the correction! 📝 I've noted that **${trigger}** is **${correction}**. I'll remember this.`;
            }
        }

        return null;
    }

    // ─── Search Knowledge Base (returns top N matches) ────────────────────────
    searchKnowledge(tokens, topN = 5) {
        const allMatches = [];

        for (const [domain, topics] of Object.entries(this.kb)) {
            for (const item of topics) {
                let score = 0;
                let exactTopicMatch = false;

                tokens.forEach(token => {
                    if (item.topic === token || item.topic.includes(token)) { score += 8; exactTopicMatch = true; }
                    else if (item.keywords.includes(token)) score += 4;
                    if (item.content.toLowerCase().includes(token)) score += 1;
                });

                if (tokens.some(t => domain.replace('_', ' ').includes(t))) score += 3;

                if (score > 0) {
                    allMatches.push({ item, score, domain, exactTopicMatch });
                }
            }
        }

        allMatches.sort((a, b) => b.score - a.score);
        return allMatches.slice(0, topN);
    }

    fuzzySuggest(tokens) {
        let bestSuggestion = null;
        let bestDistance = Infinity;
        for (const token of tokens) {
            if (token.length < 3) continue;
            for (const keyword of this.allTopicKeywords) {
                const dist = levenshtein(token, keyword);
                if (dist <= 2 && dist < bestDistance) {
                    bestDistance = dist;
                    bestSuggestion = keyword;
                }
            }
        }
        return bestSuggestion;
    }

    // ─── Format a single topic entry ─────────────────────────────────────────
    formatSingleTopic(item, domain, tokens = []) {
        const domainLabel = domain.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const topicLabel = item.topic.replace(/\b\w/g, l => l.toUpperCase());

        // Handle Dynamic JSON datasets
        if (item.type === 'dynamic' && item.responses) {
            let validResponses = item.responses;
            const contextMatches = [];

            if (tokens && tokens.length > 0) {
                // Find responses that contain the tokens
                const matched = item.responses.filter(r => {
                    const rLower = r.toLowerCase();
                    return tokens.some(t => rLower.includes(t)) ||
                        item.keywords.some(k => rLower.includes(k) && tokens.includes(k));
                });

                if (matched.length > 0) {
                    // Sort by number of matching tokens
                    matched.sort((a, b) => {
                        const aLower = a.toLowerCase();
                        const bLower = b.toLowerCase();
                        let scoreA = tokens.filter(t => aLower.includes(t)).length;
                        let scoreB = tokens.filter(t => bLower.includes(t)).length;
                        return scoreB - scoreA;
                    });

                    // Take the top 3 most relevant sentences
                    validResponses = matched.slice(0, 3);
                    const titleWord = tokens.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(' ');
                    return `## 💡 ${domainLabel} Facts: ${titleWord}\n\n${validResponses.map(r => `• ${r}`).join('\n')}\n\n*Source: NOVA ${domainLabel} Dataset*`;
                }
            }

            // Fallback: Just return a random response if no specific keyword matched inside the sentences
            const randomPick = validResponses[Math.floor(Math.random() * validResponses.length)];
            return `## 💡 ${domainLabel} Fact\n\n${randomPick}\n\n*Source: NOVA ${domainLabel} Dataset*`;
        }

        // Handle Structured Text datasets
        const sections = item.sections || {};
        const parts = [];

        parts.push(`## 📖 ${topicLabel} *(${domainLabel})*`);

        if (sections.definition)
            parts.push(`**Definition:** ${sections.definition}`);
        if (sections.explanation)
            parts.push(`**Explanation:**\n${sections.explanation}`);
        if (sections.example)
            parts.push(`**Example:**\n${sections.example}`);
        if (sections['code example'])
            parts.push(`**Code Example:**\n${sections['code example']}`);
        if (sections['common errors'])
            parts.push(`**⚠️ Common Errors:**\n${sections['common errors']}`);
        if (sections['best practices'])
            parts.push(`**✅ Best Practices:**\n${sections['best practices']}`);
        if (sections['interview questions'])
            parts.push(`**🎯 Interview Questions:**\n${sections['interview questions']}`);

        if (!parts.slice(1).length) {
            parts.push(item.content.substring(0, 500));
        }

        return parts.join('\n\n');
    }

    // ─── Main Response Generator ──────────────────────────────────────────────
    generateResponse(inputText, contextUserName = null) {
        if (contextUserName) {
            this.memory.userName = contextUserName;
        }

        if (!inputText || !inputText.trim()) {
            return { text: "Please type a question or topic you'd like to explore! 💬", intent: 'empty' };
        }

        // Multi-language support
        const originalLang = translationEngine.detectLanguage(inputText);
        const englishInput = translationEngine.toEnglish(inputText);
        const isTranslated = originalLang !== 'en';

        this.memory.conversationHistory.push({ role: 'user', text: englishInput });

        // Step 1: Auto-correct typos
        const corrected = this.autoCorrect(englishInput);
        const processedText = corrected.text;
        let correctionNotice = '';
        if (corrected.wasCorrected && !isTranslated) {
            correctionNotice = `*(Auto-corrected: "${corrected.original}" → "${corrected.text}")*\n\n`;
        }

        let finalResponse = null;

        // Step 1.5: Check if user is asking for their own name
        const askNameMatch = processedText.match(/\b(what(?: is|'s|s) my name|who am i)\b/i);
        if (askNameMatch) {
            if (this.memory.userName) {
                finalResponse = { text: `${correctionNotice}You are **${this.memory.userName}**! 😊`, intent: 'user_identity' };
            } else {
                finalResponse = { text: `${correctionNotice}I'm not exactly sure, you haven't told me your name yet!`, intent: 'user_identity' };
            }
        }

        // Step 2: Check misconceptions FIRST (before KB search)
        if (!finalResponse) {
            const misconception = this.checkMisconception(processedText);
            if (misconception) {
                finalResponse = { text: correctionNotice + misconception.text, intent: misconception.intent };
            }
        }

        // Step 3: Conversational intents
        if (!finalResponse) {
            const conversational = this.checkConversational(processedText);
            if (conversational) {
                let personalizedText = conversational.text;
                if (this.memory.userName && Math.random() > 0.5) {
                    personalizedText = personalizedText.replace(/^(Hey|Hello|Hi|Greetings)/,
                        `$1, ${this.memory.userName}`);
                }
                finalResponse = { text: correctionNotice + personalizedText, intent: conversational.intent };
            }
        }

        // Step 4: Context / memory extraction
        if (!finalResponse) {
            const contextReply = this.extractContext(processedText);
            if (contextReply) {
                finalResponse = { text: correctionNotice + contextReply, intent: 'context_memory' };
            }
        }

        // Step 5: Check user-taught corrections
        if (!finalResponse) {
            for (const [trigger, correction] of Object.entries(this.memory.corrections)) {
                if (processedText.toLowerCase().includes(trigger)) {
                    finalResponse = {
                        text: `${correctionNotice}Based on what you taught me: **${trigger}** is **${correction}** 🧠`,
                        intent: 'learned_knowledge'
                    };
                    break;
                }
            }
        }

        // Step 6: Knowledge Base Search — multi-topic response
        if (!finalResponse) {
            const tokens = this.tokenize(processedText);
            const topMatches = this.searchKnowledge(tokens, 5);

            if (topMatches.length > 0 && topMatches[0].score >= 3) {
                const best = topMatches[0];
                // Determine if it's a broad "list" query or a specific query
                const isListQuery = /\b(all|list|topics|types|kinds|examples|overview|compare|vs|versus|difference)\b/i.test(processedText);
                const isSpecificQuery = best.score >= 8 || tokens.length <= 2;

                let prefix = correctionNotice;
                if (this.memory.userName && Math.random() > 0.7) prefix += `${this.memory.userName}, `;

                if (!isListQuery && isSpecificQuery) {
                    // Single focused response for specific queries
                    const formattedResponse = this.formatSingleTopic(best.item, best.domain, tokens);
                    // Show up to 2 related topics as compact cards
                    const others = topMatches.slice(1, 3).filter(m => m.score >= 3 && m.item.topic !== best.item.topic);
                    let relatedSection = '';
                    if (others.length > 0) {
                        relatedSection = '\n\n---\n🔗 **Related Topics You Might Like:**\n' +
                            others.map(m => {
                                const def = m.item.sections?.definition || m.item.content.substring(0, 120) + '...';
                                const lbl = m.item.topic.replace(/\b\w/g, l => l.toUpperCase());
                                return `**${lbl}:** ${def}`;
                            }).join('\n\n');
                    }
                    finalResponse = {
                        text: prefix + formattedResponse + relatedSection,
                        intent: best.domain
                    };
                } else {
                    // Multi-topic response: show all matching topics with separate explanations
                    const uniqueTopics = [];
                    const seen = new Set();
                    for (const m of topMatches) {
                        if (m.score >= 3 && !seen.has(m.item.topic)) {
                            seen.add(m.item.topic);
                            uniqueTopics.push(m);
                        }
                    }

                    const sections = uniqueTopics.map((m, i) => this.formatSingleTopic(m.item, m.domain, tokens));
                    const topicList = uniqueTopics.map(m => m.item.topic.replace(/\b\w/g, l => l.toUpperCase())).join(', ');

                    finalResponse = {
                        text: `${prefix}Here are **${uniqueTopics.length} related topics** for your query:\n*(${topicList})*\n\n---\n\n${sections.join('\n\n---\n\n')}`,
                        intent: best.domain
                    };
                }
            } else if (topMatches.length > 0 && topMatches[0].score > 0) {
                // Low confidence match
                const m = topMatches[0];
                const brief = m.item.sections?.definition || m.item.sections?.explanation || m.item.content.substring(0, 300);
                const lbl = m.item.topic.replace(/\b\w/g, l => l.toUpperCase());
                finalResponse = {
                    text: `${correctionNotice}I found something that might be related — **${lbl}**:\n\n${brief}\n\n💡 *Try being more specific for a deeper answer!*`,
                    intent: m.domain
                };
            } else {
                // No match — fuzzy suggest or discovery mode
                const suggestion = this.fuzzySuggest(tokens);
                if (suggestion) {
                    finalResponse = {
                        text: `${correctionNotice}I couldn't find an exact match, but did you mean **"${suggestion}"**? Try asking about that! 🔍`,
                        intent: 'suggestion'
                    };
                } else {
                    const fallback = ['Black holes', 'World War II', 'Python programming', 'The human brain', 'Quantum physics', 'Ancient Egypt', 'Neural networks'];
                    const picks = fallback.sort(() => Math.random() - 0.5).slice(0, 3);
                    finalResponse = {
                        text: `${correctionNotice}Hmm, I don't have a specific answer for that yet. 🤔\n\nHere are some topics I know well:\n${picks.map(s => `• **${s}**`).join('\n')}\n\nOr teach me something new: *"Actually, [topic] is [fact]"*`,
                        intent: 'discovery'
                    };
                }
            }
        }

        // Translate back if needed
        if (isTranslated && finalResponse) {
            finalResponse.text = translationEngine.fromEnglish(finalResponse.text, originalLang);
        }

        this.memory.conversationHistory.push({ role: 'ai', text: finalResponse.text });
        return finalResponse;
    }
}

export const nlpEngine = new NLPEngineV2();
