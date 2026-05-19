const { OthelloModel, DISC } = require('../src/OthelloModel');

describe('OthelloModel', () => {
  let game;

  beforeEach(() => {
    game = new OthelloModel();
  });

  describe('1. 初期盤面の生成', () => {
    test('8x8の盤面が正しく生成され、中央に白黒2枚ずつ配置されていること', () => {
      const board = game.getBoard();
      expect(board.length).toBe(8);
      expect(board[0].length).toBe(8);
      expect(board[0][0]).toBe(DISC.EMPTY);
      expect(board[3][3]).toBe(DISC.WHITE);
      expect(board[4][4]).toBe(DISC.WHITE);
      expect(board[3][4]).toBe(DISC.BLACK);
      expect(board[4][3]).toBe(DISC.BLACK);
      expect(game.getCurrentTurn()).toBe(DISC.BLACK);
    });
  });

  describe('2. 石が置けない場所への配置（境界値テスト）', () => {
    test('既に石がある場所に置こうとした場合、falseを返しターンは交代しないこと', () => {
      const result = game.placeDisc(3, 3);
      expect(result).toBe(false);
      expect(game.getCurrentTurn()).toBe(DISC.BLACK);
    });

    test('相手の石を挟めない場所に置こうとした場合、falseを返しターンは交代しないこと', () => {
      const result = game.placeDisc(0, 0);
      expect(result).toBe(false);
      expect(game.getCurrentTurn()).toBe(DISC.BLACK);
    });
  });

  describe('3. 正しい場所への配置と状態反転・ターン交代', () => {
    test('正しい場所に石を置いた際、挟まれた相手の石が反転し、ターンが交代すること', () => {
      const result = game.placeDisc(2, 3);
      expect(result).toBe(true);
      const board = game.getBoard();
      expect(board[2][3]).toBe(DISC.BLACK);
      expect(board[3][3]).toBe(DISC.BLACK);
      expect(game.getCurrentTurn()).toBe(DISC.WHITE);
    });
  });

  describe('4. パスの自動処理', () => {
    test('相手がどこにも置けない場合、ターンが自動的にスキップされ自分のターンに戻ること', () => {
      game.board = Array.from({ length: 8 }, () => Array(8).fill(DISC.EMPTY));
      game.board[0][0] = DISC.BLACK;
      game.board[1][0] = DISC.WHITE;
      game.board[2][0] = DISC.WHITE;
      game.board[0][7] = DISC.BLACK;
      game.board[1][7] = DISC.WHITE;
      game.board[2][7] = DISC.WHITE;
      game.currentTurn = DISC.BLACK;

      const result = game.placeDisc(3, 7);
      expect(result).toBe(true);
      expect(game.getCurrentTurn()).toBe(DISC.BLACK);
      expect(game.isGameOver()).toBe(false);
    });
  });

  describe('5. ゲーム終了判定と勝敗取得', () => {
    test('盤面がすべて埋まった場合にゲーム終了となり、勝敗と石の数が正しく取得できること', () => {
      game.board = Array.from({ length: 8 }, () => Array(8).fill(DISC.BLACK));
      game.board[0][0] = DISC.EMPTY;
      game.board[0][1] = DISC.WHITE;
      game.currentTurn = DISC.BLACK;

      const result = game.placeDisc(0, 0);
      expect(result).toBe(true);
      expect(game.isGameOver()).toBe(true);

      const score = game.getScore();
      expect(score[DISC.BLACK]).toBe(64);
      expect(score[DISC.WHITE]).toBe(0);
      expect(game.getWinner()).toBe(DISC.BLACK);
    });

    test('盤面が埋まっていなくても両者が置けない場合はゲーム終了となること', () => {
      game.board = Array.from({ length: 8 }, () => Array(8).fill(DISC.EMPTY));
      game.board[0][0] = DISC.BLACK;
      game.board[0][1] = DISC.WHITE;
      game.currentTurn = DISC.BLACK;

      const result = game.placeDisc(0, 2);
      expect(result).toBe(true);
      expect(game.isGameOver()).toBe(true);

      const score = game.getScore();
      expect(score[DISC.BLACK]).toBe(3);
      expect(score[DISC.WHITE]).toBe(0);
      expect(game.getWinner()).toBe(DISC.BLACK);
    });
  });

  describe('6. リセット機能', () => {
    test('ゲームを途中でリセットした場合、初期状態に戻ること', () => {
      game.placeDisc(2, 3);
      game.placeDisc(2, 2);
      
      game.reset();

      expect(game.getCurrentTurn()).toBe(DISC.BLACK);
      expect(game.isGameOver()).toBe(false);

      const board = game.getBoard();
      expect(board[3][3]).toBe(DISC.WHITE);
      expect(board[4][4]).toBe(DISC.WHITE);
      expect(board[3][4]).toBe(DISC.BLACK);
      expect(board[4][3]).toBe(DISC.BLACK);
      expect(board[2][3]).toBe(DISC.EMPTY);
      expect(board[2][2]).toBe(DISC.EMPTY);
    });
  });

  describe('7. 合法手（置ける場所）の取得', () => {
    test('初期状態において、黒が置ける場所のリストが正しく取得できること', () => {
      const validMoves = game.getValidMoves(DISC.BLACK);
      
      expect(validMoves.length).toBe(4);
      
      const containsMove = (moves, targetY, targetX) => 
        moves.some(m => m.y === targetY && m.x === targetX);

      expect(containsMove(validMoves, 2, 3)).toBe(true);
      expect(containsMove(validMoves, 3, 2)).toBe(true);
      expect(containsMove(validMoves, 4, 5)).toBe(true);
      expect(containsMove(validMoves, 5, 4)).toBe(true);
    });

    test('引数なしで getValidMoves() を呼んだ場合、現在のターンの合法手が取得できること', () => {
      const validMoves = game.getValidMoves();
      expect(validMoves.length).toBe(4);
    });
  });
});
