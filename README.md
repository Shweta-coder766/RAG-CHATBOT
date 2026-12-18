# RAG-CHATBOT — AI-Powered RAG ASSISTANT

An intelligent document chatbot that allows users to upload
multiple PDF documents and ask natural-language questions
based on their contents.

The application uses Retrieval-Augmented Generation (RAG),
Google Gemini, vector embeddings and local SQLite storage
to generate document-grounded responses with source references.

## Features

- Multiple PDF uploads
- Drag-and-drop document uploading
- PDF text extraction
- Text chunking with overlap
- Embedding generation
- Semantic search using cosine similarity
- Document-grounded AI responses
- Source references
- Search across individual or multiple PDFs
- Persistent conversation history
- Conversational memory
- Document deletion
- Conversation deletion
- Duplicate document detection
- Local database storage

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| TypeScript | Frontend development |
| Tailwind CSS | User interface styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| Multer | PDF file uploads |
| PDF-Parse | PDF text extraction |
| Google Gemini | AI answer generation |
| Gemini Embeddings | Text vector representation |
| SQLite | Local persistent database |
| Cosine Similarity | Semantic retrieval |
| Git | Version control |

## System Architecture

```mermaid
flowchart TD
    A[PDF Upload] --> B[Text Extraction]
    B --> C[Text Chunking]
    C --> D[Gemini Embedding API]
    D --> E[(SQLite Database)]

    F[User Question] --> G[Conversation Memory]
    G --> H[Question Embedding]
    H --> I[Cosine Similarity Search]
    E --> I
    I --> J[Relevant Document Chunks]
    J --> K[Gemini LLM]
    K --> L[Answer with Source References]
    L --> M[Frontend]
    L --> N[(Chat History)]
```

## How It Works

1. The user uploads a PDF document.
2. The backend extracts readable text from the document.
3. The text is divided into overlapping chunks.
4. Each chunk is converted into a numerical embedding.
5. Document chunks and embeddings are stored in SQLite.
6. The user's question is converted into an embedding.
7. Cosine similarity identifies relevant document chunks.
8. Retrieved chunks are supplied to Gemini as context.
9. Gemini generates an answer using the retrieved information.
10. The conversation and its source references are saved.

## Project Structure

```text
RAG-CHATBOT/
|
|-- frontend/
|   |-- app/
|   |   |-- page.tsx
|   |   |-- layout.tsx
|   |   |-- globals.css
|   |-- next.config.ts
|   |-- package.json
|
|-- index.js
|-- package.json
|-- env.example
|-- .gitignore
|-- README.md
```

The local database file, rag_chatbot.db, is created
automatically when the backend starts.

## Installation

### Prerequisites

- Node.js with built-in node:sqlite support
- npm
- Google Gemini API key
- Git
- Internet access for Gemini API requests

### Install Backend Dependencies

```bash
npm install
```

### Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Environment Configuration

Create a .env file in the root project directory.

```env
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
EMBEDDING_MODEL=gemini-embedding-2
```

Use Gemini models available to your API account.

Never commit your API credentials to GitHub.

### Run Backend

From the root project directory:

```bash
node index.js
```

Backend URL:

http://127.0.0.1:3000

### Run Frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Frontend URL:

http://localhost:3001

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Application health |
| GET | /test-db | Database status |
| GET | /test-ai | Gemini connection test |
| GET | /test-embedding | Embedding generation test |
| POST | /upload | Upload and process PDF |
| GET | /documents | List uploaded documents |
| GET | /embeddings | View stored embeddings |
| POST | /search | Keyword search |
| POST | /semantic-search | Semantic document retrieval |
| POST | /chat | Generate RAG response |
| GET | /chats | Retrieve chat history |
| GET | /chats/:chatId | Open conversation |
| DELETE | /chats/:chatId | Delete conversation |
| DELETE | /documents/:documentId | Delete document |
| GET | /debug-rag | Database diagnostics |

## Database Design

### pdf_chunks

Stores:

- Document ID
- Chunk ID
- Filename
- Extracted text
- Vector embedding
- Embedding model
- Upload timestamp

### chat_history

Stores:

- Conversation ID
- Conversation title
- User questions
- Assistant responses
- Document references
- Creation and update timestamps

## Example

User question:

What is TCP?

AI response:

TCP is a connection-oriented transport protocol that
provides reliable, ordered delivery of data.

The chatbot also displays the corresponding document
references used to generate the answer.

## Current Limitations

- Supports text-based PDF documents only.
- Maximum upload size is 25 MB per PDF.
- Maximum of 100 text chunks per uploaded PDF.
- Each chunk contains up to 200 words with a 40-word overlap.
- Multiple PDF uploads are supported.
- Scanned PDFs require additional OCR support.
- Gemini requires an internet connection and API access.
- Local cosine similarity is intended for smaller document collections.
- Larger documents may require splitting due to the chunk limit.
- AI-generated responses may contain errors.
- Designed as a local single-user application.
- Authentication and production security are not implemented.

## Future Improvements

- Hybrid keyword and semantic retrieval
- Advanced document chunking
- OCR support
- Page-level source citations
- Voice-to-text input
- RAG evaluation metrics
- User authentication
- Deployment and scalability

## Privacy

PDF chunks, embeddings and conversation history
are stored locally using SQLite.

Text chunks, questions and retrieved context
are sent to Google Gemini for AI processing.

The local database, API credentials and private PDF
files must not be committed to a public repository.

## Author

Shweta Patil

Computer Engineering Student | AI and Generative AI Enthusiast