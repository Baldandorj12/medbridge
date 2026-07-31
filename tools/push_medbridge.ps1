$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$env:GIT_TERMINAL_PROMPT = '0'
$env:GCM_INTERACTIVE = 'Never'

git -C $repo add -A
$hasChanges = git -C $repo diff --cached --quiet; if ($LASTEXITCODE -eq 0) { Write-Host 'No changes to commit.' } else {
  git -C $repo commit -m ('Update medbridge data ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
}
git -C $repo push origin main
