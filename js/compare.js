(() => {
  const choice = document.querySelector('#compare-plan');
  const pricing = {monthly:[39,1], quarterly:[36,3], annual:[32,12]};
  function compare() {
    const [price, months] = pricing[choice.value];
    const saved = (pricing.monthly[0] - price) * 12;
    const schedule = months === 1 ? 'each month' : months === 3 ? 'every 3 months' : 'once a year';
    document.querySelector('#annual-cost').textContent =
      '$' + price * months + ' ' + schedule + ' · $' + price * 12 + ' for 12 boxes. ' +
      (saved ? 'Save $' + saved + ' compared with monthly billing.' : 'This is the monthly base price.');
    document.querySelector('#compare-reserve').href = 'subscribe.html?plan=' + choice.value;
  }
  if (Object.hasOwn(pricing,history.state?.comparedPlan)) choice.value=history.state.comparedPlan;
  choice.addEventListener('change',() => {
    rememberView({comparedPlan:choice.value});
    compare();
  });
  window.addEventListener('pageshow',compare);
  compare();

  function openQuestion() {
    const question = document.getElementById(location.hash.slice(1));
    if (!question?.matches('.faq details')) return;
    question.open = true;
    const summary = question.querySelector('summary');
    summary.focus({preventScroll:true});
    summary.scrollIntoView({block:'center',behavior:'instant'});
  }
  window.addEventListener('hashchange',openQuestion);
  window.addEventListener('pageshow',openQuestion);
})();
