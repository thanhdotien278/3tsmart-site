// Terminal output shown in the video. Replace with the REAL output of your project, generated from fixture data
// (never from real accounts or customer data). Spans: r=red g=green y=yellow c=cyan b=bold d=dim.
// Convert ANSI -> HTML with the helper in the skill docs (references/02-data-and-truthfulness.md).
window.TERMS = {
  main: [
    '<span class="b">Project     Owner      Status        Usage</span>',
    '<span class="d">───────────────────────────────────────────────────</span>',
    'billing     alice      <span class="g">healthy</span>       <span class="g">[██████░░░░] 61%</span>',
    'search      bob        <span class="y">warning</span>       <span class="y">[████████░░] 84% ⚠</span>',
    'ingest      carol      <span class="r">critical</span>      <span class="r">[██████████] 97% ❗</span>',
    'docs        dave       <span class="g">healthy</span>       <span class="g">[███░░░░░░░] 32%</span>',
    '',
    '<span class="b">Totals: 4/4 projects | 2 need attention</span>',
  ].join('\n'),
};
