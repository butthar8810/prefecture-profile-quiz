'use strict';
// 設定値とゲームの状態
const QUIZ_COUNT = 10;
const KEY = 'prefecture-profile-quiz.highScore.v1';
const $ = id => document.getElementById(id);
let data = [], questions = [], index = 0, reveals = 0, score = 0, answered = false, best = 0;
try { best = Math.max(0, Math.min(100, Number(localStorage.getItem(KEY)) || 0)); } catch (_) { /* 保存できない環境でも遊べる */ }
// フィッシャー・イェーツ法：元の配列は変更しない
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function normalize(text) {
  return text.normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-0x60)).trim().toLowerCase();
}
// JSONから選択肢を生成する。文字列はtextContentで安全に表示。
function createSelectOptions() {
  const query = normalize($('search').value);
  const select = $('answer-input');
  select.replaceChildren(new Option('都道府県を選択してください', ''));
  data.filter(p => normalize(p.answer).includes(query) || normalize(p.reading).includes(query))
    .forEach(p => select.add(new Option(p.answer, p.answer)));
  updateSubmit();
}
function updateSubmit() {
  $('submit-btn').disabled = answered || reveals === 0 || !$('answer-input').value;
}
function updateStats() {
  $('progress').textContent = `第${index+1}問 / ${questions.length}問`;
  $('score').textContent = `${score}点`;
  $('best').textContent = `最高 ${best}点`;
}
function startGame() {
  questions = shuffleArray(data).slice(0, QUIZ_COUNT);
  index = 0; score = 0;
  $('retry').hidden = true; $('share').hidden = true;
  loadNextQuestion();
}
function loadNextQuestion() {
  reveals = 0; answered = false;
  $('result').textContent = ''; $('next').hidden = true;
  $('answer-form').hidden = false; $('search').disabled = false; $('answer-input').disabled = false;
  $('search').value = ''; createSelectOptions(); updateStats();
  $('prompt').textContent = 'ヒントから都道府県を当てよう！';
  const cards = $('cards-form'); cards.replaceChildren();
  // 10枚のヒントをランダムに並べる
  shuffleArray(Object.entries(questions[index].hints)).forEach(([label, value], i) => {
    const card = document.createElement('button'); card.type = 'button'; card.className = 'card';
    card.setAttribute('aria-label', `ヒント${i+1}を開く`);
    const front = document.createElement('span'); front.className = 'cardface front'; front.textContent = `？ ${i+1}`; front.setAttribute('aria-hidden','true');
    const back = document.createElement('span'); back.className = 'cardface back'; back.setAttribute('aria-hidden','true');
    const heading = document.createElement('strong'); heading.textContent = label;
    const hint = document.createElement('span'); hint.textContent = value; back.append(heading,hint); card.append(front,back);
    card.addEventListener('click', () => {
      if (answered || card.classList.contains('revealed')) return;
      card.classList.add('revealed'); reveals++;
      card.setAttribute('aria-label', `${label}：${value}`); card.setAttribute('aria-disabled','true');
      $('prompt').textContent = `ヒント ${reveals}枚 ／ 正解すると ${11-reveals}点`;
      updateSubmit();
    }); cards.append(card);
  });
}
function checkAnswer(event) {
  event.preventDefault();
  if (answered || reveals === 0 || !$('answer-input').value) return;
  answered = true;
  const correct = questions[index].answer;
  const points = $('answer-input').value === correct ? Math.max(1,11-reveals) : 0;
  score += points;
  $('result').textContent = `${points ? '正解！ +' + points + '点' : '不正解… 0点'}\n答え：${correct}\n${Object.entries(questions[index].hints).map(([k,v])=>`${k}：${v}`).join(' ／ ')}`;
  $('search').disabled = true; $('answer-input').disabled = true; updateSubmit(); updateStats();
  $('cards-form').querySelectorAll('button').forEach(card => card.setAttribute('aria-disabled','true'));
  $('next').textContent = index+1 === questions.length ? '結果を見る' : '次の問題へ';
  $('next').hidden = false; $('next').focus();
}
function finishGame() {
  if (score > best) { best = score; try { localStorage.setItem(KEY,String(best)); } catch (_) {} }
  updateStats(); $('prompt').textContent = 'ゲーム終了！'; $('cards-form').replaceChildren();
  $('answer-form').hidden = true; $('next').hidden = true;
  $('result').textContent = `合計 ${score} / ${questions.length*10}点\nハイスコア ${best}点`;
  $('retry').hidden = false; $('share').hidden = false; $('retry').focus();
}
$('search').addEventListener('input',createSelectOptions);
$('answer-input').addEventListener('change',updateSubmit);
$('answer-form').addEventListener('submit',checkAnswer);
$('next').addEventListener('click',()=>{ if (!answered) return; if(index+1 < questions.length){index++;loadNextQuestion();}else{finishGame();} });
$('retry').addEventListener('click',startGame);
$('share').addEventListener('click',()=>{
  const params = new URLSearchParams({text:`都道府県プロフィールクイズで${score}点獲得！ #都道府県プロフィールクイズ`});
  if (location.protocol === 'https:') params.set('url',location.href);
  window.open(`https://x.com/intent/tweet?${params}`, '_blank','noopener,noreferrer');
});
// 非同期でJSONを読み込み、失敗した場合は画面に案内を表示
async function initialize() {
  try {
    const response = await fetch('./js/prefecture.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
    if (!Array.isArray(data) || data.length < QUIZ_COUNT || data.some(p=>typeof p.answer !== 'string' || typeof p.reading !== 'string' || !p.hints || Object.keys(p.hints).length !== 10) || new Set(data.map(p=>p.answer)).size !== data.length) throw new Error('データ形式が不正です');
    startGame();
  } catch (error) {
    $('error').textContent = 'データを読み込めません。Live ServerなどのHTTPサーバーで開いてください。';
    $('answer-form').hidden = true; console.error(error);
  }
}
initialize();
