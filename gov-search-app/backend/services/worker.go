package services

import (
	"fmt"
	"gov-search-app/backend/database"
	"gov-search-app/backend/models"
	"log"
	"time"
)

var JobQueue = make(chan uint, 100)

func StartWorker() {
	go func() {
		for docID := range JobQueue {
			processDocument(docID)
		}
	}()
}

func processDocument(docID uint) {
	var doc models.Document
	if err := database.DB.First(&doc, docID).Error; err != nil {
		log.Printf("Worker: Document %d not found: %v", docID, err)
		return
	}

	// Update status to processing
	database.DB.Model(&doc).Update("status", "processing")

	log.Printf("Worker: Processing document %d (%s)", docID, doc.Filename)

	text, err := ExtractTextFromPDF(doc.FilePath)
	if err != nil {
		log.Printf("Worker: Failed to extract text from %s: %v", doc.Filename, err)
		database.DB.Model(&doc).Update("status", "failed")
		return
	}

	// Chunk the text
	chunks := ChunkText(text, 1000, 100)
	docChunks := make([]DocumentChunk, len(chunks))
	
	now := time.Now().Unix()
	for i, content := range chunks {
		docChunks[i] = DocumentChunk{
			ID:        fmt.Sprintf("%d_%d", doc.ID, i),
			FileID:    doc.ID,
			Filename:  doc.Filename,
			Content:   content,
			ChunkIdx:  i,
			CreatedAt: now,
		}
	}

	// Index in Meilisearch
	index := MeiliClient.Index("documents")
	_, err = index.AddDocuments(docChunks, nil)
	if err != nil {
		log.Printf("Worker: Failed to index document %d: %v", doc.ID, err)
		database.DB.Model(&doc).Update("status", "failed")
		return
	}

	// Update document status
	database.DB.Model(&doc).Updates(map[string]interface{}{
		"status":       "completed",
		"total_chunks": len(chunks),
	})

	log.Printf("Worker: Successfully processed document %d", docID)
}
