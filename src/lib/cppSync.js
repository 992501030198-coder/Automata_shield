/**
 * C++ AutomataShield Compatibility and Import/Export Utilities
 * 
 * Formats data matching lines 45 and 71 of AutomataShield.cpp:
 * - users.txt format: username|password|failed|locked\n
 * - security_logs.txt format: YYYY-MM-DD HH:MM:SS|username|event|risk|qX\n
 */

export function exportUsersToCppTxt(users = []) {
  return users
    .map((u) => `${u.username}|${u.password || 'password123'}|${u.failed_attempts || 0}|${u.is_locked ? 1 : 0}`)
    .join('\n');
}

export function parseCppUsersTxt(txtContent) {
  const lines = txtContent.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const users = [];

  for (const line of lines) {
    const parts = line.split('|');
    if (parts.length >= 4) {
      users.push({
        id: 'imported_' + Math.random().toString(36).substring(2, 9),
        username: parts[0].trim(),
        password: parts[1].trim(),
        failed_attempts: parseInt(parts[2].trim(), 10) || 0,
        is_locked: parts[3].trim() === '1',
        created_at: new Date().toISOString()
      });
    }
  }

  return users;
}

export function exportLogsToCppTxt(logs = []) {
  return logs
    .map((l) => {
      const dt = new Date(l.created_at);
      const timeStr = dt.toISOString().replace('T', ' ').substring(0, 19);
      return `${timeStr}|${l.username}|${l.event_type}|${l.risk_level}|${l.dfa_state}`;
    })
    .join('\n');
}

export function parseCppLogsTxt(txtContent) {
  const lines = txtContent.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const logs = [];

  for (const line of lines) {
    const parts = line.split('|');
    if (parts.length >= 5) {
      logs.push({
        id: 'imported_log_' + Math.random().toString(36).substring(2, 9),
        created_at: new Date(parts[0].trim()).toISOString(),
        username: parts[1].trim(),
        event_type: parts[2].trim(),
        risk_level: parts[3].trim(),
        dfa_state: parts[4].trim(),
        details: 'Imported from C++ security_logs.txt'
      });
    }
  }

  return logs;
}

/**
 * Generate Graphviz DOT graph for Theory of Computation homework/submissions
 */
export function generateGraphvizDot(limit = 5) {
  let dot = `digraph AutomataShieldDFA {\n`;
  dot += `  rankdir=LR;\n`;
  dot += `  node [shape = circle, fontname="Courier"];\n`;
  dot += `  node [shape = doublecircle, color=red, style=filled, fillcolor="#fee2e2"] q${limit};\n`;
  dot += `  node [shape = circle, color=black, style=solid, fillcolor=white];\n`;
  dot += `  \n`;
  dot += `  // Start State Arrow\n`;
  dot += `  __start [shape=none, label="Start"];\n`;
  dot += `  __start -> q0;\n`;
  dot += `  \n`;
  dot += `  // Normal transitions\n`;

  for (let i = 0; i < limit; i++) {
    dot += `  q${i} -> q${i + 1} [label="F (Fail)", color="#ef4444", fontcolor="#b91c1c"];\n`;
    if (i > 0) {
      dot += `  q${i} -> q0 [label="S (Success)", color="#10b981", fontcolor="#047857"];\n`;
    }
  }

  dot += `  q0 -> q0 [label="S (Success)", color="#10b981"];\n`;
  dot += `  q${limit} -> q${limit} [label="F, S (Locked Trap)", color="#ef4444"];\n`;
  dot += `}\n`;

  return dot;
}

/**
 * Generate JFLAP 7.0 .jff XML export file
 */
export function generateJFLAPXml(limit = 5) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<structure>\n  <type>fa</type>\n  <automaton>\n`;

  // States
  for (let i = 0; i <= limit; i++) {
    xml += `    <state id="${i}" name="q${i}">\n`;
    xml += `      <x>${100 + i * 140}</x>\n`;
    xml += `      <y>200</y>\n`;
    if (i === 0) xml += `      <initial/>\n`;
    if (i === limit) xml += `      <final/>\n`;
    xml += `    </state>\n`;
  }

  // Transitions
  for (let i = 0; i < limit; i++) {
    // Failure transition
    xml += `    <transition>\n      <from>${i}</from>\n      <to>${i + 1}</to>\n      <read>F</read>\n    </transition>\n`;
    // Success transition
    xml += `    <transition>\n      <from>${i}</from>\n      <to>0</to>\n      <read>S</read>\n    </transition>\n`;
  }

  // Trap transitions on limit
  xml += `    <transition>\n      <from>${limit}</from>\n      <to>${limit}</to>\n      <read>F</read>\n    </transition>\n`;
  xml += `    <transition>\n      <from>${limit}</from>\n      <to>${limit}</to>\n      <read>S</read>\n    </transition>\n`;

  xml += `  </automaton>\n</structure>`;
  return xml;
}

