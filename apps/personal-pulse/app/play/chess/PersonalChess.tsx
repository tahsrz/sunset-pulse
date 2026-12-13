'use client';

import { useEffect, useMemo, useState } from 'react';
import { Chess, SQUARES, type Color, type Square } from 'chess.js';

type Ply = { from: Square; to: Square; promotion?: 'q' };
const glyphs: Record<Color, Record<string, string>> = {
  w: { k:'♔', q:'♕', r:'♖', b:'♗', n:'♘', p:'♙' },
  b: { k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' },
};
const labels: Record<string, string> = { k:'king', q:'queen', r:'rook', b:'bishop', n:'knight', p:'pawn' };

export default function PersonalChess() {
  const [plies, setPlies] = useState<Ply[]>([]);
  const [player, setPlayer] = useState<Color>('w');
  const [selected, setSelected] = useState<Square | null>(null);
  const game = useMemo(() => {
    const next = new Chess();
    for (const ply of plies) next.move(ply);
    return next;
  }, [plies]);
  const targets = useMemo(() => selected
    ? new Set(game.moves({ square: selected, verbose: true }).map((move) => move.to))
    : new Set<Square>(), [game, selected]);
  const squares = player === 'w' ? SQUARES : [...SQUARES].reverse();
  const finished = game.isGameOver();
  const waiting = !finished && game.turn() !== player;

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => {
      const options = game.moves({ verbose: true });
      if (!options.length) return;
      const captures = options.filter((move) => move.captured || move.isPromotion());
      const pool = captures.length ? captures : options;
      const choice = pool[Math.floor(Math.random() * pool.length)];
      setPlies((current) => [...current, {
        from: choice.from,
        to: choice.to,
        ...(choice.isPromotion() ? { promotion: 'q' as const } : {}),
      }]);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [game, waiting]);

  const status = game.isCheckmate()
    ? (game.turn() === player ? 'Jamie wins by checkmate' : 'You win by checkmate')
    : game.isStalemate() ? 'Draw by stalemate'
      : game.isDraw() ? 'Draw'
        : waiting ? 'Jamie is choosing a legal move…'
          : (game.isCheck() ? 'Check — ' : '') + 'your turn';

  function chooseSquare(square: Square) {
    if (finished || waiting) return;
    const piece = game.get(square);
    if (selected && targets.has(square)) {
      const promotes = game.get(selected)?.type === 'p' && (square.endsWith('8') || square.endsWith('1'));
      setPlies((current) => [...current, {
        from: selected,
        to: square,
        ...(promotes ? { promotion: 'q' as const } : {}),
      }]);
      setSelected(null);
      return;
    }
    setSelected(piece?.color === player ? square : null);
  }

  function reset(nextPlayer: Color = player) {
    setPlies([]);
    setSelected(null);
    setPlayer(nextPlayer);
  }

  function undoTurn() {
    setPlies((current) => current.slice(0, Math.max(0, current.length - Math.min(2, current.length))));
    setSelected(null);
  }

  return (
    <main className="chess-page">
      <a className="back-link" href="/">← Personal Lab</a>
      <header className="chess-header">
        <div>
          <p className="eyebrow">LOCAL GAME · NO MODEL CALLS</p>
          <h1>Chess with Jamie</h1>
          <p className="chess-status" role="status">{status}</p>
        </div>
        <div className="chess-controls">
          <label>
            Play as
            <select value={player} onChange={(event) => reset(event.target.value as Color)}>
              <option value="w">White</option>
              <option value="b">Black</option>
            </select>
          </label>
          <button type="button" onClick={() => reset()}>New game</button>
          <button type="button" onClick={undoTurn} disabled={!plies.length}>Undo turn</button>
        </div>
      </header>
      <section className="chess-layout" aria-label="Chess match">
        <div className="board" role="grid" aria-label="Chess board">
          {squares.map((square) => {
            const piece = game.get(square);
            const file = square.charCodeAt(0) - 97;
            const rank = Number(square[1]);
            const light = (file + rank) % 2 === 1;
            const isSelected = selected === square;
            const squareClass = ['square', light ? 'light' : 'dark', isSelected ? 'selected' : '', targets.has(square) ? 'target' : ''].filter(Boolean).join(' ');
            const pieceDescription = piece ? ', ' + (piece.color === 'w' ? 'white ' : 'black ') + labels[piece.type] : '';
            const targetDescription = targets.has(square) ? ', legal move' : '';
            return (
              <button
                key={square}
                type="button"
                role="gridcell"
                aria-label={square + pieceDescription + targetDescription}
                aria-selected={isSelected}
                className={squareClass}
                onClick={() => chooseSquare(square)}
                disabled={finished || waiting}
              >
                {piece && <span aria-hidden="true" className={'piece ' + (piece.color === 'w' ? 'white-piece' : 'black-piece')}>{glyphs[piece.color][piece.type]}</span>}
              </button>
            );
          })}
        </div>
        <aside className="game-notes">
          <h2>A quiet opponent</h2>
          <p>Jamie chooses from legal moves in your browser. This game does not connect to an AI provider or save your match to a server.</p>
          <h3>Move list</h3>
          <ol className="move-list">
            {game.history().map((move, index) => (
              <li key={String(index) + '-' + move}><span>{index + 1}.</span> {move}</li>
            ))}
          </ol>
          {!game.history().length && <p className="muted">Your moves will appear here.</p>}
        </aside>
      </section>
    </main>
  );
}
