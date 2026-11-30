# queue-autoclose.ps1 - safety net for the bridge queue.
# If a page is built but the agent never writes the report, the bridge keeps the slot
# busy and the queue stalls. This watcher frees the slot automatically.
# ASCII only: PowerShell 5.1 reads .ps1 as ANSI, Cyrillic breaks the parser.

$ErrorActionPreference = 'SilentlyContinue'
$root        = 'C:\Users\asukharev\GitHub\iiko-DS\Design-System'
$sent        = Join-Path $root '.ai\sent'
$done        = Join-Path $root '.ai\done'
$log         = Join-Path $root '.ai\log.md'
$pageWaitMin = 3
$failMin     = 75

function LogLine([string]$msg) {
  $ts = Get-Date -Format 'dd.MM.yyyy, HH:mm:ss'
  "[autoclose] $ts | $msg" | Add-Content -Path $log -Encoding UTF8
}

while ($true) {
  try {
    Get-ChildItem $sent -Filter *.md | ForEach-Object {
      $name     = $_.BaseName
      $donePath = Join-Path $done "$name.md"
      if (Test-Path $donePath) { return }

      $text = Get-Content $_.FullName -Raw -Encoding UTF8
      $m    = [regex]::Match($text, 'components-web/components/([A-Za-z0-9\-_]+)/preview\.html')
      $now  = Get-Date

      if ($m.Success) {
        $dir  = $m.Groups[1].Value
        $page = Join-Path $root ("components-web/components/{0}/preview.html" -f $dir)
        if (Test-Path $page) {
          $p   = Get-Item $page
          $age = ($now - $p.LastWriteTime).TotalMinutes
          if ($age -ge $pageWaitMin) {
            $lines = @(
              "# $name - autoclose (page built, agent report missing)",
              "",
              "The bridge kept the slot busy because the report never appeared.",
              "Task closed automatically so the queue keeps moving.",
              "",
              "- Page: components-web/components/$dir/preview.html, $([math]::Round($p.Length/1kb)) KB, modified $($p.LastWriteTime.ToString('dd.MM.yyyy HH:mm')).",
              "- Todo for the main chat: check-page.py, clicks on every interactive, measurements, sync with component Description and HSE 'Usage' frame.",
              "",
              "Report is extended on the first review."
            )
            Set-Content -Path $donePath -Value ($lines -join "`n") -Encoding UTF8
            LogLine "$name | autoclose: page exists, agent report missing"
          }
        } elseif (($now - $_.LastWriteTime).TotalMinutes -ge $failMin) {
          $lines = @(
            "# $name - autoclose: page was not created",
            "",
            "The task sat in .ai/sent longer than $failMin minutes and no page appeared.",
            "Check the chat manually and return the task to .ai/approved if needed."
          )
          Set-Content -Path $donePath -Value ($lines -join "`n") -Encoding UTF8
          LogLine "$name | autoclose: page not created in $failMin min"
        }
      } elseif (($now - $_.LastWriteTime).TotalMinutes -ge $failMin) {
        $lines = @(
          "# $name - autoclose: page path not found in the task",
          "",
          "Task text has no line like components-web/components/<Name>_DS/preview.html.",
          "Check the task manually."
        )
        Set-Content -Path $donePath -Value ($lines -join "`n") -Encoding UTF8
        LogLine "$name | autoclose: page path not found"
      }
    }
  } catch { }
  Start-Sleep -Seconds 60
}
