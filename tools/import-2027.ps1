# Solo se publican las presentaciones HTML. Las imagenes relativas quedan integradas.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$zip = [IO.Compression.ZipFile]::OpenRead((Join-Path $root 'fuentes/2027.zip'))
$utf8 = [Text.UTF8Encoding]::new($false)
try {
  $rows = foreach ($entry in $zip.Entries) {
    if ($entry.FullName -notmatch '^2027/(Freshmen|Juniors)/(\d{2}) - ([^/]+)/Presentacion (\d{1,2}) de (Marzo|Abril) \(interactiva\)\.html$' -or $entry.FullName -match 'planning|planificaci') { continue }
    $level = if ($Matches[1] -eq 'Freshmen') { 'Freshman' } else { 'Junior' }
    $id = $Matches[2]
    $title = $Matches[3]
    $day = $Matches[4].PadLeft(2,'0')
    $month = if ($Matches[5] -eq 'Marzo') { '03' } else { '04' }
    $reader = [IO.StreamReader]::new($entry.Open())
    try { $html = $reader.ReadToEnd() } finally { $reader.Dispose() }
    # La diapositiva oculta y su acceso son exclusivos del docente.
    $html = $html -replace '(?s)<section class="slide *" id="materiales" data-hidden>.*?</section>', ''
    $html = $html.Replace(', M materiales','') -replace "else if\(e.key==='m'.*?else step\(0\);\}", ''
    if ($html -match 'Solo para el docente|\.docx|id="materiales"|planning') { throw "Revisar material docente en $title" }
    $folder = $entry.FullName.Substring(0,$entry.FullName.LastIndexOf('/')+1)
    $images = [regex]::Matches($html,'(?<=src="|url\()Imagenes/[\w -]+\.webp') | Select-Object -ExpandProperty Value -Unique
    foreach ($image in $images) {
      $item = $zip.GetEntry($folder+$image)
      if (!$item) { throw "Falta $folder$image" }
      $stream = $item.Open()
      $buffer = [IO.MemoryStream]::new()
      try {
        $stream.CopyTo($buffer)
        $html = $html.Replace($image, 'data:image/webp;base64,'+[Convert]::ToBase64String($buffer.ToArray()))
      } finally { $stream.Dispose(); $buffer.Dispose() }
    }
    $file = "presentations/2027/$level/$id.html"
    [void][IO.Directory]::CreateDirectory((Join-Path $root "presentations/2027/$level"))
    [IO.File]::WriteAllText((Join-Path $root $file),$html,$utf8)
    [pscustomobject]@{level=$level;id=$id;title=$title;date="2027-$month-$day";file=$file}
  }
  if ($rows.Count -ne 35) { throw "Revisar el inventario de presentaciones." }
  [IO.File]::WriteAllText((Join-Path $root 'data/presentations.js'), 'const sessions2027 = '+(ConvertTo-Json -InputObject $rows -Depth 4)+";`n",$utf8)
} finally { $zip.Dispose() }


