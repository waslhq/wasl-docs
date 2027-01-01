// Whole phrases only: preserve IDs, technical field names, and existing canonical queries.
export function searchTerm(term) {
  const aliases = [
    [/\bvisual mapping\b/gi, 'field mapping'],
    [/\benvironment management\b/gi, 'fleets'],
    [/\benvironments\b/gi, 'fleets'],
    [/\bflowjs\b/gi, 'Flow JS'],
    [/\benterprise service bus\b/gi, 'ESB'],
    [/\bservice callout\b/gi, 'integration.call'],
    [/\bshared flow\b/gi, 'shared policies'],
    [/\bkey value map\b/gi, 'values secrets'],
    [/\bkvm\b/gi, 'values secrets']
  ];
  return aliases.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), term);
}
