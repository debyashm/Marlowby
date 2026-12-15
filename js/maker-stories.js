// Match the shop window's product key so filters and card order don't affect stories.
const makerStories = {
  'Chicory coffee blend': [
    1987,
    'At 5:30 each morning, Lucille set a cup beside the grinder for the first streetcar driver to come through the door. One morning he asked for a bag of the house blend. She wrote the proportions on the back of his receipt. Her granddaughter still keeps it under the till.',
    'Dark roast and chicory give this blend a toasted, slightly bittersweet finish. Try it with equal parts warm milk and coffee.',
    'We wanted the first thing you unpack in New Orleans to be something you could share over breakfast.'
  ],
  'Pecan pralines': [
    1964,
    'Rose taught her daughters to listen for the moment the wooden spoon started scraping the copper pot. That was their cue to get the paper ready. Today her grandson works the spoon, and Rose’s daughters still argue over who gets to scrape the last little praline out of the pot.',
    'Break one in half to see the pecans tucked into the soft, grainy sugar.',
    'A praline gave us a way to put three generations of one family’s Sunday afternoons in the box.'
  ],
  'Creole seasoning': [
    1998,
    'The first sign in Elise’s spice shop read “Bring your own jar.” A neighbor brought a gallon pickle jar and asked for enough seasoning to last through parade season. Elise spent the afternoon mixing. The next morning she bought a bigger bowl.',
    'Rub a pinch between your palms to smell the herbs. Try a little on roasted potatoes or in a pot of beans.',
    'The regulars use this blend by the pound. A small packet lets you find your own favorite use for it.'
  ],
  'Louisiana pepper sauce': [
    2012,
    'One of the first bottles sat on René and Jo’s kitchen table with two pencil marks on the label. Each picked a favorite pepper, and each kept track of how often they reached for it. The winning bottle was the one they filled with a little of both.',
    'Fermented peppers give the sauce a tangy bite. Add a few drops to red beans and rice just before serving.',
    'The bright vinegar finish makes this a perfect companion to the richer Creole seasoning in the same box.'
  ],
  'Sweet olive soy candle': [
    2016,
    'Every fall, Nina took the long way home through Bywater for one stretch of pavement where sweet olive trees leaned over a courtyard wall. When she moved her candle bench into a nearby studio, she spent a whole season carrying samples back to that sidewalk.',
    'The hand-poured soy candle opens with a light floral scent and a soft note of ripe apricot.',
    'A photo of that courtyard would miss the very thing that made Nina slow down.'
  ],
  'Letterpress city print': [
    2008,
    'The press arrived in the Marigny in pieces. It took four neighbors, two borrowed dollies and a whole Saturday to get it through the narrow shop door. The first print off the rebuilt press was a thank-you card, one copy for every person who helped.',
    'Tilt the paper toward a window to see the shallow impression the press leaves around each inked shape.',
    'We chose a print you can still run a finger over long after the coffee and pralines are gone.'
  ],
  'Stone-ground grits': [
    1982,
    'When Ben took over the family mill outside Charleston, his mother kept one job for herself. She cooked the first bowl from every new sack of corn. If the spoon stood up too soon, she sent him back to adjust the space between the granite stones.',
    'The coarse grind leaves little flecks of corn in each creamy spoonful. Give the grits time to soften over low heat.',
    'You can taste the grain itself, especially in a plain bowl with a pat of butter.'
  ],
  'Hand-sewn sweetgrass coaster': [
    2003,
    'As a girl, Ruth sat beside her grandmother and practiced making the small, tight circles that start a basket. Years later, visitors to her Charleston stand kept asking about the little practice rounds on her table. The Gullah artist decided to give those first circles a place of their own.',
    'Follow the coil from the center to the rim. Small changes in color show where Ruth added fresh bundles of grass.',
    'The coaster puts the start of a basket in your hand, close enough to study every stitch.'
  ],
  'Wild blueberry jam': [
    1991,
    'The first August that Annie sold jam in Portland, she forgot to bring a sign. She split a loaf of bread into bite-size pieces, spooned a few berries onto each one and sold every jar before lunch. There’s a sign now. She still brings the bread.',
    'Tiny wild blueberries stay whole in the jam. Spoon some over plain yogurt or spread it on a warm biscuit.',
    'We tasted it on bread at the stand and wanted you to have that same first bite.'
  ],
  'Smoked sea salt': [
    2014,
    'Cal’s first drying trays were old bakery pans lined up in a sunny window overlooking Casco Bay. One evening he set a dish of finished salt beside the wood smoker. A few smoky crystals on a sliced tomato convinced him to build a second set of trays.',
    'Crush a few flakes between your fingers over buttered corn. A little hardwood smoke comes through at the end.',
    'It brings two familiar smells from a Portland afternoon together in one pinch.'
  ],
  'Small-batch hot fudge': [
    1976,
    'At the original counter on Woodward, a scoop of vanilla came with a little pitcher of warm fudge. Customers kept asking for a lid so they could take the rest home. By the end of that first summer, June had cleared a shelf for jars.',
    'Warm a spoonful gently and pour it over cold ice cream. Watch the glossy ribbon thicken where it touches the scoop.',
    'We liked that the customers at a Detroit candy counter practically designed this jar themselves.'
  ],
  'Screen-printed tea towel': [
    2017,
    'On their walks through Corktown, Dee sketched rooflines while Alex collected the shapes of windows and signs. Back at the studio they laid their sketchbooks side by side. There was enough of Detroit between those four pages to fill their first screen.',
    'The printmakers pull ink across the fabric by hand. Look for the small gaps between shapes that let the weave show through.',
    'You can hang a little street scene on the oven door and discover another detail while the kettle boils.'
  ],
  'Alder-smoked salmon': [
    1995,
    'Every Friday, Kit’s family set out folding chairs near the Seattle smokehouse while the last batch cooled. Someone always brought crackers. When Kit opened a market stall, the first thing she bought was a folding chair for her dad.',
    'A brown sugar cure rounds out the alder smoke. Flake the salmon over toast with a squeeze of lemon.',
    'We picked this batch for the way the gentle smoke leaves room for the flavor of the Pacific salmon.'
  ],
  'Hand-dyed wool beanie': [
    2015,
    'A rainy week in Seattle left Jo with a broken garage door and a view of the same patch of sky through the top window. She tried to match its changing color in a row of dye pots. Her first collection sold under the names of the hours she’d painted on the lids.',
    'Turn up the cuff to see how the shades shift from stitch to stitch in the small-batch wool.',
    'A whole week of Seattle weather went into something you can pull over your ears.'
  ],
  'Piñon coffee': [
    2001,
    'On Saturday mornings, Elena’s uncle toasted piñon nuts in a little pan while she made coffee. Years later, at her own roastery in Santa Fe, she tried to bring those two smells back together. Her uncle picked the final roast in a blind tasting at the kitchen table.',
    'Real piñon nuts give the coffee a round, buttery aroma. Try the first sip before adding milk. Contains pine nuts.',
    'We loved the way the aroma fills the room before you’ve even poured a cup.'
  ],
  'Hand-thrown ceramic mug': [
    2009,
    'On the shelf above Isa’s wheel sits a row of fired clay tiles. Each one has a date scratched into the back and a color borrowed from an evening walk in Santa Fe. She holds a tile against the fading light before choosing the glaze for the next batch.',
    'Look inside the rim for a deeper pool of color. Feel the faint rings left by Isa’s fingers as the clay turned.',
    'It gives the piñon coffee in your box a permanent home on the breakfast table.'
  ],
  'Cold brew concentrate': [
    2018,
    'The first Austin market was so hot that Leo’s ice melted before he finished putting up the canopy. The last cups tasted watery. He spent the next week testing stronger batches in mason jars and brought an eighteen-hour steep back to the stand.',
    'Start with a splash of concentrate over ice, then add cold water or milk to taste.',
    'The coffee holds its flavor as the ice melts, even on a long afternoon outside.'
  ],
  'Texas wildflower honey': [
    2006,
    'Mae keeps a notebook in the truck with a page for each hive outside Austin. In spring the margins fill up with sketches of bluebonnets and wild sage. At harvest she lines the jars up against the window and adds a stripe of watercolor to match each one.',
    'Taste a little raw honey on its own before drizzling it over warm cornbread. The floral notes change with each harvest.',
    'Open this jar and you get a taste of one particular flowering season in the Hill Country.'
  ],
  "Benne wafers": [
    1993,
    "On market days, Della would tuck a benne wafer into each bag of bread. Then a regular came back for a dozen loaves and asked if she could leave the bread behind. Della found a tin, filled it with wafers and made room on the counter for a new sign.",
    "Toasted sesame seeds give these thin cookies their snap. Try one with a spoonful of peach preserves.",
    "This is the little Charleston bakery extra that became the whole reason to visit."
  ],
  "Peach preserves": [
    2005,
    "The peach stand on Johns Island used to close when the last neat row of fruit was gone. Back in the kitchen, sisters Ada and Liv saved the lopsided peaches for toast. They started selling jars when neighbors began arriving at closing time.",
    "Look for soft pieces of peach in the preserves. Fold a spoonful into plain yogurt.",
    "The sisters found a home for the fruit that never made it onto the stand."
  ],
  "Maple sugar candy": [
    1979,
    "When his mother retired, Finn inherited a sugarhouse north of Portland and a drawer full of maple leaf molds. One had a chipped tip. He keeps the imperfect leaves in a bowl by the door for visitors.",
    "Pure maple syrup is cooked, stirred and pressed into leaves. Let one soften in a mug of black tea.",
    "A single leaf captures the work of a whole morning at the evaporator."
  ],
  "Hand-knotted rope coaster": [
    2011,
    "Nell learned to tie knots on the Portland waterfront. Her first coaster was a way to use the short ends of cotton line left on her workbench. Friends brought more scraps and asked for matching sets.",
    "Trace the cotton rope from one tuck to the next. Set a cold glass on it and let the loops catch the drips.",
    "It brings a skill from the working waterfront to a kitchen table."
  ],
  "Coney sauce spice kit": [
    1996,
    "After the last softball game each summer, Ray made Coney dogs for both teams. One year a rainout split the party between two houses. Ray divided his spices into packets so everyone could make the same sauce.",
    "Cumin, paprika and chili form the base. Stir a pinch into simmering tomato sauce and spoon it over a hot dog.",
    "The packets started as a way to share one Detroit meal across two kitchens."
  ],
  "Square-pan pizza seasoning": [
    1988,
    "At the family pizzeria, the kids took turns claiming the four corner slices. The youngest started saving the toasted bits of cheese on the pan and dusting them with the house blend. Soon the shaker had a place on every table.",
    "Garlic, oregano and chili cling to warm cheese. Sprinkle along the edges of a square pizza just before serving.",
    "This blend gives even a middle slice some of the appeal of a corner."
  ],
  "Whole-bean coffee": [
    2013,
    "Every Wednesday the roasters put two cups on the counter and let the morning regulars vote with dried beans in a jar. The chocolatey roast won six weeks running. On week seven it became the house coffee.",
    "Grind this medium roast just before brewing. Taste it warm, then again as it cools to pick out the cocoa notes.",
    "The people who drink it every day helped choose the final roast."
  ],
  "Rainier cherry jam": [
    2002,
    "After the cherries were packed for Seattle, June’s family set aside one bowl for the kitchen. Her first batch of jam was so pale that she wrote the variety on every lid. Shoppers now look for that golden color at the stand.",
    "Rainier cherries give the jam its blush. Spread it on a warm scone with salted butter.",
    "A jar holds onto a short stretch of cherry season east of the Cascades."
  ],
  "Chimayó red chile powder": [
    1985,
    "The family keeps a little envelope of seeds from each harvest. At the end of the season, Luz writes a note on the flap about the flavor of the ground chile. One word keeps turning up in her handwriting. Earthy.",
    "Whisk the ground red chile into a warm sauce a little at a time. Its sweetness comes through before the heat.",
    "We chose this powder because the family follows the same chile from seed to mill."
  ],
  "Blue corn pancake mix": [
    1999,
    "The mill’s Saturday pancakes began as a test of the newest grind. By the third weekend, neighbors were showing up with their own forks. Now the family sets out a stack of plates before opening the doors.",
    "Blue corn gives the pancakes a nutty flavor and lavender hue. Try the first one with butter and a little honey.",
    "Breakfast makes it easy to taste what a small northern New Mexico mill does."
  ],
  "Small-batch salsa verde": [
    2010,
    "At the East Austin taqueria, Sol roasts tomatillos on the same griddle used for the morning tortillas. The first customers asked for extra salsa in paper cups. A stack of empty jars appeared beside the register the next week.",
    "Roasted tomatillos bring the tang and serrano brings a slow heat. Spoon it over a breakfast taco.",
    "This is the jar we wanted to take home from the breakfast counter."
  ],
  "Screen-printed gig poster": [
    2007,
    "A band needed a poster by sundown and the print shop had only two inks left. Kit pulled one color over the other and found a third shade where the shapes crossed. Two inks became the rule for the studio’s gig prints.",
    "Hold the screen print close to spot the overlapping layers, then step back to read the shapes together.",
    "Austin’s live music scene has a visual side, too. This print gives it a place on your wall."
  ]
};

(function () {
  const dialog = document.querySelector('#postcard');
  if (!dialog || !dialog.showModal) return;
  const field = name => dialog.querySelector('[data-field="' + name + '"]');
  const root = document.documentElement;
  let opener;
  const catalog = new Map();
  for (const city of window.MARLOWBY.cities) {
    city.products.forEach((item,index) => catalog.set(item.name, {
      city, item, related:city.products[(index+1)%city.products.length]
    }));
  }

  document.querySelectorAll('#maker-list .shop-card').forEach(card => {
    const product = card.querySelector('[data-art]').dataset.art;
    if (!catalog.has(product)) return;
    const {city,item,related} = catalog.get(product);
    const story = makerStories[product];
    if (!story) return;
    const maker = card.querySelector('h3').textContent;
    const location = card.querySelector('.maker-meta .tag:last-child').textContent;
    const button = document.createElement('button');
    button.id = 'story-' + item.id;
    button.type = 'button';
    button.className = 'story-button';
    button.textContent = 'Read their story';
    button.setAttribute('aria-label', 'Read their story — ' + maker);
    button.setAttribute('aria-haspopup', 'dialog');
    card.querySelector('.box-ref').before(button);

    button.addEventListener('click', () => {
      if (!dialog.open) opener = button;
      rememberView({story:button.id, originCard:opener.id});
      const [year, origin, detail, reason] = story;
      field('place').textContent = location + ' · Est. ' + year;
      field('maker').textContent = maker;
      field('origin').textContent = origin;
      field('product').textContent = product;
      field('source').textContent = item.src;
      field('related').href = '#story-' + related.id;
      field('related').textContent = 'Also in this box · ' + related.name + ' →';
      field('box').href = 'cities.html#box-' + city.id;
      field('box').textContent = 'Explore ' + city.name + ' and its makers';
      field('detail').textContent = detail;
      field('reason').textContent = reason;
      const art = card.querySelector('svg.product-art');
      field('stamp').replaceChildren(art ? art.cloneNode(true) : location.slice(-2));
      field('stamp').style.backgroundColor = getComputedStyle(card.querySelector('[data-art]')).backgroundColor;
      root.classList.add('reading-postcard');
      if (!dialog.open) dialog.showModal();
      else dialog.querySelector('button').focus({preventScroll:true});
      dialog.scrollTop = 0;
    });
  });

  field('related').addEventListener('click', event => {
    event.preventDefault();
    document.getElementById(event.currentTarget.hash.slice(1))?.click();
  });

  function showLinkedStory() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('.story-button')) return;
    target.scrollIntoView({block:'center', behavior:'instant'});
    target.click();
  }
  window.addEventListener('hashchange', showLinkedStory);
  window.addEventListener('pageshow', () => {
    if (dialog.open) return;
    const saved = history.state;
    const trigger = document.getElementById(saved?.originCard);
    if (!trigger?.matches('.story-button')) return showLinkedStory();
    trigger.scrollIntoView({block:'center',behavior:'instant'});
    const current = document.getElementById(saved.story);
    if (current?.matches('.story-button')) {
      current.click();
      opener = trigger;
      rememberView({originCard:trigger.id});
    }
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    rememberView({story:null,originCard:null}, location.hash.startsWith('#story-'));
    root.classList.remove('reading-postcard');
    opener?.focus({preventScroll:true});
  });
})();
