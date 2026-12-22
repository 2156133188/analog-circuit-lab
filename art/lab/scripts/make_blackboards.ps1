Add-Type -AssemblyName System.Drawing
$dir = Join-Path $PSScriptRoot 'textures\blackboards'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

$BW = 1600; $BH = 1000
$boardBg = [System.Drawing.Color]::FromArgb(28, 58, 48)
$chalk = [System.Drawing.Color]::FromArgb(236, 238, 232)
$chalkYellow = [System.Drawing.Color]::FromArgb(232, 214, 130)
$frame = [System.Drawing.Color]::FromArgb(120, 124, 122)

$fTitle = New-Object System.Drawing.Font('Microsoft YaHei', 44, [System.Drawing.FontStyle]::Bold)
$fBody = New-Object System.Drawing.Font('Microsoft YaHei', 28)
$fEq = New-Object System.Drawing.Font('Consolas', 30, [System.Drawing.FontStyle]::Bold)

function New-Board($name, $title, $lines, $eqs) {
    $bmp = New-Object System.Drawing.Bitmap($BW, $BH)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.TextRenderingHint = 'ClearTypeGridFit'
    $g.Clear($boardBg)
    # aluminium frame border
    $fp = New-Object System.Drawing.Pen($frame, 14)
    $g.DrawRectangle($fp, 18, 18, $BW - 36, $BH - 36)
    $g.DrawString($title, $fTitle, (New-Object System.Drawing.SolidBrush($chalk)), 90, 60)
    $y = 180
    foreach ($ln in $lines) {
        $g.DrawString($ln, $fBody, (New-Object System.Drawing.SolidBrush($chalk)), 110, $y)
        $y += 58
    }
    $ey = 200
    foreach ($eq in $eqs) {
        $g.DrawString($eq, $fEq, (New-Object System.Drawing.SolidBrush($chalkYellow)), 900, $ey)
        $ey += 64
    }
    $bmp.Save((Join-Path $dir $name), [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
}

New-Board 'board_01.png' '常用电子仪器的使用' @(
 '示波器：观察波形，探头共地，量程选择合适',
 '信号源：正弦/方波输出，频率与幅度先调小',
 '直流电源：正负极勿接反，输出前检查短路',
 '万用表 / 毫伏表：选对量程、档位与插孔',
 '注意：严禁带电插拔芯片与连接线') @()

New-Board 'board_02.png' '单级共射放大电路' @(
 '静态工作点：IB、IC、UCE 合适不失真',
 '输入 vi 与输出 vo 反相',
 '共射电路兼具电流与电压放大',
 '耦合电容 C1、C2 隔直通交',
 'RE 稳定静态工作点') @(
 'Au = -β(Rc∥RL)/rbe',
 'IC = β · IB',
 'Q 点: IB  IC  UCE')

New-Board 'board_05.png' '差分放大电路' @(
 '差分对管 T1、T2 对称配置',
 '共模抑制比 KCMR 越大越好',
 '抑制零点漂移与共模干扰',
 'RE 长尾电阻，提高共模抑制能力',
 '双端输入 / 双端输出') @(
 'Ad = -β(Rc∥RL)/rbe',
 'KCMR = |Ad / Ac|')

New-Board 'board_08.png' '运算放大器线性应用' @(
 '虚短：u+ ≈ u-；虚断：i+ = i- = 0',
 '反相比例：Au = -Rf/R1',
 '同相比例：Au = 1 + Rf/R1',
 '电压跟随器：Au = 1',
 '负反馈引入闭环，工作在线性区') @()

New-Board 'board_09.png' 'RC 正弦波振荡电路' @(
 '文氏桥 RC 串并联选频网络',
 '起振条件：AF ≥ 1',
 '相位条件：φA + φF = 2nπ',
 '选频频率 f0 = 1/(2πRC)',
 '非线性负反馈稳幅') @(
 'f0 = 1 / (2πRC)',
 'AF ≥ 1 起振')

Write-Output 'blackboards done: 01 02 05 08 09'
