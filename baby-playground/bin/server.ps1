param(
    [string]$Root = ".",
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
$rootPath = (Resolve-Path -LiteralPath $Root).Path.TrimEnd('\', '/')

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".xml"  = "application/xml; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".gif"  = "image/gif"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
try {
    $listener.Start()
} catch {
    Write-Host ""
    Write-Host "[启动失败] 端口 $Port 可能已被占用，请先关闭之前打开的预览窗口后重试。" -ForegroundColor Red
    Write-Host "详细错误: $($_.Exception.Message)"
    exit 1
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  宝宝乐园局域网服务已启动（JavaScript MIME 已适配老 Kindle）" -ForegroundColor Cyan
Write-Host "  请让 Kindle 连接与电脑相同的 Wi-Fi，在体验版浏览器输入："
try {
    $ips = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
        Where-Object { $_.OperationalStatus -eq 'Up' } |
        ForEach-Object { $_.GetIPProperties().UnicastAddresses } |
        Where-Object { $_.Address.AddressFamily -eq 'InterNetwork' -and $_.Address.ToString() -notlike '127.*' -and $_.Address.ToString() -notlike '169.254.*' } |
        ForEach-Object { $_.Address.ToString() } |
        Select-Object -Unique
    foreach ($ip in $ips) { Write-Host "     http://${ip}:$Port/" -ForegroundColor Yellow }
} catch {}
Write-Host "  电脑预览：http://127.0.0.1:$Port/"
Write-Host "  按 Ctrl+C 或直接关闭窗口即可停止。"
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "提示：如果弹出 Windows 防火墙提示，请勾选【专用网络】并点击【允许访问】。"

try {
    while ($true) {
        if (-not $listener.Pending()) {
            Start-Sleep -Milliseconds 30
            continue
        }

        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 3000
            $client.SendTimeout = 10000
            $stream = $client.GetStream()
            $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII)
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                continue
            }

            while ($true) {
                $headerLine = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($headerLine)) { break }
            }

            $parts = $requestLine.Split(' ')
            $method = if ($parts.Length -ge 1) { $parts[0].ToUpper() } else { "GET" }
            $rawTarget = if ($parts.Length -ge 2) { $parts[1] } else { "/" }

            $qIdx = $rawTarget.IndexOf('?')
            if ($qIdx -ge 0) {
                $rawTarget = $rawTarget.Substring(0, $qIdx)
            }
            $relPath = [System.Uri]::UnescapeDataString($rawTarget).TrimStart('/')
            if ([string]::IsNullOrEmpty($relPath)) {
                $relPath = "index.html"
            }
            $relPath = $relPath -replace '/', '\'

            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $rootPath $relPath))
            $allowedPrefix = $rootPath + "\"

            if ($fullPath.StartsWith($allowedPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                $body = [System.IO.File]::ReadAllBytes($fullPath)
                $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
                $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
                $headerText = "HTTP/1.1 200 OK`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
                $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
                $stream.Write($headerBytes, 0, $headerBytes.Length)
                if ($method -ne "HEAD" -and $body.Length -gt 0) {
                    $stream.Write($body, 0, $body.Length)
                }
            } else {
                $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $headerText = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($notFound.Length)`r`nConnection: close`r`n`r`n"
                $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
                $stream.Write($headerBytes, 0, $headerBytes.Length)
                if ($method -ne "HEAD") {
                    $stream.Write($notFound, 0, $notFound.Length)
                }
            }
            $stream.Flush()
        } catch {
        } finally {
            try { $client.Close() } catch {}
        }
    }
} finally {
    $listener.Stop()
}
