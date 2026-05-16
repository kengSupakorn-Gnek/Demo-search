package main

import (
	"gov-search-app/backend/controllers"
	"gov-search-app/backend/database"
	"gov-search-app/backend/services"
	"log"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize Database
	if _, err := os.Stat("database"); os.IsNotExist(err) {
		os.Mkdir("database", 0755)
	}
	database.InitDB()

	// Initialize Meilisearch
	services.InitMeilisearch()

	// Start Background Worker
	services.StartWorker()

	// Setup Router
	r := gin.Default()

	// CORS Configuration
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Routes
	api := r.Group("/api")
	{
		api.POST("/upload", controllers.UploadDocument)
		api.GET("/documents", controllers.ListDocuments)
		api.DELETE("/documents/:id", controllers.DeleteDocument)
	}

	// Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Server starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to run server:", err)
	}
}
