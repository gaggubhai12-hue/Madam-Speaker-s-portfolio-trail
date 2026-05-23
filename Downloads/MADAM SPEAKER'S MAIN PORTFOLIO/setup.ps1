# Darshini's 3D Portfolio Setup & Installation Script
# This script will check for Node.js, install it via winget if missing, refresh paths, install dependencies, and launch.

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   Setting up Darshini's Portfolio Website  " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Check if Node.js is installed
$NodeInstalled = $false
try {
    $null = Get-Command node -ErrorAction Stop
    $NodeInstalled = $true
    $NodeVer = node -v
    Write-Host "Found Node.js installed: $NodeVer" -ForegroundColor Green
}
catch {
    $NodeInstalled = $false
}

if (-not $NodeInstalled) {
    Write-Host "Node.js was not detected in your PATH environment." -ForegroundColor Yellow
    Write-Host "Attempting automatic installation of Node.js via winget..." -ForegroundColor Yellow

    try {
        # Install Node.js LTS silently
        Start-Process winget -ArgumentList "install OpenJS.NodeJS --silent --accept-source-agreements --accept-package-agreements" -NoNewWindow -Wait
        
        Write-Host "Node.js installation completed! Updating environment PATH..." -ForegroundColor Green
        
        # Refresh current PowerShell environment PATH from registry
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
        
        # Explicitly append standard Node.js path if it exists to be completely secure
        if (Test-Path "C:\Program Files\Nodejs") {
            $env:Path += ";C:\Program Files\Nodejs"
        }
        
        # Verify node is available
        $NodeVer = node -v
        Write-Host "Successfully installed Node.js $NodeVer!" -ForegroundColor Green
    }
    catch {
        Write-Host "Automatic installation via winget failed or requires a fresh terminal." -ForegroundColor Red
        Write-Host "Please manual install Node.js (LTS version) from: https://nodejs.org/" -ForegroundColor Yellow
        Write-Host "After installing, restart your terminal and run 'npm install' and 'npm run dev' inside this folder." -ForegroundColor Yellow
        Pause
        Exit
    }
}

# 2. Install dependencies
Write-Host "`nInstalling dependencies (Three.js, React Three Fiber, Framer Motion, Tailwind CSS v4)..." -ForegroundColor Cyan
try {
    # Check if node_modules already exists
    if (Test-Path "node_modules") {
        Write-Host "node_modules directory found. Skipping fresh install. If you have errors, delete node_modules and re-run this script." -ForegroundColor Yellow
    }
    else {
        npm install
        Write-Host "Dependencies installed successfully!" -ForegroundColor Green
    }
}
catch {
    Write-Host "Error installing dependencies. Trying to run npm install with force..." -ForegroundColor Yellow
    npm install --force
}

# 3. Start dev server
Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "   Starting 3D storytelling portfolio on http://localhost:3000   " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "Press Ctrl+C inside the terminal to stop the server anytime." -ForegroundColor Yellow

npm run dev
