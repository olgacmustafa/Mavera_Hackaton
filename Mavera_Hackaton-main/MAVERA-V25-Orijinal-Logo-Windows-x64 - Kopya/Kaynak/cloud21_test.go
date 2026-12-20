package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"
)

func fakeGemini21(t *testing.T, answer string) (*httptest.Server, func()) {
	t.Helper()
	oldBase := geminiBase
	oldConfig := currentAI()
	oldResolved := geminiResolved
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("x-goog-api-key") != "unit-test-key" {
			t.Error("missing API key")
			w.WriteHeader(401)
			return
		}
		if strings.HasSuffix(r.URL.Path, "/models") {
			json.NewEncoder(w).Encode(M{"models": []M{{"name": "models/gemini-test-flash", "supportedGenerationMethods": []string{"generateContent"}}}})
			return
		}
		if !strings.HasSuffix(r.URL.Path, ":generateContent") {
			t.Error("bad API path")
			w.WriteHeader(404)
			return
		}
		var p M
		if json.NewDecoder(r.Body).Decode(&p) != nil || p["contents"] == nil || p["systemInstruction"] == nil {
			t.Error("invalid Gemini format")
		}
		json.NewEncoder(w).Encode(M{"modelVersion": "gemini-test-flash", "candidates": []M{{"finishReason": "STOP", "content": M{"parts": []M{{"text": "do not show", "thought": true}, {"text": answer}}}}}, "usageMetadata": M{"candidatesTokenCount": 24}})
	}))
	geminiBase = srv.URL
	aiMu.Lock()
	aiConfig = AIConfig{Mode: "gemini", GeminiKey: "unit-test-key", GeminiModel: "auto"}
	geminiResolved = ""
	aiMu.Unlock()
	return srv, func() {
		srv.Close()
		geminiBase = oldBase
		aiMu.Lock()
		aiConfig = oldConfig
		geminiResolved = oldResolved
		aiMu.Unlock()
	}
}
func TestGeminiTeacher21(t *testing.T) {
	_, cleanup := fakeGemini21(t, "Dik kenarların karelerini topla ve pozitif karekökü al.")
	defer cleanup()
	q := Query{Mode: "chat", Grade: 8, Lang: "tr", Messages: []Turn{{"user", "Pisagor nasıl çözülür?"}}}
	b, _ := json.Marshal(q)
	req := httptest.NewRequest("POST", "/api/teacher", strings.NewReader(string(b)))
	w := httptest.NewRecorder()
	teacher(w, req, b)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "gemini-test-flash") || !strings.Contains(w.Body.String(), "karekök") || strings.Contains(w.Body.String(), "do not show") {
		t.Fatal(w.Code, w.Body.String())
	}
	st := getModelStatus()
	if st["hasGeminiKey"] != true || st["model"] != "ready" {
		t.Fatal(st)
	}
	raw, _ := json.Marshal(st)
	if strings.Contains(string(raw), "unit-test-key") {
		t.Fatal("credential leaked")
	}
}
func TestStructuredGemini21(t *testing.T) {
	reply := `{"tema":"mint","sahneler":[{"adim":"0","tip":"compare","hareket":"reveal","baslik":"Yol farkı","ses":"Köşeden dönmek yerine çapraz yolu düşün."},{"adim":"1","tip":"diagram","hareket":"pulse","baslik":"Alanlar","ses":"Her kenarın üzerinde bir kare düşün."},{"adim":"2","tip":"recap","hareket":"slide","baslik":"Sonuç","ses":"Elde ettiğimiz alanı kenar uzunluğuna dönüştür."}]}`
	_, cleanup := fakeGemini21(t, reply)
	defer cleanup()
	b, _ := json.Marshal(Query{Mode: "scene", Grade: 8, Messages: []Turn{{"user", "Doğrulanmış soru: 3,4,5 dik üçgen"}}})
	p, e := teacherPayload(b)
	if e != nil || !structured(p) {
		t.Fatal(e)
	}
	v, e := generateAI(context.Background(), p, "teacher", b)
	if e != nil || v.Text != reply {
		t.Fatal(v, e)
	}
}
func TestFrames21(t *testing.T) {
	raw := []byte(strings.Repeat("Türkçe 3-4-5, doğru açıklama! ", 50))
	frames, e := frameEncode21("Q", "abcdef012345", raw)
	if e != nil {
		t.Fatal(e)
	}
	var a relayAssembly21
	for i := len(frames) - 1; i >= 0; i-- {
		if len(frames[i]) > 100 {
			t.Fatal("oversized")
		}
		f, ok := parseFrame21(frames[i])
		if !ok {
			t.Fatal("parse")
		}
		b, done, e := a.add(f)
		if e != nil {
			t.Fatal(e)
		}
		if done && string(b) != string(raw) {
			t.Fatal("payload mismatch")
		}
		if i == 0 && !done {
			t.Fatal("missing result")
		}
	}
	if _, ok := parseFrame21("M21 Q abcdef012345 9/2 abc"); ok {
		t.Fatal("invalid frame")
	}
}
func TestGSMEndToEnd21(t *testing.T) {
	const student = "+905550000000"
	const center = "+905551111111"
	_, cleanup := fakeGemini21(t, "Gemini yanıtı: Pisagor bağıntısı dik üçgende uygulanır.")
	defer cleanup()
	var mu sync.Mutex
	rows := map[string][]incomingSMS{}
	count := 0
	makeGateway := func(sender string) *httptest.Server {
		return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			mu.Lock()
			defer mu.Unlock()
			if r.URL.Path == "/inbox" {
				json.NewEncoder(w).Encode(rows[sender])
				return
			}
			if r.URL.Path != "/message" {
				w.WriteHeader(404)
				return
			}
			var body struct {
				TextMessage struct {
					Text string `json:"text"`
				} `json:"textMessage"`
				PhoneNumbers []string `json:"phoneNumbers"`
			}
			if json.NewDecoder(r.Body).Decode(&body) != nil || len(body.PhoneNumbers) != 1 {
				w.WriteHeader(400)
				return
			}
			count++
			to := body.PhoneNumbers[0]
			rows[to] = append([]incomingSMS{{ID: randomID21(), Sender: sender, Preview: body.TextMessage.Text, Created: time.Now().Format(time.RFC3339Nano), Type: "SMS"}}, rows[to]...)
			json.NewEncoder(w).Encode(M{"state": "Pending"})
		}))
	}
	sg, cg := makeGateway(student), makeGateway(center)
	defer sg.Close()
	defer cg.Close()
	mgr := &smsManager{}
	if e := mgr.start(smsConfig{Gateway: cg.URL, User: "user", Password: "pass", Mode: "test", Phone: student, Limit: 15, MemoryMode: "ram"}); e != nil {
		t.Fatal(e)
	}
	defer mgr.stop()
	until := time.Now().Add(8 * time.Second)
	for mgr.snapshot().Phase != "listening" && time.Now().Before(until) {
		time.Sleep(30 * time.Millisecond)
	}
	if mgr.snapshot().Phase != "listening" {
		t.Fatal(mgr.snapshot())
	}
	c := AIConfig{Mode: "relay", Gateway: sg.URL, User: "user", Password: "pass", Central: center, SMSConsent: true}
	b, _ := json.Marshal(Query{Mode: "chat", Grade: 8, Lang: "tr", Messages: []Turn{{"user", "Pisagor nedir?"}}})
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	res, e := relayStudent21(ctx, c, "teacher", b)
	if e != nil || !strings.Contains(res.Text, "Pisagor") || res.Transport != "gsm" {
		t.Fatal(res, e)
	}
	mu.Lock()
	n := count
	mu.Unlock()
	if n < 2 {
		t.Fatal("no GSM round trip")
	}
}
func TestLegacyGSM21(t *testing.T) {
	const num = "+905551111111"
	var mu sync.Mutex
	rows := []incomingSMS{{ID: "old", Sender: num, Preview: "old", Created: time.Now().Add(-time.Hour).Format(time.RFC3339)}}
	sent := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()
		if r.URL.Path == "/inbox" {
			json.NewEncoder(w).Encode(rows)
			return
		}
		sent++
		rows = append([]incomingSMS{{ID: "answer", Sender: num, Preview: "Doğru merkez cevabı", Created: time.Now().Format(time.RFC3339Nano)}, {ID: "wrong", Sender: "+905552222222", Preview: "wrong"}}, rows...)
		json.NewEncoder(w).Encode(M{"state": "Pending"})
	}))
	defer srv.Close()
	c := AIConfig{Mode: "gsm", Gateway: srv.URL, Central: num, User: "sms", Password: "pw", SMSConsent: true}
	ctx, cancel := context.WithTimeout(context.Background(), 8*time.Second)
	defer cancel()
	v, e := legacySMS21(ctx, c, Query{Mode: "chat", Messages: []Turn{{"user", "Merhaba"}}})
	if e != nil || v.Text != "Doğru merkez cevabı" || sent != 1 {
		t.Fatal(v, e, sent)
	}
}
