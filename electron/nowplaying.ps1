# What Windows says is playing: the media session every player reports to. The answer is one line of
# JSON, so the host can read it without a parser of its own. `found` is false when no player holds a
# session, and that is the case a wallpaper falls back to the PC's own numbers for.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime | Out-Null
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  })[0]
function Await($task, $type) {
  $net = $asTask.MakeGenericMethod($type).Invoke($null, @($task))
  $net.Wait(-1) | Out-Null
  $net.Result
}
try {
  $manager = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
  $session = $manager.GetCurrentSession()
  if (-not $session) { '{"found":false}'; exit 0 }
  $props = Await ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
  $playback = $session.GetPlaybackInfo()
  @{
    found = $true
    playing = ($playback.PlaybackStatus.ToString() -eq 'Playing')
    title = [string]$props.Title
    artist = [string]$props.Artist
    app = [string]$session.SourceAppUserModelId
  } | ConvertTo-Json -Compress
} catch {
  '{"found":false}'
}
