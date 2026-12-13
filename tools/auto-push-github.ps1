param(
    [switch]$Watch,
    [int]$IntervalSeconds = 120,
    [string]$Message = "",
    [string]$RepoUrl = ""
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$ProjectDir = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectDir

# Locate git (prefer portable D:\Tools\git, fallback to system PATH)
$GitExe = "D:\Tools\git\cmd\git.exe"
if (-not (Test-Path $GitExe)) {
    $cmd = Get-Command git -ErrorAction SilentlyContinue
    if ($cmd) { $GitExe = $cmd.Source }
    else {
        Write-Host "[LOI] Khong tim thay git.exe. Hay kiem tra D:\Tools\git\cmd\git.exe" -ForegroundColor Red
        exit 1
    }
}

function Run-Git {
    param([string[]]$GitArgs)
    & $GitExe @GitArgs
    return $LASTEXITCODE
}

$ConfigFile = Join-Path $ProjectDir ".git-autopush.local.json"

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "   VELOCE CHAT - GITHUB AUTO-PUSH TOOL" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Thu muc du an: $ProjectDir" -ForegroundColor DarkGray

# 1. Initialize Git repo if needed
if (-not (Test-Path (Join-Path $ProjectDir ".git"))) {
    Write-Host "[*] Khoi tao Git repository (branch: main)..." -ForegroundColor Yellow
    Run-Git @("init", "-b", "main") | Out-Null
}

# 2. Ensure Git user.name & user.email
$gitName = (& $GitExe config user.name 2>$null)
$gitEmail = (& $GitExe config user.email 2>$null)
if (-not $gitName) {
    Run-Git @("config", "user.name", "Thac Nguyen Dinh Vu (Veloce)") | Out-Null
}
if (-not $gitEmail) {
    Run-Git @("config", "user.email", "thacnguyendinhvu.esports@gmail.com") | Out-Null
}

# 3. Load or setup remote origin
$existingRemote = (& $GitExe remote get-url origin 2>$null)
if (-not $existingRemote) {
    if ($RepoUrl) {
        $targetUrl = $RepoUrl
    } elseif (Test-Path $ConfigFile) {
        $cfg = Get-Content $ConfigFile -Raw | ConvertFrom-Json
        $targetUrl = $cfg.repoUrl
    } else {
        Write-Host ""
        Write-Host "[!] Chua cau hinh link GitHub Repository." -ForegroundColor Yellow
        Write-Host "    Vi du: https://github.com/username/veloce-chat.git" -ForegroundColor DarkGray
        $targetUrl = Read-Host "Nhap URL GitHub Repository cua ban"
    }

    if (-not $targetUrl) {
        Write-Host "[HUY] Chua nhap URL GitHub. Da dung." -ForegroundColor Red
        exit 1
    }

    # Optional Personal Access Token for non-interactive push
    if (-not (Test-Path $ConfigFile) -and $targetUrl -like "https://github.com/*") {
        Write-Host ""
        Write-Host "(Tuy chon) Nhap GitHub Personal Access Token (PAT) de tu dong push khong can hoi mat khau." -ForegroundColor DarkGray
        Write-Host "Nhan Enter de bo qua neu ban dang nhap qua trinh duyet / Git Credential Manager." -ForegroundColor DarkGray
        $pat = Read-Host "GitHub Token (Enter de bo qua)"
        @{ repoUrl = $targetUrl; hasToken = [bool]$pat } | ConvertTo-Json | Set-Content $ConfigFile -Encoding UTF8
        if ($pat) {
            $cleanUrl = $targetUrl -replace "^https://", "https://$($pat)@"
            Run-Git @("remote", "add", "origin", $cleanUrl) | Out-Null
        } else {
            Run-Git @("remote", "add", "origin", $targetUrl) | Out-Null
        }
    } else {
        Run-Git @("remote", "add", "origin", $targetUrl) | Out-Null
    }
    Write-Host "[OK] Da ket noi remote origin!" -ForegroundColor Green
}

function Invoke-SyncPush {
    param([string]$CommitMsg)

    $changes = & $GitExe status --porcelain
    if (-not $changes) {
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Khong co thay doi moi de day len GitHub." -ForegroundColor DarkGray
        return
    }

    Write-Host ""
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Phat hien thay doi:" -ForegroundColor Cyan
    & $GitExe status --short

    if (-not $CommitMsg) {
        $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        $CommitMsg = "chore(veloce-chat): auto-sync $ts"
    }

    Write-Host "[*] Dang stage & commit: `"$CommitMsg`"" -ForegroundColor Yellow
    Run-Git @("add", "-A") | Out-Null
    $commitCode = Run-Git @("commit", "-m", $CommitMsg)
    if ($commitCode -ne 0) {
        Write-Host "[!] Khong co file nao thay doi sau khi stage." -ForegroundColor DarkYellow
        return
    }

    Write-Host "[*] Dang day code len GitHub (origin/main)..." -ForegroundColor Yellow
    $pushCode = Run-Git @("push", "-u", "origin", "main")
    if ($pushCode -eq 0) {
        Write-Host "[THANH CONG] Da day code len GitHub luc $(Get-Date -Format 'HH:mm:ss')!" -ForegroundColor Green
    } else {
        Write-Host "[!] Push gap xung dot hoac loi xac thuc. Thu pull --rebase..." -ForegroundColor Yellow
        Run-Git @("pull", "--rebase", "origin", "main") | Out-Null
        $retryCode = Run-Git @("push", "-u", "origin", "main")
        if ($retryCode -eq 0) {
            Write-Host "[THANH CONG] Da dong bo & day code len GitHub!" -ForegroundColor Green
        } else {
            Write-Host "[LOI] Khong the push len GitHub. Kiem tra lai quyen truy cap / Token / URL repo." -ForegroundColor Red
        }
    }
}

if ($Watch) {
    Write-Host "[CHE DO TU DONG] Theo doi thay doi moi $IntervalSeconds giay. Nhan Ctrl+C de dung." -ForegroundColor Green
    while ($true) {
        Invoke-SyncPush -CommitMsg ""
        Start-Sleep -Seconds $IntervalSeconds
    }
} else {
    if (-not $Message) {
        Write-Host ""
        $inputMsg = Read-Host "Nhap noi dung commit (hoac nhan Enter de tu dong dat ten)"
        $Message = $inputMsg
    }
    Invoke-SyncPush -CommitMsg $Message
}
