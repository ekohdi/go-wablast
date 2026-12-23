//go:build windows

package main

import (
	"os/exec"
	"syscall"
)

// configureBackendProcess keeps the companion service out of the user's
// desktop taskbar and prevents a second console window from appearing.
func configureBackendProcess(cmd *exec.Cmd) {
	cmd.SysProcAttr = &syscall.SysProcAttr{
		HideWindow:    true,
		CreationFlags: 0x08000000, // CREATE_NO_WINDOW
	}
}
