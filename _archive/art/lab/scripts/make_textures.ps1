Add-Type -AssemblyName System.Drawing
$out = $args[0]
function New-Canvas($w,$h){ $bmp = New-Object System.Drawing.Bitmap($w,$h); $g=[System.Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode='AntiAlias'; $g.TextRenderingHint='AntiAliasGridFit'; return @($bmp,$g) }
function Save-Canvas($bmp,$g,$path){ $g.Dispose(); $bmp.Save($path,[System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose() }
function Brush($r,$g,$b){ return New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb($r,$g,$b)) }
function Font($name,$size,$style='Regular'){ try { return New-Object System.Drawing.Font($name,$size,[System.Drawing.FontStyle]::$style,[System.Drawing.GraphicsUnit]::Pixel) } catch { return New-Object System.Drawing.Font('SimHei',$size,[System.Drawing.FontStyle]::$style,[System.Drawing.GraphicsUnit]::Pixel) } }

# ---------- 1. PPT slide 4:3 ----------
$c = New-Canvas 1400 1050; $bmp=$c[0]; $g=$c[1]
$g.Clear([System.Drawing.Color]::FromArgb(247,250,252))
# top red header band
$g.FillRectangle((Brush 196 36 44),0,0,1400,150)
$g.FillRectangle((Brush 250 214 120),0,150,1400,6)
$fTitle = Font 'Microsoft YaHei' 70 'Bold'
$g.DrawString('实验注意事项', $fTitle, [System.Drawing.Brushes]::White, 70, 28)
# small circle logo
$g.FillEllipse((Brush 255 255 255), 1160, 28, 90, 90)
$fLogo = Font 'Microsoft YaHei' 34 'Bold'
$g.DrawString('模电', $fLogo, (Brush 196 36 44), 1174, 52)
$items = @(
 '1. 实验前检查实验箱电源与连接导线，确认完好后通电。',
 '2. 严禁带电插拔晶体管、运放芯片及连接线。',
 '3. 按实验步骤接线，注意直流电源正负负极，防止短路。',
 '4. 示波器探头与实验电路共地可靠，测量时勿触碰带电端。',
 '5. 实验结束请整理导线、关闭电源，保持台面整洁。'
)
$fBody = Font 'Microsoft YaHei' 44 'Regular'
$y = 220
foreach($it in $items){
  $g.FillEllipse((Brush 196 36 44), 92, $y+16, 22, 22)
  $g.DrawString($it, $fBody, (Brush 38 48 62), 138, $y)
  $y += 112
}
$g.FillRectangle((Brush 214 220 226),80,900,1240,2)
$fFoot = Font 'Microsoft YaHei' 30 'Regular'
$g.DrawString('模拟电子技术实验  ·  实验教学中心', $fFoot, (Brush 110 120 132), 80, 930)
$fPage = Font 'Microsoft YaHei' 30 'Regular'
$g.DrawString('01', $fPage, (Brush 196 36 44), 1260, 930)
Save-Canvas $bmp $g (Join-Path $out 'tex_slide.png')

# ---------- 2. EL case label ----------
$c = New-Canvas 1600 960; $bmp=$c[0]; $g=$c[1]
$g.Clear([System.Drawing.Color]::FromArgb(24,62,138))
$rect = New-Object System.Drawing.Rectangle(0,0,1600,960)
$grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect,[System.Drawing.Color]::FromArgb(24,72,158),[System.Drawing.Color]::FromArgb(14,44,108),90)
$g.FillRectangle($grad,$rect)
# gold border
$penGold = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(226,190,96),10)
$g.DrawRectangle($penGold,36,36,1528,888)
$penGold2 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180,150,70),3)
$g.DrawRectangle($penGold2,62,62,1476,836)
$fBig = New-Object System.Drawing.Font('Microsoft YaHei', 178, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fSub = New-Object System.Drawing.Font('Microsoft YaHei', 60, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$sf = New-Object System.Drawing.StringFormat
$sf.Alignment = [System.Drawing.StringAlignment]::Center
$sf.LineAlignment = [System.Drawing.StringAlignment]::Center
$g.DrawString('模拟电路实验系统', $fBig, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF(0,250,1600,260)), $sf)
$g.DrawString('模拟电子技术 · 实验教学仪器  V2.0', $fSub, (Brush 236 204 140), (New-Object System.Drawing.RectangleF(0,570,1600,120)), $sf)
# small decorative lines
$g.DrawLine($penGold2, 360, 710, 1240, 710)
Save-Canvas $bmp $g (Join-Path $out 'tex_case_label.png')

# ---------- 3. Left wall poster 1 ----------
$c = New-Canvas 900 1220; $bmp=$c[0]; $g=$c[1]
$g.Clear([System.Drawing.Color]::FromArgb(245,248,250))
$g.FillRectangle((Brush 28 92 172),0,0,900,150)
$fP = Font 'Microsoft YaHei' 60 'Bold'
$g.DrawString('实验室安全管理制度', $fP, [System.Drawing.Brushes]::White, 48, 40)
$rules = @('一、进入实验室必须遵守纪律，保持安静。','二、实验前认真预习，明确实验目的与步骤。','三、严格遵守仪器操作规程，爱护设备。','四、严禁私拉乱接电源，注意用电安全。','五、实验完毕后整理仪器，做好清洁工作。','六、发生故障立即报告指导教师。')
$fR = Font 'Microsoft YaHei' 37 'Regular'
$y=205
foreach($r in $rules){ $g.DrawString($r,$fR,(Brush 40 48 58),55,$y); $y+=128 }
$g.FillRectangle((Brush 28 92 172),0,1150,900,70)
$fSmall = Font 'Microsoft YaHei' 32 'Regular'
$g.DrawString('电子与信息工程学院  ·  实验中心', $fSmall, [System.Drawing.Brushes]::White, 170, 1164)
Save-Canvas $bmp $g (Join-Path $out 'tex_poster1.png')

# ---------- 4. Left wall notice 2 ----------
$c = New-Canvas 800 560; $bmp=$c[0]; $g=$c[1]
$g.Clear([System.Drawing.Color]::FromArgb(236,244,250))
$g.FillRectangle((Brush 32 116 190),0,0,800,100)
$f2=Font 'Microsoft YaHei' 44 'Bold'
$g.DrawString('模拟电子技术实验项目', $f2, [System.Drawing.Brushes]::White, 40, 26)
$f3=Font 'Microsoft YaHei' 31 'Regular'
$lines=@('01  常用电子仪器的使用','02  单级共射放大电路','05  差分放大电路','08  运算放大器线性应用','09  RC 正弦波振荡电路')
$y=150
foreach($l in $lines){ $g.DrawString($l,$f3,(Brush 40 60 80),55,$y); $g.DrawLine((New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180,200,220),2)),55,$y+52,745,$y+52); $y+=78 }
Save-Canvas $bmp $g (Join-Path $out 'tex_poster2.png')

# ---------- 5. Warning sign ----------
$c = New-Canvas 640 640; $bmp=$c[0]; $g=$c[1]
$g.Clear([System.Drawing.Color]::FromArgb(250,210,32))
$g.FillRectangle((Brush 40 36 30),0,0,640,16)
$g.FillRectangle((Brush 40 36 30),0,624,640,16)
$g.FillRectangle((Brush 40 36 30),0,0,16,640)
$g.FillRectangle((Brush 40 36 30),624,0,16,640)
$fW = Font 'Microsoft YaHei' 52 'Bold'
$g.DrawString('当心触电', $fW, (Brush 30 28 24), (New-Object System.Drawing.RectangleF(0,80,640,90)), $sf)
# bolt polygon
$pts = @((New-Object System.Drawing.PointF(340,190)),(New-Object System.Drawing.PointF(250,360)),(New-Object System.Drawing.PointF(320,360)),(New-Object System.Drawing.PointF(280,480)),(New-Object System.Drawing.PointF(410,320)),(New-Object System.Drawing.PointF(335,320)),(New-Object System.Drawing.PointF(380,190)))
$g.FillPolygon((Brush 30 28 24),$pts)
$fW2 = Font 'Microsoft YaHei' 46 'Bold'
$g.DrawString('高压危险 · 请勿触摸', $fW2, (Brush 30 28 24), (New-Object System.Drawing.RectangleF(0,520,640,80)), $sf)
Save-Canvas $bmp $g (Join-Path $out 'tex_warning.png')

# ---------- 6. Exit sign ----------
$c = New-Canvas 1000 360; $bmp=$c[0]; $g=$c[1]
$g.Clear([System.Drawing.Color]::FromArgb(20,140,80))
$g.FillRectangle((Brush 255 255 255), 30, 222, 940, 16)
$g.FillRectangle((Brush 255 250 240), 55, 50, 380, 130)
$fE=Font 'Microsoft YaHei' 96 'Bold'
$g.DrawString('安全出口', $fE, (Brush 20 140 80), (New-Object System.Drawing.RectangleF(55,40,380,150)), $sf)
$fE2=Font 'Microsoft YaHei' 72 'Bold'
$g.DrawString('EXIT', $fE2, (Brush 255 255 255), 520, 40)
# arrow
$g.FillRectangle((Brush 255 255 255), 560, 205, 250, 46)
$g.FillPolygon((Brush 255 255 255), @((New-Object System.Drawing.PointF(800,160)),(New-Object System.Drawing.PointF(900,228)),(New-Object System.Drawing.PointF(800,296))))
Save-Canvas $bmp $g (Join-Path $out 'tex_exit.png')
