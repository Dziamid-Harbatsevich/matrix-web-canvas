import { createGridState, randomColumnSpeed } from './cell.js';

export function createSimulation(main, canvas, ctx, initialFontSize) {
  let width = 0;
  let height = 0;
  let offsetX = 0;
  let dpr = 1;
  let fontSize = initialFontSize;
  let columns = 0;
  let rows = 0;
  let drops = [];
  let columnSpeeds = [];
  let gridState = null;

  function resize(nextDpr, force = false) {
    const nextWidth = main.clientWidth;
    const nextHeight = main.clientHeight;
    if (!force && nextWidth === width && nextHeight === height && nextDpr === dpr) {
      return false;
    }

    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const newCols = Math.max(1, Math.floor(width / fontSize));
    const newRows = Math.ceil(height / fontSize);
    offsetX = (width - newCols * fontSize) / 2;

    drops = Array.from({ length: newCols }, (_, c) => (
      c < drops.length ? drops[c] : Math.random() * -newRows
    ));
    columnSpeeds = Array.from({ length: newCols }, (_, c) => (
      c < columnSpeeds.length ? columnSpeeds[c] : randomColumnSpeed()
    ));
    gridState = createGridState(newCols, newRows, gridState);
    columns = newCols;
    rows = newRows;

    return true;
  }

  function init() {
    columns = Math.max(1, Math.floor(width / fontSize));
    rows = Math.ceil(height / fontSize);
    offsetX = (width - columns * fontSize) / 2;
    drops = Array.from({ length: columns }, () => Math.random() * -rows);
    columnSpeeds = Array.from({ length: columns }, () => randomColumnSpeed());
    gridState = createGridState(columns, rows, null);
  }

  function update(dt, activeSpeed) {
    for (let c = 0; c < columns; c++) {
      const prevRow = Math.floor(drops[c]);
      drops[c] += activeSpeed * columnSpeeds[c] * dt;
      const currRow = Math.floor(drops[c]);

      gridState.updateColumn(c, dt, currRow);

      if (currRow > prevRow) {
        const startRow = Math.max(0, prevRow + 1);
        const endRow = Math.min(rows - 1, currRow);
        for (let r = startRow; r <= endRow; r++) {
          gridState.activate(c, r, r === currRow);
        }
      }

      if (currRow >= rows && Math.random() > 0.975) {
        drops[c] = 0;
        columnSpeeds[c] = randomColumnSpeed();
      }
    }
  }

  return {
    getViewportSize() { return { width, height }; },
    get cellCount() { return columns * rows; },
    setFontSize(newSize) { fontSize = newSize; },
    resize,
    init,
    update,
    getRenderProps() {
      return {
        width,
        height,
        offsetX,
        fontSize,
        dpr,
        columns,
        rows,
        gridState,
        columnSpeeds
      };
    }
  };
}
