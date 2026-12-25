Add-Type -AssemblyName System.Drawing
$dir = Join-Path $PSScriptRoot 'textures'
$W = 1050; $H = 1485
$bmp = New-Object System.Drawing.Bitmap($W, $H)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.TextRenderingHint = 'ClearTypeGridFit'
$g.Clear([System.Drawing.Color]::FromArgb(246,244,238))
$ink = [System.Drawing.Color]::FromArgb(30,32,38)
$blue = [System.Drawing.Color]::FromArgb(28,74,142)
$red = [System.Drawing.Color]::FromArgb(170,40,36)
$pen = New-Object System.Drawing.Pen($ink, 3)
$penThin = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(205,205,200), 2)
$fTitle = New-Object System.Drawing.Font('Microsoft YaHei', 34, [System.Drawing.FontStyle]::Bold)
$fSub = New-Object System.Drawing.Font('Microsoft YaHei', 22, [System.Drawing.FontStyle]::Bold)
$fBody = New-Object System.Drawing.Font('Microsoft YaHei', 17)
$fSmall = New-Object System.Drawing.Font('Microsoft YaHei', 15)
$LM = 70; $RM = 980   # left/right margins, no text past 980

$g.DrawString('模拟电子技术实验报告', $fTitle, (New-Object System.Drawing.SolidBrush($ink)), $LM, 62)
$g.DrawLine((New-Object System.Drawing.Pen($red, 4)), $LM, 145, $RM, 145)
$g.DrawString('实验二  单级共射放大电路', $fSub, (New-Object System.Drawing.SolidBrush($blue)), $LM, 175)
$g.DrawString('姓名：________  学号：__________  班级：________  日期：2026-12-21', $fBody, (New-Object System.Drawing.SolidBrush($ink)), $LM, 232)
$g.DrawLine($pen, $LM, 285, $RM, 285)
$y = 320
$lines = @(
 '一、实验目的',
 '    1. 掌握单级共射放大电路静态工作点的设置与调试方法。',
 '    2. 熟悉电压放大倍数、输入输出波形的测量方法。',
 '二、实验器材',
 '    模拟电路实验系统 V2.0、双踪示波器、函数信号发生器、',
 '    直流稳压电源、数字万用表、交流毫伏表。',
 '三、实验内容与步骤',
 '    1. 按图搭接电路，检查电源与地线，确认无误后接通 +12V 电源。',
 '    2. 调整偏置电位器使静态工作点合适，测量 IB、IC、UCE 并记录。',
 '    3. 输入端加入 1kHz 正弦信号，观察 vi、vo 波形，用毫伏表测放大倍数。')
foreach ($t in $lines) { $g.DrawString($t, $fBody, (New-Object System.Drawing.SolidBrush($ink)), $LM, $y); $y += 36 }
$y += 12
$g.DrawString('四、数据记录', $fSub, (New-Object System.Drawing.SolidBrush($blue)), $LM, $y); $y += 44
# gain table (left), compact columns
$x0 = 76; $cw = 138; $rh = 40
$headers = @('Ui (mV)', 'Uo (V)', 'Au=Uo/Ui')
for ($c = 0; $c -lt $headers.Length; $c++) {
    $g.DrawRectangle($pen, $x0 + $c * $cw, $y, $cw, $rh)
    $g.DrawString($headers[$c], $fSub, (New-Object System.Drawing.SolidBrush($ink)), $x0 + $c * $cw + 14, $y + 3)
}
$rows = @(@('20', '0.82', ''), @('50', '2.05', ''), @('100', '4.10', ''))
for ($r = 0; $r -lt $rows.Length; $r++) {
    for ($c = 0; $c -lt 3; $c++) {
        $g.DrawRectangle($pen, $x0 + $c * $cw, $y + ($r + 1) * $rh, $cw, $rh)
        if ($rows[$r][$c] -ne '') { $g.DrawString($rows[$r][$c], $fBody, (New-Object System.Drawing.SolidBrush($ink)), $x0 + $c * $cw + 48, $y + ($r + 1) * $rh + 4) }
    }
}
# waveform box below the table, full usable width
$wy = $y + 4 * $rh + 16
$wx = $LM; $ww = $RM - $LM; $wh = 170
$g.DrawRectangle($pen, $wx, $wy, $ww, $wh)
for ($k = 0; $k -le 4; $k++) { $g.DrawLine($penThin, $wx, $wy + $k * ($wh / 4), $wx + $ww, $wy + $k * ($wh / 4)) }
for ($k = 0; $k -le 8; $k++) { $g.DrawLine($penThin, $wx + $k * ($ww / 8), $wy, $wx + $k * ($ww / 8), $wy + $wh) }
$wpen = New-Object System.Drawing.Pen($blue, 4)
$seq = New-Object System.Collections.ArrayList
for ($i = 0; $i -le 60; $i++) {
    $t = [double]$i / 60.0
    $sx = [double]$wx + 12.0 + ($ww - 24.0) * $t
    $sy = [double]$wy + $wh / 2.0 - 55.0 * [Math]::Sin($t * 2.0 * [Math]::PI * 2.0)
    [void]$seq.Add(@($sx, $sy))
}
for ($i = 0; $i -lt $seq.Count - 1; $i++) { $g.DrawLine($wpen, $seq[$i][0], $seq[$i][1], $seq[$i+1][0], $seq[$i+1][1]) }
$g.DrawString('输入 vi（上） / 输出 vo 反相（下）', $fSmall, (New-Object System.Drawing.SolidBrush($ink)), $wx + 18, $wy + 12)
# lower section: summary lines
$y2 = $wy + $wh + 30
$g.DrawString('五、实验小结与思考', $fSub, (New-Object System.Drawing.SolidBrush($blue)), $LM, $y2); $y2 += 46
for ($k = 0; $k -lt 5; $k++) { $g.DrawLine($penThin, $LM, $y2 + $k * 40, $RM, $y2 + $k * 40) }
$g.DrawString('指导教师签字：____________        成绩：________', $fSmall, (New-Object System.Drawing.SolidBrush($ink)), $LM, 1405)
$bmp.Save((Join-Path $dir 'tex_handout.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output 'tex_handout.png done'
