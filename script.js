
const screen = document.getElementById("screen");
const buttons = document.querySelectorAll("button");

let expression = "";
let justCalculated = false;

function updateScreen(message) {
  screen.value = message || "0";
}

function calculate() {
  if (!expression) return;

  const tokens = expression.match(
    /\d+(?:\.\d+)?|[+\-*/]/g
  );

  if (!tokens || tokens.join("") !== expression) {
    updateScreen("Error");
    expression = "";
    return;
  }

  // Calculate multiplication and division first.
  function reduceOperations(items, operators) {
    let i = 1;

    while (i < items.length - 1) {
      const op = items[i];

      if (!operators.includes(op)) {
        i += 2;
        continue;
      }

      const a = Number(items[i - 1]);
      const b = Number(items[i + 1]);

      if (op === "/" && b === 0) {
        throw new Error("Cannot divide by zero");
      }

      let result;

      switch (op) {
        case "+": result = a + b; break;
        case "-": result = a - b; break;
        case "*": result = a * b; break;
        case "/": result = a / b; break;
      }

      items.splice(i - 1, 3, String(result));
    }

    return items;
  }

  try {
    if (/[+\-*/]$/.test(expression)) {
      updateScreen("Incomplete expression");
      return;
    }

    reduceOperations(tokens, ["*", "/"]);
    reduceOperations(tokens, ["+", "-"]);

    const result = Number(tokens[0]);

    if (!Number.isFinite(result)) {
      throw new Error("Invalid result");
    }

    expression = String(
      Number(result.toPrecision(12))
    );

    updateScreen(expression);
    justCalculated = true;

  } catch (error) {
    updateScreen(error.message);
    expression = "";
    justCalculated = false;
  }
}

function appendValue(value) {
  const isOperator = ["+", "-", "*", "/"].includes(value);

  if (justCalculated && !isOperator) {
    expression = "";
  }

  justCalculated = false;

  if (isOperator) {
    if (!expression) {
      if (value === "-") expression = "-";
      updateScreen(expression);
      return;
    }

    if (/[+\-*/]$/.test(expression)) {
      expression = expression.slice(0, -1);
    }
  }

  if (value === ".") {
    const lastNumber = expression.split(/[+\-*/]/).pop();

    if (lastNumber.includes(".")) return;
    if (!lastNumber) expression += "0";
  }

  expression += value;
  updateScreen(expression);
}

buttons.forEach(button => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
      appendValue(value);
    }

    if (action === "clear") {
      expression = "";
      justCalculated = false;
      updateScreen("0");
    }

    if (action === "delete") {
      expression = expression.slice(0, -1);
      justCalculated = false;
      updateScreen(expression);
    }

    if (action === "equals") {
      calculate();
    }
  });
});
