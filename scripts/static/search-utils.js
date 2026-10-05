// Whole phrases only: preserve IDs, technical field names, and existing canonical queries.
export function searchTerm(term) {
  const aliases = [
    [/\bvisual mapping\b/gi, 'field mapping'],
    [/\benvironment management\b/gi, 'fleets'],
    [/\benvironments\b/gi, 'fleets'],
    [/\bflowjs\b/gi, 'Flow JS']
  ];
  return aliases.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), term);
}
