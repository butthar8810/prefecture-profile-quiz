// ルール説明の表示切り替え
const ruleButton = document.getElementById('rule-btn');
const rules = document.getElementById('rules');
ruleButton.addEventListener('click', () => {
  rules.hidden = !rules.hidden;
  ruleButton.setAttribute('aria-expanded', String(!rules.hidden));
});
