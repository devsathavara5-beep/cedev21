// Simple scientific calculator script
(() => {
  const exprEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  const buttons = document.querySelectorAll('.btn');

  let expression = '';
  let isDegrees = true;

  // Helper math functions exposed to evaluator
  function fact(n){
    n = Number(n);
    if (!Number.isFinite(n) || n < 0) throw 'Invalid factorial';
    if (Math.floor(n) !== n) throw 'Factorial only for integers';
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function deg(x){ return x * Math.PI / 180; }
  function sin(x){ return Math.sin(isDegrees ? deg(x) : x); }
  function cos(x){ return Math.cos(isDegrees ? deg(x) : x); }
  function tan(x){ return Math.tan(isDegrees ? deg(x) : x); }
  function asin(x){ const v = Math.asin(x); return isDegrees ? v * 180/Math.PI : v; }
  function acos(x){ const v = Math.acos(x); return isDegrees ? v * 180/Math.PI : v; }
  function atan(x){ const v = Math.atan(x); return isDegrees ? v * 180/Math.PI : v; }
  function sqrt(x){ return Math.sqrt(x); }
  function ln(x){ return Math.log(x); }
  function log10(x){ return Math.log10 ? Math.log10(x) : Math.log(x)/Math.LN10; }
  function abs(x){ return Math.abs(x); }
  function pow(a,b){ return Math.pow(a,b); }

  const constants = {
    pi: Math.PI,
    e: Math.E
  };

  // update UI
  function updateDisplay(){
    exprEl.textContent = expression || '';
    resultEl.textContent = expression ? '' : '0';
  }

  // safe evaluate
  function evaluateExpression(){
    if (!expression) return;
    try {
      // Prepare JS-friendly expression:
      // Replace unicode division/multiplication if any (not used here)
      // Support ^ -> **
      let expr = expression.replace(/÷/g, '/').replace(/×/g,'*').replace(/\^/g, '**');

      // Create a function that only has access to allowed functions & constants
      const fn = new Function(
        'sin','cos','tan','asin','acos','atan','sqrt','ln','log10','abs','pow','fact','pi','e',
        'return (' + expr + ')'
      );

      const value = fn(
        sin, cos, tan, asin, acos, atan, sqrt, ln, log10, abs, pow, fact, constants.pi, constants.e
      );

      if (typeof value === 'number' && !Number.isFinite(value)) throw 'Result is not finite';
      resultEl.textContent = String(value);
    } catch (err) {
      resultEl.textContent = 'Error';
      console.error('Eval error:', err);
    }
  }

  // Insert token into expression
  function insertToken(token){
    expression += token;
    updateDisplay();
  }

  // Button handling
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const val = btn.dataset.value;

      if (action === 'toggle-deg'){
        isDegrees = !isDegrees;
        btn.textContent = isDegrees ? 'Deg' : 'Rad';
        return;
      }

      if (action === 'toggle-sign'){
        // try to toggle sign of the last number in expression
        // naive approach: find last number using regex
        const match = expression.match(/(-?\d+(\.\d+)?)(?!.*\d)/);
        if (!match) return;
        const num = match[0];
        const idx = match.index;
        const toggled = (num.startsWith('-')) ? num.slice(1) : '-' + num;
        expression = expression.slice(0, idx) + toggled + expression.slice(idx + num.length);
        updateDisplay();
        return;
      }

      if (action === 'percent'){
        // Percent: replace last number n with (n/100)
        const match = expression.match(/(\d+(\.\d+)?)(?!.*\d)/);
        if (!match) return;
        const num = match[0];
        const idx = match.index;
        expression = expression.slice(0, idx) + '(' + num + '/100)' + expression.slice(idx + num.length);
        updateDisplay();
        return;
      }

      if (action === 'clear'){
        expression = '';
        updateDisplay();
        resultEl.textContent = '0';
        return;
      }

      if (action === 'clear-all'){
        expression = '';
        updateDisplay();
        resultEl.textContent = '0';
        return;
      }

      if (action === 'back'){
        expression = expression.slice(0, -1);
        updateDisplay();
        return;
      }

      if (action === 'evaluate'){
        evaluateExpression();
        return;
      }

      // Default: insert value into expression
      if (val !== undefined){
        insertToken(val);
      }
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key === 'Enter' || key === '='){
      e.preventDefault();
      evaluateExpression();
      return;
    }
    if (key === 'Backspace'){
      expression = expression.slice(0,-1);
      updateDisplay();
      return;
    }
    if (key === 'Escape'){
      expression = '';
      updateDisplay();
      resultEl.textContent = '0';
      return;
    }

    // Numbers and operators
    if (/^[0-9+\-*/().%]$/.test(key)){
      insertToken(key);
      return;
    }

    // caret for exponent ^ 
    if (key === '^'){
      insertToken('^');
      return;
    }

    // dot
    if (key === '.'){
      insertToken('.');
      return;
    }
  });

  // initialize
  updateDisplay();
})();