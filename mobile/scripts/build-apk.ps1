param(
  [Parameter(Mandatory = $true)]
  [string]$AndroidSdkPath,
  [Parameter(Mandatory = $true)]
  [ValidateSet('arm64-v8a', 'x86_64', 'arm64-v8a,x86_64')]
  [string]$Architectures
)

$ErrorActionPreference = 'Stop'
[string]$mobileRoot = Split-Path -Parent $PSScriptRoot
[string]$expoCommand = Join-Path $mobileRoot 'node_modules/.bin/expo.cmd'
[string]$cmakeVersion = '3.31.6'
if (-not (Test-Path -LiteralPath $expoCommand -PathType Leaf)) {
  throw 'Expo CLI belum terpasang. Jalankan npm ci dari folder mobile.'
}
if (-not (Test-Path -LiteralPath (Join-Path $AndroidSdkPath 'platform-tools/adb.exe') -PathType Leaf)) {
  throw "Android Platform Tools tidak ditemukan di SDK: $AndroidSdkPath"
}
if (-not (Test-Path -LiteralPath (Join-Path $AndroidSdkPath "cmake/$cmakeVersion/bin/ninja.exe") -PathType Leaf)) {
  throw "Pasang CMake $cmakeVersion dari SDK Tools Android Studio untuk mendukung path panjang di Windows."
}

$env:ANDROID_HOME = (Resolve-Path -LiteralPath $AndroidSdkPath).Path
$env:CI = '1'
$env:NODE_ENV = 'production'

Push-Location -LiteralPath $mobileRoot
try {
  [string]$packagePath = Join-Path $mobileRoot 'package.json'
  [string]$originalPackage = Get-Content -LiteralPath $packagePath -Raw
  try {
    & $expoCommand prebuild --platform android --no-install --no-clean
  } finally {
    # Expo Prebuild migrates the default iOS script even for Android-only builds.
    [string]$generatedPackage = Get-Content -LiteralPath $packagePath -Raw
    if ($originalPackage.Contains('"ios": "expo start --ios"') -and $generatedPackage.Contains('"ios": "expo run:ios"')) {
      [System.IO.File]::WriteAllText($packagePath, $generatedPackage.Replace('"ios": "expo run:ios"', '"ios": "expo start --ios"'))
    }
  }
  if ($LASTEXITCODE -ne 0) { throw 'Expo gagal menyiapkan proyek Android. Periksa log Prebuild.' }

  Push-Location -LiteralPath 'android'
  try {
    [string[]]$gradleArguments = @(
      ':app:assembleRelease'
      "-PreactNativeArchitectures=$Architectures"
      "-Pandroid.cmakeVersion=$cmakeVersion"
      '-Djavax.net.ssl.trustStoreType=Windows-ROOT'
      '-Djavax.net.ssl.trustStore=NONE'
      '--console=plain'
    )
    & './gradlew.bat' @gradleArguments
    if ($LASTEXITCODE -ne 0) { throw 'Gradle gagal membuat APK. Periksa bagian What went wrong pada log.' }
  } finally {
    Pop-Location
  }

  [string]$output = Join-Path $mobileRoot 'dist/apk'
  New-Item -Path $output -ItemType Directory -Force | Out-Null
  [string]$apk = Join-Path $output 'PACE-local.apk'
  Copy-Item -LiteralPath 'android/app/build/outputs/apk/release/app-release.apk' -Destination $apk
  Write-Output "APK uji lokal dengan debug keystore: $apk"
} finally {
  Pop-Location
}
