Option Explicit

Dim fso, shell, root, pidFile, pid, svc, processes, process, cmd, result, stopped
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
root = fso.GetParentFolderName(WScript.ScriptFullName)
pidFile = root & "\server-pid.txt"
stopped = False

If Not fso.FileExists(pidFile) Then
  MsgBox "No tracked Nihongo N5 server is running. Start it with START-NIHONGO-N5.vbs.", vbInformation, "Nihongo N5"
  WScript.Quit 0
End If

On Error Resume Next
pid = CLng(Trim(fso.OpenTextFile(pidFile, 1).ReadAll()))
If Err.Number <> 0 Or pid < 1 Then
  Err.Clear
  fso.DeleteFile pidFile, True
  MsgBox "The saved server ID was invalid; removed the stale marker.", vbExclamation, "Nihongo N5"
  WScript.Quit 1
End If

Set svc = GetObject("winmgmts:\\.\root\cimv2")
Set processes = svc.ExecQuery("SELECT ProcessId, CommandLine FROM Win32_Process WHERE ProcessId=" & pid)
For Each process In processes
  cmd = ""
  If Not IsNull(process.CommandLine) Then cmd = CStr(process.CommandLine)
  If InStr(1, cmd, root & "\serve.py", vbTextCompare) > 0 Then
    result = process.Terminate(0)
    If result = 0 Then stopped = True
  End If
Next
On Error GoTo 0

' Remove the markers even when the server already exited.
On Error Resume Next
fso.DeleteFile pidFile, True
If fso.FileExists(root & "\server-port.txt") Then fso.DeleteFile root & "\server-port.txt", True
On Error GoTo 0

If stopped Then
  MsgBox "Nihongo N5 server stopped.", vbInformation, "Nihongo N5"
Else
  MsgBox "The tracked server process was already closed or no longer matches this project. Stale markers were removed.", vbInformation, "Nihongo N5"
End If
