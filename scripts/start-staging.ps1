$ErrorActionPreference = 'Stop'
$project = Split-Path $PSScriptRoot -Parent

function Get-PreviewState([int]$port) {
    $socket = New-Object Net.Sockets.TcpClient
    try {
        $socket.Connect([Net.IPAddress]::Loopback, $port)
    } catch {
        $cause = $_.Exception.GetBaseException()
        if ($cause -is [Net.Sockets.SocketException] -and $cause.SocketErrorCode -eq 'ConnectionRefused') {
            return 'available'
        }
        throw
    } finally {
        $socket.Dispose()
    }

    # An open port might belong to a different development server.
    $request = [Net.HttpWebRequest]::Create("http://127.0.0.1:$port/homepage-1.html")
    $request.Proxy = $null
    $request.Timeout = 2000
    $request.ReadWriteTimeout = 2000
    $request.AllowAutoRedirect = $false
    $request.Accept = 'text/html'
    try {
        $response = $request.GetResponse()
        $reader = New-Object IO.StreamReader($response.GetResponseStream())
        if ($reader.ReadToEnd().Contains('<title>Homepage #1 | AANZPA</title>')) { return 'ready' }
    } catch [Net.WebException] {
        # The listener answered with an error or does not serve this site.
    } finally {
        if ($reader) { $reader.Dispose() }
        if ($response) { $response.Dispose() }
    }
    return 'occupied'
}

function Start-AanzpaPreview([int[]]$ports) {
    $available = $null
    foreach ($port in $ports) {
        $state = Get-PreviewState $port
        if ($state -eq 'ready') { return "http://127.0.0.1:$port/homepage-1.html" }
        if ($state -eq 'available' -and $null -eq $available) { $available = $port }
    }
    if ($null -eq $available) { throw "No free staging port in the range $($ports[0]) to $($ports[-1])." }

    $cli = 'node_modules/browser-sync/dist/bin.js'
    if (-not (Test-Path (Join-Path $project $cli))) { throw "Run npm ci in $project to install the preview server." }
    $server = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList @(
        $cli, 'start', '--server', '--files', '"*.html,assets/**/*"', '--host', '127.0.0.1',
        '--listen', '127.0.0.1', '--port', $available, '--no-ui', '--no-open', '--no-notify'
    ) -WorkingDirectory $project -WindowStyle Hidden -PassThru
    $deadline = (Get-Date).AddSeconds(25)
    do {
        Start-Sleep -Milliseconds 200
        if ((Get-PreviewState $available) -eq 'ready') { return "http://127.0.0.1:$available/homepage-1.html" }
    } until ($server.HasExited -or (Get-Date) -gt $deadline)
    throw 'The local preview server did not start.'
}

if ($MyInvocation.InvocationName -ne '.') {
    $mutex = New-Object Threading.Mutex($false, 'Local\AANZPA-Staging-Launch')
    $locked = $false
    try {
        $locked = $mutex.WaitOne(30000)
        if (-not $locked) { throw 'Another launch is still starting. Try again in a moment.' }
        $url = Start-AanzpaPreview (5173..5177)
        Start-Process $url
    } catch {
        Add-Type -AssemblyName System.Windows.Forms
        [void][Windows.Forms.MessageBox]::Show($_.Exception.Message, 'AANZPA - Staging')
        exit 1
    } finally {
        if ($locked) { $mutex.ReleaseMutex() }
        $mutex.Dispose()
    }
}
