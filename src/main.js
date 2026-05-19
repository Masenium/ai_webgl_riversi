// 全体が読み込まれた後に実行されるエントリーポイント
window.onload = () => {
  // MVCコンポーネントのインスタンス化と依存性の注入
  const model = new window.OthelloModel();
  const view = new window.OthelloView('gameCanvas');
  const controller = new window.OthelloController(model, view, 'gameCanvas');
};
