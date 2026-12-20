package main

import "testing"

func TestSMSConfig(t *testing.T) {
	for _, x := range []string{"http://8.8.8.8:8080", "http://foo.local:8080", "https://10.1.2.3", "http://10.1.2.3:8080/abc", "http://name:pw@10.1.2.3"} {
		if _, e := normalizeGateway(x); e == nil {
			t.Errorf("accepted %s", x)
		}
	}
	if x, e := normalizeGateway("10.41.244.101:8080"); e != nil || x != "http://10.41.244.101:8080" {
		t.Fatal(x, e)
	}
	for _, v := range []string{"+90 555 000 0000", "05550000000", "5550000000", "00905550000000"} {
		if normalizeSMSPhone(v) != "+905550000000" {
			t.Fatal(v)
		}
	}
	if _, ok := commandSMS("Merhaba"); ok {
		t.Fatal("noncommand")
	}
	if q, ok := commandSMS("mavera   Pisagor nedir?"); !ok || q != "Pisagor nedir?" {
		t.Fatal(q)
	}
}
