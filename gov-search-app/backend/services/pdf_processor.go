package services

import (
	"bytes"
	"os/exec"
	"github.com/dslipak/pdf"
)

type DocumentChunk struct {
	ID        string `json:"id"` // fileid_chunkindex
	FileID    uint   `json:"file_id"`
	Filename  string `json:"filename"`
	Content   string `json:"content"`
	ChunkIdx  int    `json:"chunk_index"`
	CreatedAt int64  `json:"created_at"`
}

func ExtractTextFromPDF(path string) (string, error) {
	// Try using pdftotext (from poppler) for high-quality extraction
	cmd := exec.Command("pdftotext", "-layout", "-enc", "UTF-8", path, "-")
	var out bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &stderr

	err := cmd.Run()
	if err == nil {
		return out.String(), nil
	}

	// Fallback to basic extraction if pdftotext fails or is not found
	r, err := pdf.Open(path)
	if err != nil {
		return "", err
	}
	
	var buf bytes.Buffer
	b, err := r.GetPlainText()
	if err != nil {
		return "", err
	}
	buf.ReadFrom(b)
	return buf.String(), nil
}

func ChunkText(text string, chunkSize int, overlap int) []string {
	var chunks []string
	if len(text) <= chunkSize {
		return []string{text}
	}

	for i := 0; i < len(text); i += (chunkSize - overlap) {
		end := i + chunkSize
		if end > len(text) {
			end = len(text)
		}
		chunks = append(chunks, text[i:end])
		if end == len(text) {
			break
		}
	}
	return chunks
}
