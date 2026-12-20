package main

import (
	wv "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"time"
)

func launch(url string) {
	dll := syscall.NewLazyDLL("user32.dll")
	sw, _, _ := dll.NewProc("GetSystemMetrics").Call(0)
	sh, _, _ := dll.NewProc("GetSystemMetrics").Call(1)
	if version, e := webviewloader.GetInstalledVersion(); e == nil && version != "" && len(os.Args) == 1 {
		w := wv.NewWithOptions(wv.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(home, "Pencere"), WindowOptions: wv.WindowOptions{Title: "MAVERA V21  •  NEXUS", Center: true, Width: min(1440, uint(sw)*94/100), Height: min(940, uint(sh)*90/100), IconId: 1}})
		if w != nil {
			defer w.Destroy()
			w.Navigate(url)
			go func() { <-exit; w.Dispatch(w.Terminate) }()
			w.Run()
			return
		}
	}
	if exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url+"?browser=1").Start() == nil {
		select {
		case <-exit:
		case <-time.After(6 * time.Hour):
		}
	}
}
