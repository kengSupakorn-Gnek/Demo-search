package database

import (
	"gov-search-app/backend/models"
	"log"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	var err error
	DB, err = gorm.Open(sqlite.Open("database/govsearch.db"), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Auto migrate the models
	err = DB.AutoMigrate(&models.Document{})
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}
}
