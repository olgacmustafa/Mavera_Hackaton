package main

import (
	"encoding/json"
	"fmt"
	"reflect"
	"strings"
	"testing"
)

func TestSMSConversationBounds(t *testing.T) {
	m := &smsManager{}
	const phone = "+905550000000"
	for i := 0; i < smsMaxTurns+3; i++ {
		m.remember(phone, fmt.Sprint("question-", i), fmt.Sprint("answer-", i), false)
	}
	h, _ := m.conversation(phone)
	if len(h) != smsMaxTurns || h[0].Question != "question-3" || h[len(h)-1].Question != fmt.Sprint("question-", smsMaxTurns+2) {
		t.Fatal(h)
	}
	// Older whole turns are discarded in prompt, not partial messages.
	h = []smsTurn{{"old question", strings.Repeat("x", smsPromptBudgetBytes)}, {"last question", "last answer"}}
	msg, n, _ := smsMessages("system", "current", h)
	var payload smsPromptContext
	if e := json.Unmarshal([]byte(msg[1]["content"].(string)), &payload); e != nil || n != 1 || payload.Question != "current" || !reflect.DeepEqual(payload.History, []smsTurn{{"last question", "last answer"}}) {
		t.Fatal(msg)
	}
	// The most recent oversized exchange is never silently omitted.
	msg, n, _ = smsMessages("system", "devam", []smsTurn{{"son konu", strings.Repeat("a", smsPromptBudgetBytes) + "SON"}})
	if n != 1 || !strings.Contains(msg[1]["content"].(string), "SON") {
		t.Fatal("lost newest exchange")
	}

	// Reset doesn't affect another number.
	m.remember("+905551111111", "other", "answer", true)
	m.forget(phone)
	if h, p := m.conversation(phone); len(h) != 0 || p {
		t.Fatal("reset failed")
	}
	if h, p := m.conversation("+905551111111"); len(h) != 1 || !p {
		t.Fatal("other session lost")
	}
	// Limit sender count and evict oldest (not most recently used).
	for i := 0; i < smsMaxConversations; i++ {
		m.remember(fmt.Sprintf("+905%09d", i+1000000), "q", "a", false)
	}
	if len(m.conversations) != smsMaxConversations {
		t.Fatal("sender count unbounded")
	}
	if h, _ := m.conversation("+905551111111"); len(h) != 0 {
		t.Fatal("least recently used sender was not evicted")
	}
}
