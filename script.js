(function () {
  "use strict";

  var COLORS = [
    {
      id: "navy-blue",
      label: "Navy Blue",
      hex: "#24344F",
      meta: "Clothix Dress Code · college squad",
      img: "images/navy-blue.png",
    },
    {
      id: "peacock-blue",
      label: "Peacock Blue",
      hex: "#0F5C57",
      meta: "Onam Dress Code · 200+ friends",
      img: "images/peacock-blue.png",
    },
    {
      id: "cherry-red",
      label: "Cherry Red",
      hex: "#A6291F",
      meta: "₹299 · all Kerala delivery",
      img: "images/cherry-red.png",
    },
    {
      id: "lavender",
      label: "Lavender",
      hex: "#9E86BE",
      meta: "Maskuid Clothing · ₹299",
      img: "images/lavender.png",
    },
    {
      id: "emerald-green",
      label: "Emerald Green",
      hex: "#276B3F",
      meta: "₹299 · all Kerala delivery",
      img: "images/emerald-green.png",
    },
    {
      id: "sunset-orange",
      label: "Sunset Orange",
      hex: "#E08A22",
      meta: "Clothix Dress Code · ₹160",
      img: "images/sunset-orange.png",
    },
  ];

  var VOTED_KEY = "onam_poll_voted_color";
  var grid = document.getElementById("ballotGrid");
  var resultsList = document.getElementById("resultsList");
  var chartTotalEl = document.getElementById("chartTotal");
  var totalVotesEl = document.getElementById("totalVotes");
  var chartSvg = document.getElementById("pookalamChart");

  function alreadyVotedFor() {
    try {
      return localStorage.getItem(VOTED_KEY);
    } catch (e) {
      return null;
    }
  }

  function markVoted(colorId) {
    try {
      localStorage.setItem(VOTED_KEY, colorId);
    } catch (e) {
      /* ignore, e.g. private browsing */
    }
  }

  function renderCards() {
    var votedFor = alreadyVotedFor();
    grid.innerHTML = "";

    COLORS.forEach(function (c) {
      var card = document.createElement("article");
      card.className = "card";
      card.style.setProperty("--accent", c.hex);

      var isVotedFor = votedFor === c.id;
      var disableAll = !!votedFor;

      card.innerHTML =
        '<div class="card-photo"><img src="' +
        c.img +
        '" alt="Group wearing the ' +
        c.label +
        ' Onam dress code" loading="lazy" /></div>' +
        '<div class="card-body">' +
        '<h3 class="card-name"><span class="swatch"></span>' +
        c.label +
        "</h3>" +
        '<p class="card-meta">' +
        c.meta +
        "</p>" +
        '<button class="vote-btn" data-color="' +
        c.id +
        '"' +
        (disableAll ? " disabled" : "") +
        ">" +
        (isVotedFor ? "✓ Your vote" : disableAll ? "Vote recorded" : "Vote " + c.label) +
        "</button>" +
        '<p class="card-count" data-count-for="' +
        c.id +
        '"></p>' +
        "</div>";

      grid.appendChild(card);
    });

    grid.querySelectorAll(".vote-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        castVote(btn.getAttribute("data-color"));
      });
    });
  }

  function polarPoint(cx, cy, r, angleDeg) {
    var a = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  }

  function arcPath(cx, cy, r, startDeg, endDeg) {
    var start = polarPoint(cx, cy, r, endDeg);
    var end = polarPoint(cx, cy, r, startDeg);
    var largeArc = endDeg - startDeg <= 180 ? 0 : 1;
    return [
      "M", start.x, start.y,
      "A", r, r, 0, largeArc, 0, end.x, end.y,
    ].join(" ");
  }

  function renderChart(counts) {
    var total = COLORS.reduce(function (sum, c) {
      return sum + (counts[c.id] || 0);
    }, 0);

    chartTotalEl.textContent = total;
    totalVotesEl.textContent = total;

    var cx = 160,
      cy = 160,
      r = 118,
      strokeW = 46;
    var gapDeg = total === 0 ? 0 : 3;
    var ns = "http://www.w3.org/2000/svg";

    chartSvg.innerHTML = "";

    // track ring
    var track = document.createElementNS(ns, "circle");
    track.setAttribute("cx", cx);
    track.setAttribute("cy", cy);
    track.setAttribute("r", r);
    track.setAttribute("fill", "none");
    track.setAttribute("stroke", "rgba(32,38,31,0.08)");
    track.setAttribute("stroke-width", strokeW);
    chartSvg.appendChild(track);

    if (total > 0) {
      var cursor = 0;
      COLORS.forEach(function (c) {
        var val = counts[c.id] || 0;
        if (val <= 0) return;
        var frac = val / total;
        var sweep = frac * 360;
        var start = cursor + gapDeg / 2;
        var end = cursor + sweep - gapDeg / 2;
        if (end > start) {
          var path = document.createElementNS(ns, "path");
          path.setAttribute("d", arcPath(cx, cy, r, start, end));
          path.setAttribute("fill", "none");
          path.setAttribute("stroke", c.hex);
          path.setAttribute("stroke-width", strokeW);
          path.setAttribute("stroke-linecap", "round");
          chartSvg.appendChild(path);
        }
        cursor += sweep;
      });
    }

    // legend, sorted by votes desc
    var sorted = COLORS.slice().sort(function (a, b) {
      return (counts[b.id] || 0) - (counts[a.id] || 0);
    });

    resultsList.innerHTML = "";
    sorted.forEach(function (c, i) {
      var val = counts[c.id] || 0;
      var pct = total > 0 ? Math.round((val / total) * 100) : 0;
      var li = document.createElement("li");
      li.className = "result-row";
      li.innerHTML =
        '<span class="result-rank">' +
        (i + 1) +
        "</span>" +
        '<span class="result-name"><span class="swatch" style="background:' +
        c.hex +
        '"></span>' +
        c.label +
        "</span>" +
        '<span class="result-bar-track"><span class="result-bar-fill" style="width:' +
        pct +
        "%;background:" +
        c.hex +
        '"></span></span>' +
        '<span class="result-pct">' +
        pct +
        "%</span>";
      resultsList.appendChild(li);

      var countEl = grid.querySelector('[data-count-for="' + c.id + '"]');
      if (countEl) {
        countEl.textContent = val + (val === 1 ? " vote" : " votes");
      }
    });
  }

  function fetchResults() {
    return fetch("/api/results")
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        renderChart(data.counts || {});
      })
      .catch(function () {
        renderChart({});
      });
  }

  function castVote(colorId) {
    if (alreadyVotedFor()) return;

    markVoted(colorId);
    renderCards();

    fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ color: colorId }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        if (data && data.counts) {
          renderChart(data.counts);
        } else {
          fetchResults();
        }
      })
      .catch(function () {
        fetchResults();
      });
  }

  renderCards();
  fetchResults();
})();
