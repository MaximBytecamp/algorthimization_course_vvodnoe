// The iframe has an opaque origin because it is sandboxed by the practice page.
window.addEventListener('message', async event => {
  if (self.origin !== 'null' || event.source !== window.parent) return;
  const { type, id, base, signature, body, tests } = event.data || {};
  if (type !== 'practice-run' && type !== 'practice-program') return;

  const respond = payload => event.source.postMessage({ id, ...payload }, event.origin);
  const program = type === 'practice-program' ? event.data.program : `import ast
import textwrap

body = textwrap.dedent(${JSON.stringify(body)})
method = ${JSON.stringify(signature + '\n')} + textwrap.indent(body, "    ")
parsed = ast.parse(method, filename="method.py")
if len(parsed.body) != 1 or not isinstance(parsed.body[0], ast.FunctionDef):
    raise SyntaxError("Введите тело одного метода.")
exec(${JSON.stringify(base + '\n\n')} + textwrap.indent(method, "    "))
`;
  try {
    const result = await PyRun.run(program, tests || '', 4000, status => respond({ status }));
    if (result.fatal?.startsWith('Код работает дольше')) {
      result.fatal = 'Выполнение остановлено через 4 секунды. Проверьте условия выхода из циклов.';
    }
    respond({ result });
  } catch (error) {
    respond({ result: { fatal: String(error) } });
  }
});
