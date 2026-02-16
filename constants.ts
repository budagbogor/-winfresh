export const OPTIMIZER_SCRIPT = `<#
.SYNOPSIS
    WinFresh Optimizer - Safe & Fast
.DESCRIPTION
    Script untuk membersihkan cache, optimasi RAM, dan flush network.
    Otomatis meminta akses Administrator (Self-Elevation).
#>

# --- AUTO ELEVATION CHECK ---
# Cek apakah script berjalan sebagai Administrator
$currentPrincipal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
$isAdmin = $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "Sedang meminta akses Administrator..." -ForegroundColor Yellow
    
    # Jika script dijalankan dari file (.ps1)
    if ($PSCommandPath) {
        try {
            # Jalankan ulang script ini dengan akses Administrator
            Start-Process PowerShell -Verb RunAs "-NoProfile -ExecutionPolicy Bypass -File \`"$PSCommandPath\`""
            Exit # Tutup window non-admin saat ini
        } catch {
            Write-Warning "Gagal melakukan elevasi otomatis."
        }
    } else {
        Write-Warning "Script tidak berjalan sebagai file."
    }
    
    # Fallback jika gagal auto-elevate
    Write-Host ""
    Write-Warning "Script ini WAJIB dijalankan sebagai Administrator."
    Write-Host "Cara yang benar:" -ForegroundColor White
    Write-Host "1. Klik Kanan file .ps1" -ForegroundColor Green
    Write-Host "2. Pilih 'Run with PowerShell' (atau Run as Administrator)" -ForegroundColor Green
    Write-Host ""
    Read-Host "Tekan Enter untuk menutup window ini..."
    Exit
}

# Set Execution Policy untuk sesi ini agar tidak diblokir
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force -ErrorAction SilentlyContinue

# --- FUNGSI OPTIMASI ---

# Definisi Native Method untuk EmptyWorkingSet (Optimasi RAM)
$MethodDefinition = @'
using System;
using System.Runtime.InteropServices;
public class MemoryCleaner {
    [DllImport("psapi.dll")]
    public static extern int EmptyWorkingSet(IntPtr hwProc);
}
'@
try {
    Add-Type -TypeDefinition $MethodDefinition -Language CSharp -ErrorAction SilentlyContinue
} catch {
    # Abaikan error jika type sudah dimuat sebelumnya
}

function Show-Header {
    Clear-Host
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "      WINDOWS FRESH & FAST OPTIMIZER (SAFE MODE)" -ForegroundColor White
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "Status: Running as Administrator" -ForegroundColor DarkGray
    Write-Host ""
}

function Clean-SystemTemp {
    Write-Host "[1/4] Membersihkan System Temporary Files..." -ForegroundColor Yellow
    
    $items = 0
    # Hapus Temp Folder User
    if (Test-Path $env:TEMP) {
        Get-ChildItem -Path $env:TEMP -Recurse -ErrorAction SilentlyContinue | ForEach-Object { 
            Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue 
            $items++
        }
    }
    
    # Hapus Windows Temp
    if (Test-Path "C:\\Windows\\Temp") {
        Get-ChildItem -Path "C:\\Windows\\Temp" -Recurse -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    }
    
    # Hapus Prefetch (File > 7 hari agar boot tetap cepat)
    if (Test-Path "C:\\Windows\\Prefetch") {
        Get-ChildItem -Path "C:\\Windows\\Prefetch" -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-7) } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    }
    
    Write-Host "      Selesai membersihkan file sampah." -ForegroundColor Green
}

function Clean-WindowsUpdate {
    Write-Host "[2/4] Membersihkan Cache Windows Update..." -ForegroundColor Yellow
    Write-Host "      Menghentikan service (wuauserv, bits)..." -ForegroundColor Gray
    Stop-Service -Name wuauserv -Force -ErrorAction SilentlyContinue
    Stop-Service -Name bits -Force -ErrorAction SilentlyContinue
    
    Write-Host "      Menghapus file cache update..." -ForegroundColor Gray
    Remove-Item -Path "C:\\Windows\\SoftwareDistribution\\Download\\*" -Recurse -Force -ErrorAction SilentlyContinue
    
    Write-Host "      Menyalakan kembali service..." -ForegroundColor Gray
    Start-Service -Name wuauserv -ErrorAction SilentlyContinue
    Start-Service -Name bits -ErrorAction SilentlyContinue
    Write-Host "      Selesai!" -ForegroundColor Green
}

function Optimize-RAM {
    Write-Host "[3/4] Mengoptimalkan RAM (EmptyWorkingSet)..." -ForegroundColor Yellow
    $processes = Get-Process
    $count = 0
    foreach ($proc in $processes) {
        try {
            # Mengosongkan working set memori tanpa mematikan aplikasi
            [MemoryCleaner]::EmptyWorkingSet($proc.Handle) | Out-Null
            $count++
        } catch {
            # Skip akses ditolak pada system process
        }
    }
    Write-Host "      RAM berhasil di-refresh pada $count proses!" -ForegroundColor Green
}

function Flush-Network {
    Write-Host "[4/4] Flush DNS & Reset Network Cache..." -ForegroundColor Yellow
    Invoke-Expression "ipconfig /flushdns" | Out-Null
    Invoke-Expression "netsh winsock reset" | Out-Null
    Write-Host "      DNS Resolver Cache Flushed." -ForegroundColor Green
}

# --- MENU UTAMA ---
$running = $true
while ($running) {
    Show-Header
    Write-Host "Pilih menu optimasi:" -ForegroundColor White
    Write-Host " [1] Bersihkan Sampah (Temp & Old Prefetch)" -ForegroundColor Green
    Write-Host " [2] Hapus Windows Update Cache (Fix Update/Space)" -ForegroundColor Green
    Write-Host " [3] Optimasi RAM (Tanpa tutup aplikasi)" -ForegroundColor Green
    Write-Host " [4] Flush DNS & Internet Cache" -ForegroundColor Green
    Write-Host " [5] LAKUKAN SEMUA (Recommended)" -ForegroundColor Magenta
    Write-Host " [Q] Keluar" -ForegroundColor Gray
    Write-Host ""
    
    $choice = Read-Host "Ketik angka pilihan Anda"

    switch ($choice) {
        "1" { Clean-SystemTemp; Pause }
        "2" { Clean-WindowsUpdate; Pause }
        "3" { Optimize-RAM; Pause }
        "4" { Flush-Network; Pause }
        "5" { 
            Clean-SystemTemp
            Clean-WindowsUpdate
            Optimize-RAM
            Flush-Network
            Write-Host ""
            Write-Host "==========================================" -ForegroundColor Cyan
            Write-Host "      OPTIMASI TOTAL SELESAI" -ForegroundColor Cyan
            Write-Host "==========================================" -ForegroundColor Cyan
            Write-Host "PC Anda sekarang lebih fresh!" -ForegroundColor Yellow
            Pause 
        }
        "Q" { $running = $false }
        "q" { $running = $false }
        Default { Write-Host "Pilihan tidak valid." -ForegroundColor Red; Start-Sleep -s 1 }
    }
}
`;