param(
    [Parameter(Mandatory = $true)][string]$To,
    [Parameter(Mandatory = $true)][string]$SubjectB64,
    [Parameter(Mandatory = $true)][string]$BodyB64
)

$ErrorActionPreference = 'Stop'

$Subject = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($SubjectB64))
$Body    = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($BodyB64))

$outlook = New-Object -ComObject Outlook.Application
$mail = $outlook.CreateItem(0)
$mail.To = $To
$mail.Subject = $Subject
$mail.Body = $Body
$mail.Send()
