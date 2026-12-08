// In-memory fake backend so the UI can be built and demoed without the server.
// Enable with VITE_USE_MOCK=true.
// Tip: upload a file with "fail" in its name to see the failed state.

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => new Date().toISOString();

const DATABASES = {
  summary:
    'Relational databases store data in tables made of rows and columns. Each table has a primary key that uniquely identifies every row, and tables are linked together with foreign keys.\n\nNormalization is the process of organising tables to reduce redundancy. First normal form requires atomic values, second normal form removes partial dependencies, and third normal form removes transitive dependencies.\n\nSQL joins combine rows from two tables. An inner join keeps only matching rows, while a left join keeps every row from the left table.',
  keyPoints: [
    'A primary key uniquely identifies each row in a table',
    'A foreign key references the primary key of another table',
    '1NF requires atomic values in every column',
    '3NF removes transitive dependencies',
    'INNER JOIN returns only matching rows; LEFT JOIN keeps all left rows',
  ],
  questions: [
    { questionText: 'Which normal form removes transitive dependencies?', options: ['First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Boyce-Codd Normal Form only'], correctIndex: 2, explanation: 'Third normal form removes columns that depend on other non-key columns, which are transitive dependencies.', topic: 'Normalization' },
    { questionText: 'What does a primary key guarantee?', options: ['Rows are sorted alphabetically', 'Every row can be uniquely identified', 'The table has no foreign keys', 'Columns cannot contain numbers'], correctIndex: 1, explanation: 'A primary key holds a unique, non-null value for each row, so every row can be identified.', topic: 'Keys' },
    { questionText: 'Which join returns only rows that have matching values in both tables?', options: ['INNER JOIN', 'LEFT JOIN', 'FULL OUTER JOIN', 'CROSS JOIN'], correctIndex: 0, explanation: 'An INNER JOIN keeps only the rows where the join condition matches in both tables.', topic: 'SQL Joins' },
    { questionText: 'What does first normal form (1NF) require?', options: ['No foreign keys', 'Every table has an index', 'No partial dependencies', 'Atomic values in every column'], correctIndex: 3, explanation: '1NF requires that each column holds a single, atomic value rather than a list or group.', topic: 'Normalization' },
    { questionText: 'What is a foreign key?', options: ['A key that encrypts a column', 'A second primary key in the same table', 'A column that references the primary key of another table', 'A key used only for sorting'], correctIndex: 2, explanation: 'A foreign key links a row to a row in another table by referencing that table’s primary key.', topic: 'Keys' },
    { questionText: 'Which join keeps all rows from the left table even without a match?', options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'NATURAL JOIN'], correctIndex: 1, explanation: 'A LEFT JOIN keeps every row from the left table and fills missing right-side values with NULL.', topic: 'SQL Joins' },
  ],
  flashcards: [
    ['What is a primary key?', 'A column (or set of columns) whose value uniquely identifies each row in a table.'],
    ['What is a foreign key?', 'A column that references the primary key of another table to link the two.'],
    ['What does 1NF require?', 'Every column holds a single atomic value.'],
    ['What does 2NF remove?', 'Partial dependencies on part of a composite key.'],
    ['What does 3NF remove?', 'Transitive dependencies between non-key columns.'],
    ['INNER JOIN', 'Returns only the rows that match in both tables.'],
    ['LEFT JOIN', 'Returns all rows from the left table plus matching rows from the right.'],
    ['Why normalize?', 'To reduce redundancy and avoid update anomalies.'],
  ],
};

const NETWORKING = {
  summary:
    'The OSI model describes networking as seven layers, from the physical layer up to the application layer. Each layer has its own job and talks to the layers directly above and below it.\n\nTCP is a reliable, connection-oriented transport protocol, while UDP is faster but does not guarantee delivery. IP addresses identify devices at the network layer, and DNS translates domain names into IP addresses.',
  keyPoints: [
    'The OSI model has seven layers',
    'TCP is reliable and connection-oriented; UDP is not',
    'IP addressing happens at the network layer',
    'DNS maps domain names to IP addresses',
  ],
  questions: [
    { questionText: 'How many layers does the OSI model have?', options: ['Four', 'Five', 'Seven', 'Nine'], correctIndex: 2, explanation: 'The OSI model has seven layers, from physical to application.', topic: 'OSI Model' },
    { questionText: 'Which protocol guarantees reliable delivery of data?', options: ['UDP', 'TCP', 'ICMP', 'ARP'], correctIndex: 1, explanation: 'TCP uses acknowledgements and retransmission to make delivery reliable.', topic: 'Transport Protocols' },
    { questionText: 'At which OSI layer do IP addresses operate?', options: ['Network layer', 'Data link layer', 'Transport layer', 'Session layer'], correctIndex: 0, explanation: 'IP addressing and routing belong to the network layer.', topic: 'OSI Model' },
    { questionText: 'What is the main job of DNS?', options: ['Encrypting traffic', 'Assigning MAC addresses', 'Routing packets between networks', 'Translating domain names into IP addresses'], correctIndex: 3, explanation: 'DNS resolves human-friendly domain names to the IP addresses computers use.', topic: 'DNS' },
    { questionText: 'Which transport protocol is connectionless and does not guarantee delivery?', options: ['TCP', 'UDP', 'HTTP', 'FTP'], correctIndex: 1, explanation: 'UDP sends datagrams without a connection or delivery guarantee, which makes it fast.', topic: 'Transport Protocols' },
    { questionText: 'Which device forwards packets between different networks?', options: ['Hub', 'Repeater', 'Router', 'Switch'], correctIndex: 2, explanation: 'Routers forward packets between networks based on IP addresses.', topic: 'Network Devices' },
  ],
  flashcards: [
    ['How many layers are in the OSI model?', 'Seven.'],
    ['TCP', 'Reliable, connection-oriented transport protocol.'],
    ['UDP', 'Fast, connectionless transport protocol with no delivery guarantee.'],
    ['What does DNS do?', 'Translates domain names into IP addresses.'],
    ['Network layer', 'Handles logical addressing (IP) and routing.'],
    ['Router', 'Forwards packets between different networks.'],
    ['Switch', 'Forwards frames inside a local network using MAC addresses.'],
    ['Physical layer', 'Moves raw bits over the transmission medium.'],
  ],
};

let documents = [
  { id: 'm1', fileName: 'Databases_Notes.pdf', fileType: 'pdf', status: 'ready', questionCount: 6, flashcardCount: 8,
    summaryPreview: 'Relational databases store data in tables made of rows and columns. Each table has a primary key that uniquely…',
    errorMessage: null, uploadedAt: now() },
  { id: 'm2', fileName: 'Networking_Revision.txt', fileType: 'txt', status: 'ready', questionCount: 6, flashcardCount: 8,
    summaryPreview: 'The OSI model describes networking as seven layers, from the physical layer up to the application layer…',
    errorMessage: null, uploadedAt: now() },
  { id: 'm3', fileName: 'Old_Slides.pdf', fileType: 'pdf', status: 'failed', questionCount: 0, flashcardCount: 0,
    summaryPreview: null, errorMessage: 'Text extraction failed. Try again.', uploadedAt: now() },
];

export async function listDocuments() {
  await delay(250);
  return documents.map((d) => ({ ...d }));
}

export async function uploadDocument(file, options, onProgress) {
  for (let p = 0; p <= 100; p += 20) {
    onProgress?.(p);
    await delay(120);
  }

  const id = `m${Date.now()}`;
  const ext = file.name.split('.').pop().toLowerCase();
  const doc = {
    id,
    fileName: file.name,
    fileType: ext === 'txt' ? 'txt' : 'pdf',
    status: 'processing',
    questionCount: 0,
    flashcardCount: 0,
    summaryPreview: null,
    errorMessage: null,
    uploadedAt: now(),
  };
  documents = [doc, ...documents];

  // Pretend Gemini takes a few seconds
  setTimeout(() => {
    documents = documents.map((d) => {
      if (d.id !== id) return d;
      if (file.name.toLowerCase().includes('fail')) {
        return { ...d, status: 'failed', errorMessage: 'Text extraction failed. Try again.' };
      }
      return {
        ...d,
        status: 'ready',
        questionCount: options.quiz ? DATABASES.questions.length : 0,
        flashcardCount: options.flashcards ? DATABASES.flashcards.length : 0,
        summaryPreview: options.summary ? DATABASES.summary.slice(0, 110) + '…' : null,
      };
    });
  }, 6000);

  return { ...doc };
}

const httpError = (status, message) => Object.assign(new Error(message), { response: { status, data: { message } } });

export async function getMaterial(id) {
  await delay(250);
  const doc = documents.find((d) => d.id === id);
  if (!doc) throw httpError(404, 'Document not found');
  if (doc.status === 'processing') throw httpError(409, 'This document is still being processed. Try again shortly.');
  if (doc.status === 'failed') throw httpError(409, doc.errorMessage || 'Generation failed for this document.');

  const bank = id === 'm2' ? NETWORKING : DATABASES;
  return {
    document: { ...doc },
    summary: doc.summaryPreview
      ? { id: `s-${id}`, documentId: id, content: bank.summary, keyPoints: bank.keyPoints }
      : null,
    quiz:
      doc.questionCount > 0
        ? {
            id: `q-${id}`,
            title: `${doc.fileName.replace(/\.[^.]+$/, '')} quiz`,
            timeLimit: null,
            questions: bank.questions.map((q, i) => ({ id: `${id}-q${i}`, ...q })),
          }
        : null,
    flashcards:
      doc.flashcardCount > 0 ? bank.flashcards.map(([front, back], i) => ({ id: `${id}-c${i}`, front, back })) : [],
  };
}