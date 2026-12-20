package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

const (
	smsMaxConversations  = 128
	smsMaxTurns          = 12
	smsMaxStoredBytes    = 48 * 1024
	smsPromptBudgetBytes = 12500
)

type smsTurn struct {
	Question string `json:"soru"`
	Answer   string `json:"yanit"`
}
type smsConversation struct {
	Turns       []smsTurn `json:"turns"`
	QuizPending bool      `json:"quizPending"`
	Touched     uint64    `json:"touched"`
}
type smsMemoryFile struct {
	Version       int                         `json:"version"`
	Conversations map[string]*smsConversation `json:"conversations"`
}

// Phone numbers are normalized before lookup; the on-disk file contains only
// their hashes, not the original numbers. Text itself is readable by the local
// Windows account (not encrypted). The optional RAM mode does not write it.
func smsMemoryKey(sender string) string {
	h := sha256.Sum256([]byte(normalizeSMSPhone(sender)))
	return hex.EncodeToString(h[:])
}
func (s *smsManager) conversation(sender string) ([]smsTurn, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if c := s.conversations[smsMemoryKey(sender)]; c != nil {
		s.memoryClock++
		c.Touched = s.memoryClock
		return append([]smsTurn(nil), c.Turns...), c.QuizPending
	}
	return nil, false
}
func pruneSMSTurns(turns []smsTurn) []smsTurn {
	size := 0
	start := len(turns)
	for start > 0 && len(turns)-start < smsMaxTurns {
		t := turns[start-1]
		cost := len(t.Question) + len(t.Answer)
		if cost+size > smsMaxStoredBytes {
			break
		}
		size += cost
		start--
	}
	return append([]smsTurn(nil), turns[start:]...)
}
func (s *smsManager) trimMemoryLocked() {
	if len(s.conversations) <= smsMaxConversations {
		return
	}
	keys := make([]string, 0, len(s.conversations))
	for k := range s.conversations {
		keys = append(keys, k)
	}
	sort.Slice(keys, func(i, j int) bool { return s.conversations[keys[i]].Touched > s.conversations[keys[j]].Touched })
	for _, k := range keys[smsMaxConversations:] {
		delete(s.conversations, k)
	}
}
func (s *smsManager) remember(sender, question, answer string, pendingQuiz bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.conversations == nil {
		s.conversations = make(map[string]*smsConversation)
	}
	key := smsMemoryKey(sender)
	c := s.conversations[key]
	if c == nil {
		c = &smsConversation{}
		s.conversations[key] = c
	}
	s.memoryClock++
	c.Touched = s.memoryClock
	c.QuizPending = pendingQuiz
	c.Turns = pruneSMSTurns(append(c.Turns, smsTurn{question, answer}))
	s.trimMemoryLocked()
	return s.saveMemoryLocked()
}
func (s *smsManager) forget(sender string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.conversations, smsMemoryKey(sender))
	return s.saveMemoryLocked()
}

// Called only with the manager lock held. Missing file is a clean start;
// corruption is reported and never silently overwritten.
func (s *smsManager) loadMemoryLocked() error {
	if s.memoryLoaded || s.memoryPath == "" {
		return nil
	}
	b, e := os.ReadFile(s.memoryPath)
	if os.IsNotExist(e) {
		s.memoryLoaded = true
		return nil
	}
	if e != nil {
		return e
	}
	if len(b) > 12*1024*1024 {
		return errors.New("SMS hafıza dosyası çok büyük")
	}
	var f smsMemoryFile
	if json.Unmarshal(b, &f) != nil || f.Version != 1 || f.Conversations == nil {
		return errors.New("SMS hafıza dosyası okunamadı")
	}
	old := s.conversations
	s.conversations = make(map[string]*smsConversation)
	for k, c := range f.Conversations {
		if len(k) != 64 || c == nil {
			continue
		}
		if _, e := hex.DecodeString(k); e != nil {
			continue
		}
		c.Turns = pruneSMSTurns(c.Turns)
		s.conversations[k] = c
		if c.Touched > s.memoryClock && c.Touched < 1<<62 {
			s.memoryClock = c.Touched
		}
	}
	for k, c := range old {
		s.memoryClock++
		c.Touched = s.memoryClock
		s.conversations[k] = c
	}
	s.trimMemoryLocked()
	s.memoryLoaded = true
	return nil
}
func (s *smsManager) saveMemoryLocked() error {
	if s.memoryMode != "disk" || s.memoryPath == "" {
		return nil
	}
	if !s.memoryLoaded {
		return errors.New("SMS hafıza dosyası yüklenemedi; eski kayıt korunuyor")
	}
	if s.conversations == nil {
		s.conversations = make(map[string]*smsConversation)
	}
	b, e := json.Marshal(smsMemoryFile{1, s.conversations})
	if e != nil {
		return e
	}
	f, e := os.CreateTemp(filepath.Dir(s.memoryPath), ".sms-memory-*.tmp")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	if e = f.Chmod(0600); e == nil {
		_, e = f.Write(b)
	}
	if e == nil {
		e = f.Sync()
	}
	closeErr := f.Close()
	if e == nil {
		e = closeErr
	}
	if e == nil {
		e = os.Rename(f.Name(), s.memoryPath)
	}
	return e
}
func (s *smsManager) clearMemory() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.state.Running {
		return errors.New("Önce SMS servisini durdur.")
	}
	if s.memoryPath != "" {
		if e := os.Remove(s.memoryPath); e != nil && !os.IsNotExist(e) {
			return e
		}
	}
	s.conversations = nil
	s.memoryLoaded = true
	s.memoryClock = 0
	s.memoryError = ""
	return nil
}
func (s *smsManager) memoryResult(run uint64, e error) {
	s.mu.Lock()
	if e != nil {
		s.memoryError = "Hafıza dosyası yazılamadı; sohbet RAM'de. İzinleri kontrol et."
	} else {
		s.memoryError = ""
	}
	s.mu.Unlock()
	if e != nil {
		s.log(run, "error", "Hafıza diske kaydedilemedi; cihazdaki dosyayı ve izinleri kontrol et.")
	}
}

type smsPromptContext struct {
	History  []smsTurn `json:"onceki_konusma"`
	Question string    `json:"son_soru"`
}

func smsMessages(system, question string, history []smsTurn) ([]M, int, int) {
	// A single clearly labelled transcript in the FINAL user turn helps small
	// models that ignore previous chat messages. Include the latest complete
	// exchanges and the actual current question, last. JSON protects boundaries.
	if len(history) == 0 {
		return []M{{"role": "system", "content": system}, {"role": "user", "content": question}}, 0, 4096
	}
	budget := smsPromptBudgetBytes - len(system) - len(question) - 384
	start := len(history)
	for start > 0 {
		t := history[start-1]
		encoded, _ := json.Marshal(t)
		cost := len(encoded) + 8
		if cost > budget {
			break
		}
		budget -= cost
		start--
	}
	// Never silently discard the immediately preceding exchange. Normal responses
	// are bounded by 640 generated tokens; for anomalously huge text retain its
	// question and the final 2400 runes of its reply, only in model input.
	chosen := append([]smsTurn(nil), history[start:]...)
	if len(chosen) == 0 {
		last := history[len(history)-1]
		q, a := []rune(last.Question), []rune(last.Answer)
		if len(q) > 1200 {
			q = q[:1200]
		}
		if len(a) > 2400 {
			a = a[len(a)-2400:]
		}
		chosen = []smsTurn{{string(q), string(a)}}
	}
	payload, _ := json.Marshal(smsPromptContext{chosen, question})
	contextSize := 4096
	if len(payload)+len(system) > 5500 {
		contextSize = 8192
	}
	return []M{{"role": "system", "content": system}, {"role": "user", "content": string(payload)}}, len(chosen), contextSize
}
func memoryCommand(question string, history []smsTurn) (string, bool) {
	normalized := strings.ToLower(strings.TrimSpace(question))
	switch normalized {
	case "hafiza", "hafıza":
		if len(history) == 0 {
			return "Bu numara için henüz kayıtlı sohbet yok. Önce MAVERA ile bir soru gönder.", true
		}
		return fmt.Sprintf("Bu numaraya ait %d sohbet turu kayıtlı. Son sorun: %s", len(history), history[len(history)-1].Question), true
	case "son sorum neydi", "son sorum neydi?", "ne sormuştum", "ne sormuştum?", "önceki sorum neydi", "önceki sorum neydi?":
		if len(history) == 0 {
			return "Bu numara için henüz kayıtlı sohbet yok.", true
		}
		return "Son sorun: " + history[len(history)-1].Question, true
	case "son cevabını tekrar et", "önceki cevabını tekrar et":
		if len(history) == 0 {
			return "Bu numara için henüz kayıtlı sohbet yok.", true
		}
		return history[len(history)-1].Answer, true
	}
	return "", false
}
