(function () {
  var trace = document.getElementById('trace');
  var replay = document.getElementById('replay');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timers = [];

  var steps = [
    { cls: 'you', who: 'you', html: 'Delete customer 3', wait: 500 },
    { cls: 'agent', who: 'agent', html: 'calls <code>delete_customer(customerId=3)</code>', wait: 900 },
    { cls: 'bad', who: 'guard', html: 'ID check: 3 was never looked up. <b>Blocked</b> before anyone is asked.', wait: 1100 },
    { cls: 'agent', who: 'agent', html: 'calls <code>search_customers("Alice")</code>', wait: 900 },
    { cls: 'ok', who: 'result', html: 'Found customer 3. The ID now comes from a lookup.', wait: 900 },
    { cls: 'agent', who: 'agent', html: 'calls <code>delete_customer(customerId=3)</code>', wait: 800 }
  ];

  function line(s) {
    var d = document.createElement('div');
    d.className = 'ln ' + s.cls;
    d.innerHTML = '<span class="who">' + s.who + '</span><span class="msg">' + s.html + '</span>';
    trace.appendChild(d);
  }

  function gate() {
    var g = document.createElement('div');
    g.className = 'gate';
    g.innerHTML =
      '<p>Paused for approval. Nothing runs until you decide.</p>' +
      '<div class="row"><button type="button" class="yes">Approve</button>' +
      '<button type="button" class="no">Decline</button></div>';
    trace.appendChild(g);
    function decide(ok) {
      g.classList.add('done');
      line(ok
        ? { cls: 'ok', who: 'mcp', html: 'API-key scope checked, delete run, write audit-logged.' }
        : { cls: 'ok', who: 'agent', html: 'Declined. Nothing changed, and the agent tells you so.' });
    }
    g.querySelector('.yes').addEventListener('click', function () { decide(true); });
    g.querySelector('.no').addEventListener('click', function () { decide(false); });
  }

  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    trace.innerHTML = '';
  }

  function play() {
    clear();
    if (reduce) {
      steps.forEach(line);
      gate();
      return;
    }
    var t = 300;
    steps.forEach(function (s) {
      t += s.wait;
      timers.push(setTimeout(function () { line(s); }, t));
    });
    timers.push(setTimeout(gate, t + 700));
  }

  if (trace) {
    play();
    if (replay) replay.addEventListener('click', play);
  }

  // animate the benchmark bars when they scroll into view
  var chart = document.getElementById('chart');
  if (chart) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { chart.classList.add('in'); io.disconnect(); }
        });
      }, { threshold: 0.3 });
      io.observe(chart);
    } else {
      chart.classList.add('in');
    }
  }
})();
