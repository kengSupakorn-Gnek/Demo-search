package controllers

import (
	"fmt"
	"gov-search-app/backend/database"
	"gov-search-app/backend/models"
	"gov-search-app/backend/services"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

func UploadDocument(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	// Create uploads directory if not exists
	uploadDir := "uploads"
	if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
		os.Mkdir(uploadDir, 0755)
	}

	// Generate a unique filename to avoid collisions
	filename := fmt.Sprintf("%d_%s", time.Now().Unix(), file.Filename)
	filePath := filepath.Join(uploadDir, filename)

	if err := c.SaveUploadedFile(file, filePath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	// Create DB entry
	doc := models.Document{
		Filename: file.Filename,
		FilePath: filePath,
		Status:   "pending",
	}

	if err := database.DB.Create(&doc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create database entry"})
		return
	}

	// Queue for processing
	services.JobQueue <- doc.ID

	c.JSON(http.StatusAccepted, doc)
}

func ListDocuments(c *gin.Context) {
	var docs []models.Document
	if err := database.DB.Order("created_at desc").Find(&docs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch documents"})
		return
	}
	c.JSON(http.StatusOK, docs)
}

func DeleteDocument(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var doc models.Document
	if err := database.DB.First(&doc, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Document not found"})
		return
	}

	// Delete from Meilisearch
	index := services.MeiliClient.Index("documents")
	_, err = index.DeleteDocumentsByFilter(fmt.Sprintf("file_id = %d", id), nil)
	if err != nil {
		fmt.Printf("Warning: Failed to delete from Meilisearch: %v\n", err)
	}

	// Delete file
	os.Remove(doc.FilePath)

	// Delete from DB
	database.DB.Delete(&doc)

	c.JSON(http.StatusOK, gin.H{"message": "Document deleted"})
}
