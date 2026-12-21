# Receive only file bytes on stdin. No document paths or user-supplied commands.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$methods = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1
}
$operation = $methods | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1' } | Select-Object -First 1
$action = $methods | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
function Wait-Operation($job, [Type]$type) {
    $task = $operation.MakeGenericMethod($type).Invoke($null,@($job))
    $task.GetAwaiter().GetResult()
}
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (!$engine) { throw 'OCR unavailable' }
$memory = [IO.MemoryStream]::new()
[Console]::OpenStandardInput().CopyTo($memory)
$memory.Position = 0
$stream = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($memory)
if ([Text.Encoding]::ASCII.GetString($memory.GetBuffer(),0,5) -eq '%PDF-') {
    $pdf = Wait-Operation ([Windows.Data.Pdf.PdfDocument]::LoadFromStreamAsync($stream)) ([Windows.Data.Pdf.PdfDocument])
    $page = $pdf.GetPage(0)
    $image = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
    $options = [Windows.Data.Pdf.PdfPageRenderOptions]::new()
    $options.DestinationWidth = [uint32](2000 * $page.Size.Width / [Math]::Max($page.Size.Width,$page.Size.Height))
    $task = $action.Invoke($null,@($page.RenderToStreamAsync($image,$options)))
    $task.Wait()
    $page.Dispose()
    $image.Seek(0)
    $stream = $image
}
$decoder = Wait-Operation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
if ([long]$decoder.PixelWidth * $decoder.PixelHeight -gt 40000000) {throw 'Image too large'}
$transform = [Windows.Graphics.Imaging.BitmapTransform]::new()
$factor = [Math]::Min(1,2200/[Math]::Max($decoder.PixelWidth,$decoder.PixelHeight))
$transform.ScaledWidth = [Math]::Max(1,[int]($decoder.PixelWidth*$factor))
$transform.ScaledHeight = [Math]::Max(1,[int]($decoder.PixelHeight*$factor))
$bitmap = Wait-Operation ($decoder.GetSoftwareBitmapAsync(
    [Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8,[Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied,
    $transform,[Windows.Graphics.Imaging.ExifOrientationMode]::RespectExifOrientation,
    [Windows.Graphics.Imaging.ColorManagementMode]::DoNotColorManage)) ([Windows.Graphics.Imaging.SoftwareBitmap])
$result = Wait-Operation ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
foreach ($line in $result.Lines) { [Console]::WriteLine($line.Text) }
