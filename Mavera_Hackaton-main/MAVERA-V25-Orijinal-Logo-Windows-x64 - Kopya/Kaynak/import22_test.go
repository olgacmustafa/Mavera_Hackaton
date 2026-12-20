package main

import (
	"archive/zip"
	"bytes"
	"testing"
)

func TestImport22(t *testing.T) {
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	w, e := z.Create("GSMAIAPP/.env")
	if e != nil {
		t.Fatal(e)
	}
	w.Write([]byte("ESITAI_GSM_BASE_URL=http://192.168.1.2:8080\nESITAI_GSM_USERNAME=sms\nESITAI_GSM_PASSWORD=\"test-pass\"\nESITAI_CENTRAL_PHONE_NUMBER=+905550000000\nUNRELATED=never\n"))
	other, _ := z.Create("GSMAIAPP/not-run.exe")
	other.Write([]byte("not executed"))
	if e = z.Close(); e != nil {
		t.Fatal(e)
	}
	old := currentAI()
	out, e := decodeImport22(b.Bytes())
	if e != nil {
		t.Fatal(e)
	}
	f := out["fields"].(M)
	if out["mode"] != "gsm" || f["gsmPass21"] != "test-pass" || len(f) != 4 || currentAI() != old {
		t.Fatal("import did not isolate settings")
	}
	if _, e = decodeImport22([]byte("unrelated=secret")); e == nil {
		t.Fatal("unrelated settings accepted")
	}
	var d bytes.Buffer
	z = zip.NewWriter(&d)
	for _, n := range []string{"a/.env", "b/.env"} {
		w, _ := z.Create(n)
		w.Write([]byte("GEMINI_API_KEY=key"))
	}
	z.Close()
	if _, e = decodeImport22(d.Bytes()); e == nil {
		t.Fatal("ambiguous file accepted")
	}
}
