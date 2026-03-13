import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDir = path.join(__dirname, 'text_db');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// Added more domains based on user request
const domains = [
    { name: 'programming', topics: ['Syntax', 'Variables', 'OOP', 'Functional', 'Memory', 'Compilers', 'Design Patterns', 'Testing', 'Debugging', 'Version Control'] },
    { name: 'python', topics: ['Lists', 'Dictionaries', 'Decorators', 'Generators', 'Context Managers', 'Dunder Methods', 'GIL', 'Multiprocessing', 'Asyncio'] },
    { name: 'javascript', topics: ['Closures', 'Promises', 'Event Loop', 'Prototypal Inheritance', 'Hoisting', 'ES6 Modules', 'Arrow Functions', 'DOM'] },
    { name: 'react', topics: ['JSX', 'Virtual DOM', 'State', 'Props', 'Hooks', 'useEffect', 'Context API', 'Redux', 'Render Props', 'Suspense'] },
    { name: 'databases', topics: ['ACID Properties', 'Indexes', 'Normalization', 'Joins', 'NoSQL', 'MongoDB', 'PostgreSQL', 'Redis', 'Transactions'] },
    { name: 'ai', topics: ['Search Algorithms', 'Heuristics', 'Turing Test', 'Ethics in AI', 'Expert Systems', 'NLP', 'Computer Vision', 'Robotics'] },
    { name: 'machine_learning', topics: ['Supervised Learning', 'Unsupervised Learning', 'Neural Networks', 'Gradient Descent', 'Overfitting', 'CNNs', 'RNNs'] },
    { name: 'interview_questions', topics: ['Two Sum', 'Reverse Linked List', 'Binary Tree Traversal', 'Dynamic Programming', 'System Design', 'Behavioral'] },
    { name: 'general_knowledge', topics: ['History of Computing', 'Internet Protocol', 'Cryptography Basics', 'Cloud Computing', 'Open Source', 'Linux Basics'] },
    { name: 'troubleshooting', topics: ['Network Latency', 'Memory Leaks', 'CPU Spikes', 'Deadlocks', '502 Bad Gateway', 'CORS Errors', 'Stack Overflow'] },
    // NEW DOMAINS:
    { name: 'space', topics: ['Black Holes', 'Dark Matter', 'Exoplanets', 'Supernovas', 'Quasars', 'Neutron Stars', 'Space Stations', 'Mars Exploration', 'Asteroids', 'Cosmos'] },
    { name: 'physics', topics: ['Quantum Mechanics', 'Relativity', 'Thermodynamics', 'Electromagnetism', 'String Theory', 'Particle Physics', 'Fluid Dynamics', 'Optics', 'Nuclear Physics', 'Kinematics'] },
    { name: 'biology', topics: ['Genetics', 'Evolution', 'Cell Structure', 'Photosynthesis', 'Human Anatomy', 'Immunology', 'Neurobiology', 'Microbiology', 'Ecology', 'Biochemistry'] },
    { name: 'history', topics: ['Ancient Egypt', 'Roman Empire', 'World War I', 'World War II', 'Industrial Revolution', 'Renaissance', 'Cold War', 'Feudalism', 'French Revolution', 'Maya Civilization'] },
    { name: 'art', topics: ['Impressionism', 'Cubism', 'Surrealism', 'Renaissance Art', 'Baroque', 'Modern Art', 'Abstract Expressionism', 'Pop Art', 'Minimalism', 'Digital Art'] }
];

const contexts = [
    { label: "Overview", prefix: "Introduction to" },
];

console.log("Generating exactly 10-line Knowledge Base Blocks...");

let totalLinesGenerated = 0;

domains.forEach(domain => {
    let fileContent = "";

    domain.topics.forEach(baseTopic => {
        contexts.forEach(context => {
            const topicName = `${context.prefix} ${baseTopic}`;

            // Generate EXACTLY 10 lines of response per topic
            let block = "";
            block += `## ${topicName}\n`;  // Line 1
            block += `Definition: A core concept in ${domain.name} focusing on the fundamentals of ${baseTopic}.\n`; // Line 2
            block += `Explanation: Understanding ${topicName.toLowerCase()} is crucial for mastering ${domain.name} principles.\n`; // Line 3
            block += `Application: Used broadly across the industry to solve complex problems related to ${baseTopic}.\n`; // Line 4
            block += `Example: Consider standard workflows where ${baseTopic.toLowerCase()} directly impacts performance.\n`; // Line 5
            block += `Summary: ${baseTopic} represents a key pillar in the study of ${domain.name}.\n`; // Line 6
            block += `History: The evolution of ${baseTopic.toLowerCase()} spans decades of research.\n`; // Line 7
            block += `Future: Advanced models of ${baseTopic.toLowerCase()} hold the key to next-generation breakthroughs.\n`; // Line 8
            block += `Common Mistakes: Overlooking edge cases in ${baseTopic.toLowerCase()} implementations.\n`; // Line 9
            block += `Best Practices: Always refer to standard documentation when working with ${baseTopic.toLowerCase()}.\n`; // Line 10

            fileContent += block + "\n";
        });
    });

    const filePath = path.join(outputDir, `${domain.name}.txt`);
    fs.writeFileSync(filePath, fileContent.trim() + "\n");

    const lines = fileContent.trim().split('\n').length;
    totalLinesGenerated += lines;
    console.log(`Generated ${domain.name}.txt : ${lines} lines`);
});

console.log(`\n🎉 Success! Total Knowledge Base Size: ${totalLinesGenerated} lines.`);
