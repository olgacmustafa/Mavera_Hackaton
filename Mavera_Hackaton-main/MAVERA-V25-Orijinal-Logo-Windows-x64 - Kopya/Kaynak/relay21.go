package main

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strconv"
	"strings"
	"sync"
	"time"
)

const relayChunk21 = 70
const relayMax21 = 30

var studentSMS21 sync.Mutex

type relayPacket21 struct {
	Kind string          `json:"kind"`
	Data json.RawMessage `json:"data"`
}
type relayFrame21 struct {
	Kind, ID, Data string
	Index, Total   int
}
type relayAssembly21 struct {
	Kind  string
	Total int
	Parts map[int]string
	At    time.Time
}

func randomID21() string {
	b := make([]byte, 6)
	if _, e := rand.Read(b); e != nil {
		panic("Rastgele kimlik üretilemedi")
	}
	return hex.EncodeToString(b)
}
func frameEncode21(kind, id string, b []byte) ([]string, error) {
	if len(b) > 32768 {
		return nil, errors.New("GSM isteği çok büyük.")
	}
	var buf bytes.Buffer
	z, _ := gzip.NewWriterLevel(&buf, gzip.BestCompression)
	_, e := z.Write(b)
	if e != nil {
		return nil, e
	}
	z.Close()
	coded := base64.RawURLEncoding.EncodeToString(buf.Bytes())
	total := (len(coded) + relayChunk21 - 1) / relayChunk21
	if total < 1 || total > relayMax21 {
		return nil, errors.New("GSM mesajı 30 parça sınırını aşıyor. Daha kısa bir soru sor veya internet modunu kullan.")
	}
	var out []string
	for i := 0; i < total; i++ {
		end := min(len(coded), (i+1)*relayChunk21)
		out = append(out, fmt.Sprintf("M21 %s %s %d/%d %s", kind, id, i+1, total, coded[i*relayChunk21:end]))
	}
	return out, nil
}
func parseFrame21(s string) (relayFrame21, bool) {
	a := strings.Fields(strings.TrimSpace(s))
	if len(a) != 5 || a[0] != "M21" || (a[1] != "Q" && a[1] != "R" && a[1] != "E") || len(a[2]) != 12 || len(a[4]) > relayChunk21 {
		return relayFrame21{}, false
	}
	if _, e := hex.DecodeString(a[2]); e != nil {
		return relayFrame21{}, false
	}
	pair := strings.Split(a[3], "/")
	if len(pair) != 2 {
		return relayFrame21{}, false
	}
	i, e := strconv.Atoi(pair[0])
	if e != nil {
		return relayFrame21{}, false
	}
	n, e := strconv.Atoi(pair[1])
	if e != nil || n < 1 || n > relayMax21 || i < 1 || i > n {
		return relayFrame21{}, false
	}
	for _, c := range a[4] {
		if !(c >= 'A' && c <= 'Z' || c >= 'a' && c <= 'z' || c >= '0' && c <= '9' || c == '-' || c == '_') {
			return relayFrame21{}, false
		}
	}
	return relayFrame21{a[1], a[2], a[4], i, n}, true
}
func (a *relayAssembly21) add(f relayFrame21) ([]byte, bool, error) {
	if a.Total == 0 {
		a.Kind = f.Kind
		a.Total = f.Total
		a.Parts = map[int]string{}
		a.At = time.Now()
	}
	if a.Kind != f.Kind || a.Total != f.Total {
		return nil, false, errors.New("GSM parça başlığı uyuşmuyor.")
	}
	if v, ok := a.Parts[f.Index]; ok && v != f.Data {
		return nil, false, errors.New("GSM parçası çelişkili.")
	}
	a.Parts[f.Index] = f.Data
	if len(a.Parts) < a.Total {
		return nil, false, nil
	}
	var sb strings.Builder
	for i := 1; i <= a.Total; i++ {
		sb.WriteString(a.Parts[i])
	}
	b, e := base64.RawURLEncoding.DecodeString(sb.String())
	if e != nil {
		return nil, false, e
	}
	z, e := gzip.NewReader(bytes.NewReader(b))
	if e != nil {
		return nil, false, e
	}
	defer z.Close()
	raw, e := io.ReadAll(io.LimitReader(z, 32769))
	if e != nil || len(raw) > 32768 {
		return nil, false, errors.New("GSM paket bütünlüğü/boyutu geçersiz.")
	}
	return raw, true, nil
}
func clientInbox21(ctx context.Context, c AIConfig) ([]incomingSMS, error) {
	return inboxSMS(ctx, smsConfig{Gateway: c.Gateway, User: c.User, Password: c.Password})
}
func sendStudent21(ctx context.Context, c AIConfig, text string) error {
	return smsRequest(ctx, smsClient, c.Gateway+"/message", c.User, c.Password, "POST", M{"textMessage": M{"text": text}, "phoneNumbers": []string{c.Central}, "simNumber": 1}, nil)
}
func waitSMS21(ctx context.Context, c AIConfig, seen map[string]bool, started time.Time, handle func(string) (AIResult, bool, error)) (AIResult, error) {
	for ctx.Err() == nil {
		select {
		case <-ctx.Done():
			return AIResult{}, ctx.Err()
		case <-time.After(2 * time.Second):
		}
		messages, e := clientInbox21(ctx, c)
		if e != nil {
			continue
		}
		for i := len(messages) - 1; i >= 0; i-- {
			m := messages[i]
			if m.ID == "" || seen[m.ID] {
				continue
			}
			seen[m.ID] = true
			if normalizeSMSPhone(m.Sender) != c.Central {
				continue
			}
			if t, e := time.Parse(time.RFC3339Nano, m.Created); e == nil && t.Before(started) {
				continue
			}
			if v, done, e := handle(strings.TrimSpace(m.Preview)); e != nil || done {
				return v, e
			}
		}
	}
	return AIResult{}, errors.New("Merkez SMS yanıtı alınamadı.")
}
func startStudent21(ctx context.Context, c AIConfig) (map[string]bool, time.Time, error) {
	if !c.SMSConsent || c.Central == "" {
		return nil, time.Time{}, errors.New("SMS bağlantısını ve ücret onayını ayarla.")
	}
	messages, e := clientInbox21(ctx, c)
	if e != nil {
		return nil, time.Time{}, fmt.Errorf("Öğrenci SMSGate: %w", e)
	}
	seen := map[string]bool{}
	for _, m := range messages {
		seen[m.ID] = true
	}
	return seen, time.Now().Add(-2 * time.Second), nil
}
func legacySMS21(ctx context.Context, c AIConfig, q Query) (AIResult, error) {
	if !studentSMS21.TryLock() {
		return AIResult{}, errors.New("Başka bir GSM isteği sürüyor; yanıtı bekle.")
	}
	defer studentSMS21.Unlock()
	ctx, cancel := context.WithTimeout(ctx, 150*time.Second)
	defer cancel()
	seen, t, e := startStudent21(ctx, c)
	if e != nil {
		return AIResult{}, e
	}
	if len(q.Messages) == 0 {
		return AIResult{}, errors.New("Boş soru.")
	}
	text := q.Messages[len(q.Messages)-1].Content
	if len([]rune(text)) > 600 {
		return AIResult{}, errors.New("SMS sorusu çok uzun; 600 karakteri geçme.")
	}
	if e = sendStudent21(ctx, c, text); e != nil {
		return AIResult{}, e
	}
	return waitSMS21(ctx, c, seen, t, func(s string) (AIResult, bool, error) {
		if s == "" || strings.HasPrefix(s, "M21 ") {
			return AIResult{}, false, nil
		}
		return AIResult{s, "Merkez AI · GSM", 0, "gsm"}, true, nil
	})
}
func relayStudent21(ctx context.Context, c AIConfig, kind string, raw []byte) (AIResult, error) {
	if !studentSMS21.TryLock() {
		return AIResult{}, errors.New("Başka bir GSM isteği sürüyor; yanıtı bekle.")
	}
	defer studentSMS21.Unlock()
	ctx, cancel := context.WithTimeout(ctx, 235*time.Second)
	defer cancel()
	packet, _ := json.Marshal(relayPacket21{kind, json.RawMessage(raw)})
	id := randomID21()
	frames, e := frameEncode21("Q", id, packet)
	if e != nil {
		return AIResult{}, e
	}
	seen, t, e := startStudent21(ctx, c)
	if e != nil {
		return AIResult{}, e
	}
	for _, f := range frames {
		if e = sendStudent21(ctx, c, f); e != nil {
			return AIResult{}, fmt.Errorf("GSM gönderimi tamamlanamadı, otomatik yeniden gönderilmedi: %w", e)
		}
	}
	var a relayAssembly21
	return waitSMS21(ctx, c, seen, t, func(s string) (AIResult, bool, error) {
		f, ok := parseFrame21(s)
		if !ok || f.ID != id || (f.Kind != "R" && f.Kind != "E") {
			return AIResult{}, false, nil
		}
		b, done, e := a.add(f)
		if e != nil || !done {
			return AIResult{}, false, e
		}
		if f.Kind == "E" {
			return AIResult{}, false, errors.New(string(b))
		}
		var result AIResult
		if json.Unmarshal(b, &result) != nil || strings.TrimSpace(result.Text) == "" || result.Model == "" {
			return AIResult{}, false, errors.New("Merkez geçerli yanıt paketi döndürmedi.")
		}
		result.Transport = "gsm"
		result.Model += " · GSM"
		return result, true, nil
	})
}
func processRelay21(ctx context.Context, b []byte) (AIResult, error) {
	var req relayPacket21
	if json.Unmarshal(b, &req) != nil {
		return AIResult{}, errors.New("Geçersiz MAVERA GSM isteği.")
	}
	var p M
	var e error
	switch req.Kind {
	case "teacher":
		p, e = teacherPayload(req.Data)
	case "plan":
		p, e = planPayload(req.Data)
	default:
		return AIResult{}, errors.New("Bilinmeyen MAVERA GSM işlemi.")
	}
	if e != nil {
		return AIResult{}, e
	}
	return directGemini(ctx, currentAI(), p)
}
