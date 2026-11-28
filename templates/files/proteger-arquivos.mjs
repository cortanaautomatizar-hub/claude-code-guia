#!/usr/bin/env node
// Hook PreToolUse: bloqueia Edit/Write em arquivos sensíveis.
// O Claude Code envia o evento como JSON no stdin. Sair com código 2 bloqueia a ação,
// e o texto no stderr é mostrado ao Claude como motivo.
// Feito em Node (e não em Bash) para funcionar igual no macOS, Linux e Windows.

const PROTEGIDOS = [
  /(^|[\\/])\.env(\.|$)/, // .env, .env.local, .env.production
  /\.(pem|key|p12|pfx)$/i, // chaves e certificados
  /(^|[\\/])(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/, // lockfiles: altere via gerenciador
];

let entrada = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (parte) => (entrada += parte));
process.stdin.on('end', () => {
  let evento;
  try {
    evento = JSON.parse(entrada);
  } catch {
    process.exit(0); // entrada inesperada: não bloqueia
  }
  const arquivo = evento?.tool_input?.file_path ?? '';
  if (PROTEGIDOS.some((re) => re.test(arquivo))) {
    process.stderr.write(`Bloqueado pelo hook proteger-arquivos: "${arquivo}" é sensível. Peça ao usuário para editar manualmente.\n`);
    process.exit(2);
  }
  process.exit(0);
});
