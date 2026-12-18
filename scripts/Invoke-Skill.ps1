<#
.SYNOPSIS
PowerShell runner for standalone skill repository dat-funnel-conversion-dropoff.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dat-funnel-conversion-dropoff'
)

$ErrorActionPreference = 'Stop'
$SkillId = '206'
$SkillSlug = 'dat-funnel-conversion-dropoff'
$RepoUrl = 'https://github.com/vbc-official/dat-funnel-conversion-dropoff.git'

$RequiredInputs = @(
    @{ Field = 'Event Log'; Detail = 'Table with user_id/session_id, event_name, timestamp, and segment attributes (device, country, source).' },
    @{ Field = 'Ordered Funnel Steps'; Detail = 'Exact sequence of 3-8 event names from entry to completion.' },
    @{ Field = 'Counting Mode & Window'; Detail = 'Unique users vs sessions, and max allowed time from Step 1 to final step.' },
    @{ Field = 'Comparison Segments'; Detail = 'Dimensions to slice by (e.g., iOS vs Android vs Web, new vs returning).' }
)
$Checklist = @(
    'Sequential funnel table with counts, step-to-step %, cumulative %, and median step transition time.',
    'Segmented breakdown table highlighting worst-performing device/channel combinations.',
    'Root-cause hypothesis list distinguishing UX friction from potential tracking/bug failures.',
    'Quantified opportunity sizing for top 2-3 bottleneck steps.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Multi-Step Product and Checkout Funnel Drop-Off Diagnosis'
            Category = 'Data Analytics & Spreadsheets'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
