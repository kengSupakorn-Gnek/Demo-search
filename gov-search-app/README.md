# GovSearch Local

A high-performance local document search engine optimized for 8GB RAM. Built with Go, React, and Meilisearch.

## Tech Stack
- **Backend:** Go (Gin), SQLite (GORM), `pdftotext` (Poppler).
- **Frontend:** React (TypeScript), Vite, Tailwind CSS (v4), Lucide Icons.
- **Search Engine:** Meilisearch (Docker).

## Prerequisites
- [Docker & Docker Compose](https://www.docker.com/products/docker-desktop/)
- [Go](https://golang.org/doc/install) (1.20+)
- [Node.js & npm](https://nodejs.org/en/download/)
- **Poppler (for pdftotext):**
  - macOS: `brew install poppler`
  - Linux: `sudo apt-get install poppler-utils`

## Logic & Architecture

### 1. PDF Extraction (The "pdftotext" Advantage)
We use the `pdftotext` utility with the `-layout` flag. This ensures that even complex PDFs (with tables or multi-column layouts) maintain their visual structure during text extraction, making the indexed content much more readable and searchable.

### 2. Text Chunking (Handling Large Documents)
Since Meilisearch works best with smaller, focused documents, we don't index the entire PDF as one giant block.
- **Chunk Size:** 1,000 characters.
- **Overlap:** 100 characters (to prevent keywords from being split between chunks).
- **Benefit:** When you search, the system points you to the specific *section* of the document, rather than just the file.

### 3. Meilisearch Integration (High Performance)
- **Direct Search:** The frontend communicates directly with Meilisearch (Port 7700) using `@meilisearch/instant-meilisearch`. This bypasses the Go backend for searches, providing sub-millisecond response times.
- **Primary Key:** Explicitly set to `id` to handle complex document structures.
- **Settings:** Configured with `SearchableAttributes` (content, filename) and `FilterableAttributes` (file_id) for precise results.

## Getting Started

### 1. Start Meilisearch
```bash
docker-compose up -d
```

### 2. Start the Backend
```bash
cd backend
go run main.go
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
