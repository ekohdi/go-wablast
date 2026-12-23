//go:build !windows

package main

import "os/exec"

func configureBackendProcess(cmd *exec.Cmd) {}
