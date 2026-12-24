# Zelo - sensor do Windows. Le APENAS: nome do programa em foco, titulo da
# janela, onde ela esta na tela, tempo sem mexer no mouse/teclado e posicao do cursor.
# Nao le teclas, nao tira print, nao toca na memoria de nenhum programa.
param([int]$PaiPid = 0, [switch]$SemCursor) # SemCursor: a janela do Electron ja sabe onde esta o mouse
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class Zelo {
  [StructLayout(LayoutKind.Sequential)] struct LII { public uint cb; public uint t; }
  [StructLayout(LayoutKind.Sequential)] public struct PT { public int X; public int Y; }
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LII i);
  [DllImport("user32.dll")] public static extern bool GetCursorPos(out PT p);
  [StructLayout(LayoutKind.Sequential)] struct RC { public int L; public int T; public int R; public int B; }
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RC r);
  public static int[] Lugar() { RC r; GetWindowRect(GetForegroundWindow(), out r); return new int[] { r.L, r.T, r.R - r.L, r.B - r.T }; }
  public static uint Pid() { uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return p; }
  public static string Titulo() { var s = new StringBuilder(512); GetWindowText(GetForegroundWindow(), s, 512); return s.ToString(); }
  public static int Ocioso() {
    var i = new LII(); i.cb = (uint)Marshal.SizeOf(typeof(LII)); GetLastInputInfo(ref i);
    return (int)(unchecked((uint)Environment.TickCount - i.t) / 1000);
  }
}
'@
$telas = @([System.Windows.Forms.Screen]::AllScreens | ForEach-Object {
  @{ x = $_.WorkingArea.X; y = $_.WorkingArea.Y; l = $_.WorkingArea.Width; a = $_.WorkingArea.Height; principal = $_.Primary }
})
[Console]::WriteLine((@{ tipo = 'telas'; telas = $telas } | ConvertTo-Json -Compress -Depth 4))
$n = 0; $ux = 0; $uy = 0
while ($true) {
  $p = New-Object Zelo+PT
  if (-not $SemCursor -and [Zelo]::GetCursorPos([ref]$p) -and (($p.X -ne $ux) -or ($p.Y -ne $uy))) {
    $ux = $p.X; $uy = $p.Y
    [Console]::WriteLine('{"tipo":"cursor","x":' + $ux + ',"y":' + $uy + '}')
  }
  if ($SemCursor -or $n % 13 -eq 0) {
    if ($PaiPid -and -not (Get-Process -Id $PaiPid)) { exit }
    $proc = (Get-Process -Id ([Zelo]::Pid())).ProcessName
    [Console]::WriteLine((@{ tipo = 'janela'; processo = [string]$proc; titulo = [Zelo]::Titulo(); lugar = [Zelo]::Lugar(); ociosoSeg = [Zelo]::Ocioso() } | ConvertTo-Json -Compress))
  }
  $n++
  Start-Sleep -Milliseconds $(if ($SemCursor) { 2000 } else { 150 })
}
