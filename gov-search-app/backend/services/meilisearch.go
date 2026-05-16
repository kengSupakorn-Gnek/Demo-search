package services

import (
	"log"
	"os"

	"github.com/meilisearch/meilisearch-go"
)

var MeiliClient meilisearch.ServiceManager

func InitMeilisearch() {
	host := os.Getenv("MEILI_HOST")
	if host == "" {
		host = "http://localhost:7700"
	}
	apiKey := os.Getenv("MEILI_MASTER_KEY")
	if apiKey == "" {
		apiKey = "masterKey123"
	}

	MeiliClient = meilisearch.New(host, meilisearch.WithAPIKey(apiKey))

	// Ensure index exists and configure it
	index := MeiliClient.Index("documents")
	
	// Set primary key explicitly using UpdateIndex
	_, err := index.UpdateIndex(&meilisearch.UpdateIndexRequestParams{
		PrimaryKey: "id",
	})
	if err != nil {
		log.Printf("Warning: Failed to set primary key: %v", err)
	}

	// Configure settings with Embedders for Semantic Search
	_, err = index.UpdateSettings(&meilisearch.Settings{
		SearchableAttributes: []string{"content", "filename"},
		FilterableAttributes: []string{"file_id"},
		SortableAttributes:   []string{"created_at"},
		Embedders: map[string]meilisearch.Embedder{
			"default": {
				Source: "huggingFace",
				Model:  "sentence-transformers/all-MiniLM-L6-v2",
			},
		},
	})
	if err != nil {
		log.Printf("Warning: Failed to configure Meilisearch settings: %v", err)
	}
}
