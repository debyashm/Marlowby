(() => {
  const choice = document.querySelector('#compare-plan');
  const pricing = {monthly:[39,1], quarterly:[36,3], annual:[32,12]};
  const launch = window.MARLOWBY.cities.find(city => city.id === 'new-orleans');
  const retail = launch.products.reduce((sum, item) => sum + item.retail, 0);
  const list = document.getElementById('goods-value');
  for (const item of launch.products) {
    const label = document.createElement('dt');
    const story = document.createElement('a');
    story.href = 'makers.html#story-' + item.id;
    story.textContent = item.name;
    label.append(story);
    const value = document.createElement('dd');
    value.textContent = '$' + item.retail;
    list.append(label, value);
  }
  document.getElementById('retail-total').textContent = '$' + retail;
  const fixedCost = [...document.querySelectorAll('.box-slip details dd:not(#box-balance)')]
    .reduce((sum, line) => sum + Number(line.textContent.slice(1)), 0);

  function compare() {
    const [price, months] = pricing[choice.value];
    document.getElementById('box-cost').textContent = '$' + price;
    document.getElementById('box-balance').textContent = '$' + (price - fixedCost);
    document.getElementById('retail-saving').textContent = '$' + (retail - price);
    document.getElementById('value-copy').textContent =
      'The six goods would cost about $' + retail + ' bought separately. With ' +
      choice.selectedOptions[0].textContent.split(' · ')[0] + ', you pay $' +
      price + ' for this box and save $' + (retail - price) + ' on the goods.';
    const saved = (pricing.monthly[0] - price) * 12;
    const schedule = months === 1 ? 'each month' : months === 3 ? 'every 3 months' : 'once a year';
    document.querySelector('#annual-cost').textContent =
      '$' + price * months + ' ' + schedule + ' · $' + price * 12 + ' for 12 boxes. ' +
      (saved ? 'Save $' + saved + ' compared with monthly billing.' : 'This is the monthly base price.');
    document.querySelector('#compare-reserve').href = 'subscribe.html?plan=' + choice.value;
  }
  const requested = history.state?.comparedPlan ?? new URLSearchParams(location.search).get('plan');
  if (Object.hasOwn(pricing, requested)) choice.value = requested;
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
