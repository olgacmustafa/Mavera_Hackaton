package main

import (
	"archive/zip"
	"bytes"
	"errors"
	"io"
	"path"
	"strings"
)

// Only reads .env data. No file extraction, executable launch or external upload.
func decodeImport22(raw []byte) (M, error) {
	if len(raw) == 0 {
		return nil, errors.New("Dosya boş.")
	}
	if len(raw) >= 4 && string(raw[:2]) == "PK" {
		z, e := zip.NewReader(bytes.NewReader(raw), int64(len(raw)))
		if e != nil {
			return nil, errors.New("ZIP dosyası okunamadı.")
		}
		var chosen *zip.File
		for _, f := range z.File {
			if path.Base(strings.ReplaceAll(f.Name, "\\", "/")) != ".env" || f.FileInfo().IsDir() {
				continue
			}
			if chosen != nil {
				return nil, errors.New("ZIP içinde birden fazla .env var; arkadaşının kullandığı .env dosyasını doğrudan seç.")
			}
			chosen = f
		}
		if chosen == nil {
			return nil, errors.New("ZIP içinde .env bulunamadı. Arkadaşının çalışan uygulama klasöründeki .env dosyasını seç.")
		}
		if chosen.UncompressedSize64 > 20000 {
			return nil, errors.New("Ayar dosyası çok büyük.")
		}
		r, e := chosen.Open()
		if e != nil {
			return nil, errors.New("ZIP içindeki ayarlar okunamadı.")
		}
		defer r.Close()
		raw, e = io.ReadAll(io.LimitReader(r, 20001))
		if e != nil {
			return nil, errors.New("ZIP içindeki ayarlar okunamadı.")
		}
	}
	if len(raw) > 20000 {
		return nil, errors.New("Ayar dosyası çok büyük.")
	}
	allow := map[string]string{"ESITAI_API_URL": "apiUrl21", "ESITAI_API_KEY": "apiKey21", "ESITAI_PHONE_NUMBER": "studentPhone21", "ESITAI_GSM_BASE_URL": "gsmGateway21", "ESITAI_GSM_USERNAME": "gsmUser21", "ESITAI_GSM_PASSWORD": "gsmPass21", "ESITAI_CENTRAL_PHONE_NUMBER": "gsmCentral21", "GEMINI_API_KEY": "gemKey21"}
	fields := M{}
	for _, line := range strings.Split(strings.TrimPrefix(string(raw), "\ufeff"), "\n") {
		k, v, ok := strings.Cut(strings.TrimSpace(line), "=")
		if !ok {
			continue
		}
		id := allow[strings.TrimSpace(k)]
		if id == "" {
			continue
		}
		v = strings.TrimSpace(v)
		if len(v) >= 2 && (v[0] == '"' && v[len(v)-1] == '"' || v[0] == '\'' && v[len(v)-1] == '\'') {
			v = v[1 : len(v)-1]
		}
		if len(v) > 2048 {
			return nil, errors.New("Ayar değeri çok uzun.")
		}
		if v != "" {
			fields[id] = v
		}
	}
	if len(fields) == 0 {
		return nil, errors.New("Dosyada uyumlu bağlantı bilgisi bulunamadı.")
	}
	mode := "central"
	if fields["gsmGateway21"] != nil || fields["gsmCentral21"] != nil {
		mode = "gsm"
	} else if fields["gemKey21"] != nil {
		mode = "gemini"
	}
	return M{"fields": fields, "mode": mode}, nil
}
