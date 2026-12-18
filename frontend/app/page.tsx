"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  Bot,
  FileText,
  UploadCloud,
  Send,
  Plus,
  Loader2,
  Database,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Files,
  Trash2,
  History,
MessageSquare,
} from "lucide-react";



import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Document = {
  _id: string;
  filename: string;
  totalChunks: number;
  uploadedAt?: string;
};

type Source = {
  sourceNumber: number;
  documentId: string;
  filename: string;
  chunkId: number;
  text: string;
  score: number;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
};

type ChatHistory = {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] = useState("all");

  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");

  const [uploading, setUploading] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [connected, setConnected] = useState(false);

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const [deleting, setDeleting] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [chatId, setChatId] = useState("");

  const [deletingChat, setDeletingChat] =
  useState<string | null>(null);

const [chatHistory, setChatHistory] =
  useState<ChatHistory[]>([]);

const [loadingChat, setLoadingChat] =
  useState(false);

  // Load uploaded documents
  async function loadDocuments() {
    try {
      const response = await fetch("/api/documents", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load documents");
      }

      const data = await response.json();

      setDocuments(
        Array.isArray(data.documents)
          ? data.documents
          : []
      );

      setConnected(true);
    } catch {
      setConnected(false);
      setError("Unable to connect to the backend.");
    }
  }

  // Load documents when website opens
useEffect(() => {
  void loadDocuments();
  void loadChatHistory();
}, []);

  // Automatically scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, thinking]);

  // Upload multiple documents
 async function uploadFiles(files: File[]) {
  if (!files.length || uploading) return;

  setUploading(true);
  setError("");
  setStatus("");

  const failures: string[] = [];
  let successful = 0;

  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Allow only PDF files

      if (!file.name.toLowerCase().endsWith(".pdf")) {
        failures.push(
          `${file.name}: Only PDF files are supported`
        );
        continue;
      }

      // Maximum file size: 5 MB

      if (file.size > 5 * 1024 * 1024) {
        failures.push(
          `${file.name}: Maximum size is 5 MB`
        );
        continue;
      }

      setStatus(
        `Processing ${i + 1}/${files.length}: ${file.name}`
      );

      const formData = new FormData();

      formData.append("pdf", file);

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.message || "Upload failed"
          );
        }

        successful++;

      } catch (err) {
        failures.push(
          `${file.name}: ${
            err instanceof Error
              ? err.message
              : "Upload failed"
          }`
        );
      }
    }

    setStatus(
      `${successful} PDF(s) processed successfully`
    );

    if (failures.length) {
      setError(failures.join("\n"));
    }

    await loadDocuments();

  } finally {
    setUploading(false);
  }
}
  // Send question to backend
  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = question.trim();

    if (!input || thinking || uploading || loadingChat) return;

    if (!documents.length) {
      setError("Please upload a document first.");
      return;
    }

    setError("");
    setThinking(true);
    setQuestion("");

    const currentChatId = chatId || crypto.randomUUID();

setChatId(currentChatId);

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({

  chatId: currentChatId,

  question: input,

  ...(selectedDocument !== "all"
    ? { documentId: selectedDocument }
    : {}),

}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Answer generation failed"
        );
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),

        role: "assistant",

        content:
          data.answer || "No answer was generated.",

        sources: Array.isArray(data.sources)
          ? data.sources
          : [],
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

      setChatId(data.chatId || currentChatId);

await loadChatHistory();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

      setQuestion(input);
    } finally {
      setThinking(false);
    }
  }

  async function deleteDocument(document: Document) {

  if (deleting || thinking || uploading) return;

  const confirmed = window.confirm(
    `Permanently delete "${document.filename}" and its embeddings?`
  );

  if (!confirmed) return;

  setDeleting(document._id);
  setError("");
  setStatus("");

  try {

    const response = await fetch(
      `/api/documents/${document._id}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Document deletion failed"
      );
    }

    if (selectedDocument === document._id) {
      setSelectedDocument("all");
    }

    setStatus("Document deleted successfully");

    await loadDocuments();

  } catch (err) {

    setError(
      err instanceof Error
        ? err.message
        : "Unable to delete document"
    );

  } finally {

    setDeleting(null);

  }
}

async function deleteChat(id: string) {

  if (
    deletingChat ||
    thinking ||
    uploading ||
    loadingChat
  ) return;

  const confirmed = window.confirm(
    "Permanently delete this conversation?"
  );

  if (!confirmed) return;

  setDeletingChat(id);

  setError("");

  try {

    const response = await fetch(
      `/api/chats/${id}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.error ||
        data.message ||
        "Unable to delete conversation"
      );
    }

    if (chatId === id) {

      setChatId("");

      setMessages([]);

      setQuestion("");
    }

    await loadChatHistory();

    setStatus(
      "Conversation deleted successfully."
    );

  } catch (error) {

    setError(
      error instanceof Error
        ? error.message
        : "Unable to delete conversation"
    );

  } finally {

    setDeletingChat(null);
  }
}

// Load saved conversations
async function loadChatHistory() {

  try {

    const response = await fetch("/api/chats", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Unable to load chat history");
    }

    const data = await response.json();

    setChatHistory(
      Array.isArray(data.chats)
        ? data.chats
        : []
    );

  } catch {

    setError("Unable to retrieve chat history");

  }
}

// Open saved conversation
async function openChat(id: string) {

  if (thinking || loadingChat) return;

  setLoadingChat(true);
  setError("");

  try {

    const response = await fetch(`/api/chats/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Unable to load conversation");
    }

    const data = await response.json();

    setChatId(id);

    setMessages(
      Array.isArray(data.messages)
        ? data.messages
        : []
    );

    setQuestion("");

  } catch {

    setError("Unable to open conversation");

  } finally {

    setLoadingChat(false);

  }
}

  // Clear current chat
  function newChat() {

  if (thinking || loadingChat) return;

  setChatId("");

  setMessages([]);

  setQuestion("");

  setError("");

}

  return (
    <main className="flex min-h-screen flex-col bg-[#080d17] text-slate-100 md:h-screen md:flex-row md:overflow-hidden">

      {/* Sidebar */}

      <aside className="flex w-full shrink-0 flex-col border-b border-slate-800 bg-[#0e1523] p-5 md:h-screen md:w-80 md:border-b-0 md:border-r">

        {/* Application logo */}

        <div className="mb-8 flex items-center gap-3">

          <div className="rounded-xl bg-indigo-600 p-3">
            <Bot size={27} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              RAG Assistant
            </h1>

            <p className="text-xs text-slate-400">
              Intelligent document chatbot
            </p>
          </div>

        </div>

        {/* New chat */}

        <button
          onClick={newChat}
          disabled={thinking}
          className="mb-6 flex items-center justify-center gap-2 rounded-xl border border-slate-700 py-3 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus size={18} />
          New Chat
        </button>

        {/* Document management */}

        <div className="mb-3 flex items-center justify-between">

          <h2 className="font-semibold">
            My Documents
          </h2>

          <button
            onClick={() => void loadDocuments()}
            title="Refresh documents"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
          >
            <RefreshCw size={16} />
          </button>

        </div>

        {/* Upload area */}

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}

          onDragLeave={() => setDragging(false)}

          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);

            if (!uploading) {
              void uploadFiles(
                Array.from(event.dataTransfer.files)
              );
            }
          }}

          className={`mb-4 rounded-xl border-2 border-dashed p-5 text-center transition ${
            dragging
              ? "border-indigo-400 bg-indigo-500/10"
              : "border-slate-700"
          }`}
        >

          <UploadCloud
            size={30}
            className="mx-auto mb-3 text-indigo-400"
          />

          <p className="text-sm font-medium">
            Drag and drop documents
          </p>

          <p className="mt-1 text-xs text-slate-500">
            PDF, DOCX, TXT - Maximum 5 MB per file
          </p>

          <input
  ref={fileInputRef}
  type="file"
  accept=".pdf,application/pdf"
  multiple
  disabled={uploading}
  className="hidden"
  onChange={(event) => {
    const files = Array.from(
      event.target.files || []
    );

    void uploadFiles(files);

    event.target.value = "";
  }}
/>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2
                  size={16}
                  className="animate-spin"
                />
                Processing...
              </>
            ) : (
              <>
                <UploadCloud size={16} />
                Upload documents
              </>
            )}
          </button>

        </div>

        {/* Upload status */}

        {status && (
          <div className="mb-4 break-words rounded-lg border border-emerald-800 bg-emerald-950/40 p-3 text-xs text-emerald-400">
            {status}
          </div>
        )}

        {/* Uploaded documents */}

        <div className="max-h-64 flex-1 space-y-2 overflow-y-auto md:max-h-none">

          <button
            onClick={() => setSelectedDocument("all")}
            disabled={thinking}
            className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${
              selectedDocument === "all"
                ? "border border-indigo-500 bg-indigo-500/15"
                : "bg-slate-800/50 hover:bg-slate-800"
            }`}
          >
            <Files size={20} className="shrink-0 text-indigo-400" />

            <div>
              <p className="text-sm font-medium">
                All Documents
              </p>

              <p className="text-xs text-slate-400">
                {documents.length} documents
              </p>
            </div>
          </button>

          {documents.map((document) => (

  <div
    key={document._id}

    className={`flex items-center gap-2 rounded-xl p-3 transition ${
      selectedDocument === document._id
        ? "border border-indigo-500 bg-indigo-500/15"
        : "bg-slate-800/50 hover:bg-slate-800"
    }`}
  >

    <button
      onClick={() =>
        setSelectedDocument(document._id)
      }

      disabled={thinking || deleting !== null}

      className="flex min-w-0 flex-1 items-center gap-3 text-left"
    >

      <FileText
        size={21}
        className="shrink-0 text-red-400"
      />

      <div className="min-w-0 flex-1">

        <p className="truncate text-sm font-medium">
          {document.filename}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {document.totalChunks} chunks
        </p>

      </div>

    </button>

    <button
      onClick={() => void deleteDocument(document)}

      disabled={
        deleting !== null ||
        thinking ||
        uploading
      }

      title={`Delete ${document.filename}`}

      className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
    >

      {deleting === document._id ? (

        <Loader2
          size={16}
          className="animate-spin"
        />

      ) : (

        <Trash2 size={16} />

      )}

    </button>

  </div>

))}

          {!documents.length && (
            <p className="p-3 text-center text-xs text-slate-500">
              No documents uploaded yet.
            </p>
          )}

        </div>

        {/* Persistent chat history */}

<div className="mt-5 border-t border-slate-800 pt-4">

  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">

    <History size={18} />

    Chat History

  </h2>

  <div className="max-h-48 space-y-2 overflow-y-auto">

    {chatHistory.map((chat) => (

  <div
    key={chat._id}

    className={`flex items-center gap-2 rounded-lg p-2 transition ${
      chatId === chat._id
        ? "bg-indigo-500/20"
        : "hover:bg-slate-800"
    }`}
  >

    <button
      type="button"

      onClick={() => openChat(chat._id)}

      disabled={
        thinking ||
        uploading ||
        loadingChat ||
        !!deletingChat
      }

      className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm text-slate-300"
    >

      <MessageSquare
        size={16}
        className="shrink-0"
      />

      <span className="truncate">
        {chat.title}
      </span>

    </button>

    <button
      type="button"

      onClick={() => deleteChat(chat._id)}

      disabled={
        thinking ||
        uploading ||
        loadingChat ||
        !!deletingChat
      }

      title="Delete conversation"

      aria-label="Delete conversation"

      className="rounded-md p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
    >

      {deletingChat === chat._id ? (

        <Loader2
          size={15}
          className="animate-spin"
        />

      ) : (

        <Trash2 size={15} />

      )}

    </button>

  </div>

))}

    {!chatHistory.length && (

      <p className="text-center text-xs text-slate-500">

        No previous conversations.

      </p>

    )}

  </div>

</div>

        {/* Database status */}

        <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-4 text-xs">

          <Database size={16} className="text-emerald-400" />

          <span className="text-slate-400">
            MongoDB document storage
          </span>

        </div>

      </aside>

      {/* Main chat area */}

      <section className="flex min-w-0 flex-1 flex-col md:min-h-0">

        {/* Header */}

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0e1523] px-5 py-4">

          <div>

            <h2 className="text-lg font-semibold">
              Chat with Documents
            </h2>

            <p className="text-sm text-slate-400">
              Powered by Gemini and MongoDB
            </p>

          </div>

          <div
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs ${
              connected
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >

            <span
              className={`h-2 w-2 rounded-full ${
                connected
                  ? "bg-emerald-400"
                  : "bg-red-400"
              }`}
            />

            {connected ? "Connected" : "Disconnected"}

          </div>

        </header>

        {/* Selected document information */}

        <div className="border-b border-slate-800 px-5 py-3 text-sm text-slate-400">

          Searching:

          <span className="ml-2 font-medium text-indigo-400">

            {selectedDocument === "all"
              ? "All documents"
              : documents.find(
                  (document) =>
                    document._id === selectedDocument
                )?.filename || "Selected document"}

          </span>

        </div>

        {/* Chat messages */}

        <div className="min-h-[400px] flex-1 overflow-y-auto px-4 py-6 md:min-h-0 md:px-8">

          <div className="mx-auto max-w-4xl">

            {/* Empty chat screen */}

            {messages.length === 0 && (

              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">

                <div className="mb-5 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5">
                  <Bot
                    size={46}
                    className="text-indigo-400"
                  />
                </div>

                <h2 className="mb-3 text-3xl font-bold">
                  Chat with your knowledge
                </h2>

                <p className="max-w-md text-slate-400">
                  Upload documents and ask questions.
                  Receive AI-generated answers based
                  on your documents.
                </p>

                <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">

                  {[
                    "Summarize the document",
                    "What are the key points?",
                    "Explain the main concepts",
                    "Generate important questions",
                  ].map((suggestion) => (

                    <button
                      key={suggestion}

                      onClick={() =>
                        setQuestion(suggestion)
                      }

                      className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-left text-sm text-slate-300 hover:border-indigo-500"
                    >

                      <BookOpen
                        size={17}
                        className="mb-2 text-indigo-400"
                      />

                      {suggestion}

                    </button>

                  ))}

                </div>

              </div>

            )}

            {/* Render messages */}

            <div className="space-y-6">

              {messages.map((message) => (

                <div
                  key={message.id}

                  className={`flex ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {message.role === "assistant" && (

                    <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600">
                      <Bot size={20} />
                    </div>

                  )}

                  <div
                    className={`max-w-[90%] rounded-2xl p-4 ${
                      message.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-800 bg-[#111b2b]"
                    }`}
                  >

                    {message.role === "user" ? (

                      <p className="whitespace-pre-wrap break-words">
                        {message.content}
                      </p>

                    ) : (

                      <>

                        <div className="space-y-3 break-words text-sm leading-7 text-slate-200 [&_h1]:text-xl [&_h2]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-950 [&_pre]:p-3">

                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                          >
                            {message.content}
                          </ReactMarkdown>

                        </div>

                        {/* Retrieved document sources */}

                        {!!message.sources?.length && (

                          <div className="mt-5 border-t border-slate-700 pt-4">

                            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-indigo-300">

                              <BookOpen size={16} />

                              Document Sources

                            </h3>

                            <div className="space-y-2">

                              {message.sources.map((source) => (

                                <details
                                  key={`${source.documentId}-${source.chunkId}-${source.sourceNumber}`}

                                  className="rounded-lg border border-slate-700 bg-slate-900/60 p-3"
                                >

                                  <summary className="cursor-pointer break-words text-xs text-slate-300">

                                    Source {source.sourceNumber}
                                    {" — "}
                                    {source.filename}

                                  </summary>

                                  <p className="mt-3 text-xs leading-6 text-slate-400">
                                    {source.text}
                                  </p>

                                  <p className="mt-2 text-xs text-emerald-400">

                                    Similarity score:{" "}

                                    {source.score.toFixed(3)}

                                  </p>

                                </details>

                              ))}

                            </div>

                          </div>

                        )}

                      </>

                    )}

                  </div>

                </div>

              ))}

            </div>

            {/* Loading response */}

            {thinking && (

              <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">

                <Loader2
                  size={21}
                  className="animate-spin text-indigo-400"
                />

                Searching documents and generating answer...

              </div>

            )}

            <div ref={messagesEndRef} />

          </div>

        </div>

        {/* Question input area */}

        <div className="border-t border-slate-800 bg-[#0e1523] p-4">

          <div className="mx-auto max-w-4xl">

            {error && (

              <div className="mb-3 flex items-start gap-2 whitespace-pre-wrap rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-400">

                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                {error}

              </div>

            )}

            <form
              onSubmit={sendMessage}
              className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-[#080d17] p-3 focus-within:border-indigo-500"
            >

              <input
                type="text"

                value={question}

                maxLength={2000}

                onChange={(event) =>
                  setQuestion(event.target.value)
                }

                placeholder="Ask anything about your documents..."

                className="min-w-0 flex-1 bg-transparent px-2 text-sm text-white outline-none placeholder:text-slate-500"
              />

              <button
                type="submit"

                disabled={
                  thinking ||
                  uploading ||
                  !question.trim()
                }

                className="rounded-xl bg-indigo-600 p-3 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
              >

                {thinking ? (

                  <Loader2
                    size={20}
                    className="animate-spin"
                  />

                ) : (

                  <Send size={20} />

                )}

              </button>

            </form>

            <p className="mt-3 text-center text-xs text-slate-500">

              AI-generated answers may contain errors.
              Verify the document sources.

            </p>

          </div>

        </div>

      </section>

    </main>
  );
}