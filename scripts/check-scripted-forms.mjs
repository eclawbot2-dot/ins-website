import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const HIDE_WITHOUT_SCRIPTING = "[@media(scripting:none)]:hidden";

function classNames(attribute) {
  const value = attribute?.initializer;
  const expression = value && ts.isJsxExpression(value) ? value.expression : value;
  if (!expression) return [];
  if (ts.isStringLiteralLike(expression)) return expression.text.split(/\s+/);
  if (ts.isTemplateExpression(expression)) {
    return [expression.head.text, ...expression.templateSpans.map((span) => span.literal.text)].flatMap((part) => part.split(/\s+/));
  }
  return [];
}

export function checkScriptedForms(root, fail) {
  const sourceDirectory = join(root, "src");
  for (const entry of readdirSync(sourceDirectory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.[jt]sx$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
    function visit(node) {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText(source) === "form") {
        const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
        const has = (name) => attributes.some((attribute) => attribute.name.getText(source) === name);
        const classes = classNames(attributes.find((attribute) => attribute.name.getText(source) === "className"));
        if (has("onSubmit") && !has("action") && !classes.includes(HIDE_WITHOUT_SCRIPTING)) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
          fail(`${relative(root, path)}:${line + 1}: form with onSubmit and no action must include ${HIDE_WITHOUT_SCRIPTING}`);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
}
