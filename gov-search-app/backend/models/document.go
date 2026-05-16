package models

import (
	"time"

	"gorm.io/gorm"
)

type Document struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Filename    string         `json:"filename"`
	FilePath    string         `json:"file_path"`
	Status      string         `json:"status"` // pending, processing, completed, failed
	TotalChunks int            `json:"total_chunks"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
