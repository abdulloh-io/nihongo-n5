Option Explicit

Dim fso, shell, root, http, i, port, pythonExe, url
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
root = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = root

' Reuse this project if it is already running on one of its usual ports.
For port = 8081 To 8100
  url = "http://127.0.0.1:" & port & "/"
  If IsProjectReady(url) Then
    shell.Run url, 1, False
    WScript.Quit 0
  End If
Next

pythonExe = FindPython()
If Len(pythonExe) = 0 Then
  MsgBox "Python 3 could not be run from Command Prompt. Open Command Prompt and check: python --version" & vbCrLf & vbCrLf & "If that fails, reinstall Python 3 and enable 'Add python.exe to PATH'.", vbExclamation, "Nihongo N5"
  WScript.Quit 1
End If

' serve.py automatically uses the first available port from 8081 to 8100.
On Error Resume Next
Err.Clear
shell.Run Quote(pythonExe) & " -u " & Quote(root & "\serve.py") & " 8081", 0, False
If Err.Number <> 0 Then
  MsgBox "Could not start Python:" & vbCrLf & pythonExe & vbCrLf & Err.Description, vbExclamation, "Nihongo N5"
  WScript.Quit 1
End If
On Error GoTo 0

For i = 1 To 40
  WScript.Sleep 300
  For port = 8081 To 8100
    url = "http://127.0.0.1:" & port & "/"
    If IsProjectReady(url) Then
      shell.Run url, 1, False
      WScript.Quit 0
    End If
  Next
Next

MsgBox "Python 3 was found here:" & vbCrLf & pythonExe & vbCrLf & vbCrLf & "But the project did not answer on ports 8081–8100. See server.log beside this launcher for details.", vbExclamation, "Nihongo N5"
WScript.Quit 1

Function FindPython()
  Dim candidates, candidate, proc, output, line, parts, path
  candidates = Array("python -c ""import sys; print(sys.executable)""", "py -3 -c ""import sys; print(sys.executable)""")
  For Each candidate In candidates
    On Error Resume Next
    Err.Clear
    Set proc = shell.Exec("cmd.exe /c " & candidate)
    If Err.Number = 0 Then
      output = proc.StdOut.ReadAll()
      proc.StdErr.ReadAll()
      If proc.ExitCode = 0 Then
        parts = Split(Replace(output, vbCr, ""), vbLf)
        For Each line In parts
          path = Trim(line)
          If Len(path) > 0 And fso.FileExists(path) Then
            FindPython = path
            On Error GoTo 0
            Exit Function
          End If
        Next
      End If
    End If
    Set proc = Nothing
    On Error GoTo 0
  Next
  FindPython = ""
End Function

Function IsProjectReady(address)
  On Error Resume Next
  Err.Clear
  Set http = CreateObject("WinHttp.WinHttpRequest.5.1")
  http.SetTimeouts 400, 400, 400, 600
  http.Open "GET", address, False
  http.Send
  IsProjectReady = (Err.Number = 0 And http.Status = 200 And InStr(1, http.ResponseText, "<title>Nihongo N5</title>", vbTextCompare) > 0)
  Err.Clear
  Set http = Nothing
  On Error GoTo 0
End Function

Function Quote(value)
  Quote = Chr(34) & value & Chr(34)
End Function
