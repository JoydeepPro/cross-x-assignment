# Apply Kanban schema to your Supabase project
# Usage: .\scripts\setup-database.ps1

param(
  [string]$DbPassword = $env:SUPABASE_DB_PASSWORD
)

$ProjectRef = "yzeaoztoyyujwhflpmut"

if (-not $DbPassword) {
  Write-Host ""
  Write-Host "Database password required." -ForegroundColor Yellow
  Write-Host "Get it from: Supabase Dashboard -> Project Settings -> Database -> Database password"
  Write-Host ""
  $DbPassword = Read-Host "Enter your Supabase database password" -AsSecureString
  $DbPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($DbPassword)
  )
}

$EncodedPassword = [uri]::EscapeDataString($DbPassword)
$DbUrl = "postgresql://postgres:${EncodedPassword}@db.${ProjectRef}.supabase.co:5432/postgres"

Write-Host "Applying schema migration..." -ForegroundColor Cyan
npx supabase db push --db-url $DbUrl

if ($LASTEXITCODE -eq 0) {
  Write-Host "Schema applied successfully. Refresh http://localhost:3000/boards" -ForegroundColor Green
} else {
  Write-Host ""
  Write-Host "CLI push failed. Apply manually:" -ForegroundColor Yellow
  Write-Host "1. Open https://supabase.com/dashboard/project/$ProjectRef/sql/new"
  Write-Host "2. Paste contents of supabase/migrations/20250606000000_initial_kanban_schema.sql"
  Write-Host "3. Click Run"
}
