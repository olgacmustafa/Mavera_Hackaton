package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
)

type AIConfig struct {
	Mode        string `json:"mode"`
	GeminiKey   string `json:"geminiKey"`
	GeminiModel string `json:"geminiModel"`
	APIURL      string `json:"apiUrl"`
	APIKey      string `json:"apiKey"`
	Phone       string `json:"phone"`
	Gateway     string `json:"gateway"`
	User        string `json:"user"`
	Password    string `json:"password"`
	Central     string `json:"central"`
	SMSConsent  bool   `json:"smsConsent"`
}
type AIResult struct {
	Text      string `json:"text"`
	Model     string `json:"model"`
	Tokens    int    `json:"tokens"`
	Transport string `json:"transport"`
}
type modelPreference struct {
	Name string `json:"name"`
}

var aiMu sync.RWMutex
var aiConfig AIConfig
var geminiResolved string
var modelMu sync.RWMutex // legacy tests only, no local model code
var chosenModel = "Gemini"
var geminiBase = "https://generativelanguage.googleapis.com/v1beta"
var cloudClient = &http.Client{Timeout: 110 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
var modelPattern = regexp.MustCompile(`^gemini-[A-Za-z0-9._-]{1,100}$`)

func initAIConfig() {
	aiMu.Lock()
	defer aiMu.Unlock()
	aiConfig = AIConfig{Mode: "gemini", GeminiKey: strings.TrimSpace(os.Getenv("GEMINI_API_KEY")), GeminiModel: "auto"}
	geminiResolved = ""
}
func currentAI() AIConfig { aiMu.RLock(); defer aiMu.RUnlock(); return aiConfig }
func currentModel() string {
	c := currentAI()
	switch c.Mode {
	case "gsm":
		return "Merkez AI · GSM"
	case "relay":
		return "Gemini · GSM"
	case "central":
		return "Merkez AI · HTTPS"
	}
	aiMu.RLock()
	defer aiMu.RUnlock()
	if geminiResolved != "" {
		return geminiResolved
	}
	if c.GeminiModel != "" && c.GeminiModel != "auto" {
		return c.GeminiModel
	}
	return "Gemini"
}
func setAIConfig(c AIConfig) error {
	c.Mode = strings.TrimSpace(c.Mode)
	c.GeminiKey = strings.TrimSpace(c.GeminiKey)
	c.GeminiModel = strings.TrimPrefix(strings.TrimSpace(c.GeminiModel), "models/")
	if c.GeminiModel == "" {
		c.GeminiModel = "auto"
	}
	if c.GeminiModel != "auto" && !modelPattern.MatchString(c.GeminiModel) {
		return errors.New("Gemini model adı geçersiz. Otomatik seçebilirsin.")
	}
	if len(c.GeminiKey) > 1024 || len(c.APIKey) > 1024 || len(c.Password) > 256 || len(c.User) > 128 || strings.Contains(c.User, ":") {
		return errors.New("Bağlantı bilgileri çok uzun.")
	}
	old := currentAI()
	if c.GeminiKey == "" {
		c.GeminiKey = old.GeminiKey
	}

	switch c.Mode {
	case "gemini":
		if c.GeminiKey == "" {
			return errors.New("Google AI Studio Gemini API anahtarı gerekli.")
		}
	case "central":
		c.APIURL = strings.TrimRight(strings.TrimSpace(c.APIURL), "/")
		if c.APIKey == "" && c.APIURL == old.APIURL {
			c.APIKey = old.APIKey
		}
		u, e := url.Parse(c.APIURL)
		if e != nil || u.Host == "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" || (u.Scheme != "https" && !(u.Scheme == "http" && (u.Hostname() == "127.0.0.1" || u.Hostname() == "localhost"))) {
			return errors.New("Merkez API için HTTPS adresi (yerel deneme için localhost) gerekli.")
		}
		c.Phone = normalizeSMSPhone(c.Phone)
		if c.Phone == "" {
			return errors.New("Öğrenci telefon numarasını gir.")
		}
	case "gsm", "relay":
		var e error
		c.Gateway, e = normalizeGateway(c.Gateway)
		if e != nil {
			return e
		}
		if c.Password == "" && c.Gateway == old.Gateway && c.User == old.User {
			c.Password = old.Password
		}
		c.Central = normalizeSMSPhone(c.Central)
		if c.Central == "" || c.User == "" || c.Password == "" {
			return errors.New("Öğrenci SMSGate adresi, giriş bilgileri ve merkez numarası gerekli.")
		}
		if !c.SMSConsent {
			return errors.New("SMS ücretini ve merkeze veri iletimini onayla.")
		}
	default:
		return errors.New("Bağlantı modu geçersiz.")
	}
	aiMu.Lock()
	aiConfig = c
	geminiResolved = ""
	aiMu.Unlock()
	return nil
}
func getModelStatus() M {
	c := currentAI()
	ready := c.Mode == "gemini" && c.GeminiKey != "" || c.Mode == "central" && c.APIURL != "" || (c.Mode == "gsm" || c.Mode == "relay") && c.Gateway != "" && c.SMSConsent
	st := "off"
	if ready {
		st = "ready"
	}
	return M{"model": st, "selectedModel": currentModel(), "models": []string{}, "mode": c.Mode, "geminiModel": c.GeminiModel, "hasGeminiKey": c.GeminiKey != "", "hasAPIKey": c.APIKey != "", "hasPassword": c.Password != "", "apiUrl": c.APIURL, "phone": c.Phone, "gateway": c.Gateway, "user": c.User, "central": c.Central, "smsConsent": c.SMSConsent}
}
func httpJSON(ctx context.Context, method, addr, keyHeader, key string, body any, out any) error {
	var reader io.Reader
	if body != nil {
		b, e := json.Marshal(body)
		if e != nil {
			return e
		}
		reader = bytes.NewReader(b)
	}
	req, e := http.NewRequestWithContext(ctx, method, addr, reader)
	if e != nil {
		return errors.New("Geçersiz bağlantı adresi.")
	}
	if key != "" {
		req.Header.Set(keyHeader, key)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, e := cloudClient.Do(req)
	if e != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return errors.New("Sunucu bağlantısı kurulamadı veya zaman aşımına uğradı.")
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		msg := map[int]string{400: "İstek sunucu tarafından reddedildi.", 401: "API anahtarını kontrol et.", 403: "API erişim izni yok.", 404: "Model veya sunucu uç noktası bulunamadı.", 429: "API kotası/hız sınırı doldu."}[resp.StatusCode]
		if msg == "" {
			msg = "Sunucu yanıt veremedi."
		}
		return fmt.Errorf("HTTP %d: %s", resp.StatusCode, msg)
	}
	if e = json.NewDecoder(io.LimitReader(resp.Body, 2<<20)).Decode(out); e != nil {
		return errors.New("Sunucu geçerli JSON döndürmedi.")
	}
	return nil
}
func geminiModels(ctx context.Context, key string) ([]string, error) {
	var out struct {
		Models []struct {
			Name    string   `json:"name"`
			Methods []string `json:"supportedGenerationMethods"`
		} `json:"models"`
	}
	if key == "" {
		return nil, errors.New("Gemini API anahtarı gerekli.")
	}
	if e := httpJSON(ctx, "GET", geminiBase+"/models?pageSize=1000", "x-goog-api-key", key, nil, &out); e != nil {
		return nil, e
	}
	var names []string
	for _, m := range out.Models {
		n := strings.TrimPrefix(m.Name, "models/")
		if !modelPattern.MatchString(n) {
			continue
		}
		for _, v := range m.Methods {
			if v == "generateContent" && !strings.Contains(n, "embedding") && !strings.Contains(n, "image") && !strings.Contains(n, "audio") && !strings.Contains(n, "tts") && !strings.Contains(n, "live") {
				names = append(names, n)
				break
			}
		}
	}
	sort.Strings(names)
	if len(names) == 0 {
		return nil, errors.New("Bu anahtar için metin üreten Gemini modeli bulunamadı.")
	}
	return names, nil
}
func pickGemini(names []string) string {
	for _, wanted := range []string{"gemini-3.5-flash", "gemini-3-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"} {
		for _, v := range names {
			if v == wanted {
				return v
			}
		}
	}
	for _, v := range names {
		if strings.Contains(v, "flash") && !strings.Contains(v, "preview") && !strings.Contains(v, "exp") {
			return v
		}
	}
	for _, v := range names {
		if strings.Contains(v, "flash") {
			return v
		}
	}
	return names[0]
}
func resolveGemini(ctx context.Context, c AIConfig) (string, error) {
	if c.GeminiKey == "" {
		return "", errors.New("Merkez bilgisayarda Gemini API anahtarı ayarlanmalı.")
	}
	if c.GeminiModel != "" && c.GeminiModel != "auto" {
		return c.GeminiModel, nil
	}
	aiMu.RLock()
	n := geminiResolved
	aiMu.RUnlock()
	if n != "" {
		return n, nil
	}
	list, e := geminiModels(ctx, c.GeminiKey)
	if e != nil {
		return "", e
	}
	n = pickGemini(list)
	aiMu.Lock()
	if aiConfig.GeminiKey == c.GeminiKey {
		geminiResolved = n
	}
	aiMu.Unlock()
	return n, nil
}
func payloadTurns(p M) []Turn {
	var turns []Turn
	b, _ := json.Marshal(p["messages"])
	json.Unmarshal(b, &turns)
	return turns
}
func structured(p M) bool { return p["format"] != nil }
func directGemini(ctx context.Context, c AIConfig, p M) (AIResult, error) {
	name, e := resolveGemini(ctx, c)
	if e != nil {
		return AIResult{}, e
	}
	var contents []M
	var system []M
	for _, t := range payloadTurns(p) {
		if t.Role == "system" {
			system = append(system, M{"text": t.Content})
			continue
		}
		role := "user"
		if t.Role == "assistant" {
			role = "model"
		}
		part := M{"text": t.Content}
		// Gemini roles must alternate; combine consecutive same-role messages.
		if len(contents) > 0 && contents[len(contents)-1]["role"] == role {
			prev := contents[len(contents)-1]
			prev["parts"] = append(prev["parts"].([]M), part)
		} else {
			contents = append(contents, M{"role": role, "parts": []M{part}})
		}
	}
	cfg := M{"maxOutputTokens": 4096}
	if o, ok := p["options"].(M); ok {
		if n, ok := o["num_predict"].(int); ok {
			cfg["maxOutputTokens"] = max(1500, n*3+700)
		}
	}
	if structured(p) {
		cfg["responseMimeType"] = "application/json"
		cfg["responseJsonSchema"] = p["format"]
	}
	body := M{"contents": contents, "generationConfig": cfg}
	if len(system) > 0 {
		body["systemInstruction"] = M{"parts": system}
	}
	var out struct {
		ModelVersion string `json:"modelVersion"`
		Candidates   []struct {
			Finish  string `json:"finishReason"`
			Content struct {
				Parts []struct {
					Text    string `json:"text"`
					Thought bool   `json:"thought"`
				} `json:"parts"`
			} `json:"content"`
		} `json:"candidates"`
		Usage struct {
			Count int `json:"candidatesTokenCount"`
		} `json:"usageMetadata"`
	}
	if e = httpJSON(ctx, "POST", geminiBase+"/models/"+name+":generateContent", "x-goog-api-key", c.GeminiKey, body, &out); e != nil {
		return AIResult{}, e
	}
	if len(out.Candidates) == 0 {
		return AIResult{}, errors.New("Gemini bu isteğe yanıt vermedi.")
	}
	cand := out.Candidates[0]
	if cand.Finish != "" && cand.Finish != "STOP" {
		return AIResult{}, errors.New("Gemini yanıtı tamamlamadı: " + cand.Finish)
	}
	var text strings.Builder
	for _, x := range cand.Content.Parts {
		if !x.Thought {
			text.WriteString(x.Text)
		}
	}
	result := strings.TrimSpace(text.String())
	if result == "" {
		return AIResult{}, errors.New("Gemini boş yanıt verdi.")
	}
	if structured(p) && !json.Valid([]byte(result)) {
		return AIResult{}, errors.New("Gemini geçerli sahne/öğrenme JSON'u üretmedi.")
	}
	if out.ModelVersion != "" {
		name = out.ModelVersion
	}
	return AIResult{result, name, out.Usage.Count, "internet"}, nil
}
func centralPrompt(p M) string {
	var b strings.Builder
	for _, t := range payloadTurns(p) {
		b.WriteString(t.Role + ": " + t.Content + "\n")
	}
	if structured(p) {
		j, _ := json.Marshal(p["format"])
		b.WriteString("Sadece geçerli JSON döndür, kod bloğu kullanma. Şema: " + string(j))
	}
	return b.String()
}
func centralHTTP(ctx context.Context, c AIConfig, p M) (AIResult, error) {
	var out struct {
		Answer    string `json:"answer"`
		Transport string `json:"transport"`
	}
	if e := httpJSON(ctx, "POST", c.APIURL+"/chat", "X-API-Key", c.APIKey, M{"phone_number": c.Phone, "message": centralPrompt(p), "request_id": randomID21()}, &out); e != nil {
		return AIResult{}, e
	}
	a := strings.TrimSpace(out.Answer)
	if a == "" {
		return AIResult{}, errors.New("Merkez sunucu boş yanıt verdi.")
	}
	if structured(p) && !json.Valid([]byte(a)) {
		return AIResult{}, errors.New("Merkez /chat yapılandırılmış JSON döndürmedi.")
	}
	return AIResult{a, "Merkez AI", 0, "internet"}, nil
}
func generateAI(ctx context.Context, p M, kind string, raw []byte) (AIResult, error) {
	c := currentAI()
	switch c.Mode {
	case "gemini":
		return directGemini(ctx, c, p)
	case "central":
		return centralHTTP(ctx, c, p)
	case "gsm":
		if structured(p) || kind != "teacher" {
			return AIResult{}, errors.New("Arkadaşlarının düz SMS protokolü yapılandırılmış ders/video yanıtını garanti etmiyor. MAVERA GSM (gelişmiş) veya Gemini internet modunu seç.")
		}
		var q Query
		if json.Unmarshal(raw, &q) != nil || q.Mode != "chat" {
			return AIResult{}, errors.New("Bu işlem için gelişmiş GSM veya internet bağlantısı gerekli.")
		}
		return legacySMS21(ctx, c, q)
	case "relay":
		return relayStudent21(ctx, c, kind, raw)
	default:
		return AIResult{}, errors.New("Ayarlar'dan bir AI bağlantısı seç.")
	}
}
func checkAI(ctx context.Context) M {
	c := currentAI()
	ctx, cancel := context.WithTimeout(ctx, 12*time.Second)
	defer cancel()
	var e error
	detail := ""
	switch c.Mode {
	case "gemini":
		var names []string
		names, e = geminiModels(ctx, c.GeminiKey)
		if e == nil {
			if c.GeminiModel == "auto" {
				aiMu.Lock()
				geminiResolved = pickGemini(names)
				aiMu.Unlock()
			} else {
				found := false
				for _, n := range names {
					if n == c.GeminiModel {
						found = true
					}
				}
				if !found {
					e = errors.New("Seçilen model bu API anahtarında listelenmiyor.")
				}
			}
			detail = "Gemini API model listesi erişilebilir. Gerçek üretim sohbetle sınanır."
		}
	case "central":
		var out struct{ Status string }
		e = httpJSON(ctx, "GET", c.APIURL+"/health", "X-API-Key", c.APIKey, nil, &out)
		if e == nil && out.Status != "ok" {
			e = errors.New("Merkez health durumu hazır değil.")
		}
		detail = "Merkez /health yanıtladı. /chat henüz denenmedi."
	case "gsm", "relay":
		_, e = clientInbox21(ctx, c)
		detail = "Öğrenci SMSGate gelen kutusu erişilebilir. Merkez yanıtı ve SIM teslimi henüz denenmedi."
	default:
		e = errors.New("Bağlantı ayarlanmadı.")
	}
	if e != nil {
		return M{"ok": false, "error": e.Error(), "status": getModelStatus()}
	}
	return M{"ok": true, "detail": detail, "status": getModelStatus()}
}
