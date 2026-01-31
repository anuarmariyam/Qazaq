const $ = (id) => document.getElementById(id);

function normalize(s){
  return (s || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")                 // ә, ө, ү т.б. сақталады, бірақ акценттер болса жояды
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[«»"“”„'’]/g, "")       // әртүрлі тырнақшаларды алып тастау
    .replace(/[.,!?…:;()\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function includesLoose(hay, needle){
  const H = normalize(hay);
  const N = normalize(needle);
  if(!N) return true;
  return H.includes(N);
}

function buildSelectOptions(selectEl, options){
  selectEl.innerHTML = "";
  options.forEach(v=>{
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    selectEl.appendChild(opt);
  });
}

function renderCards(items){
  const grid = $("resultsGrid");
  grid.innerHTML = "";

  items.forEach(item=>{
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="cardTop">
        <div class="phrase">${item.phrase}</div>
        <div class="badges">
          <span class="badge">${item.film}</span>
          <span class="badge">${item.category}</span>
          <span class="badge">Тайм-код: ${item.timecode}</span>
        </div>
      </div>

      <div class="kv">
        <div class="k">Мағынасы</div>
        <div class="v">${item.meaning}</div>

        <div class="k">Ерекшелігі</div>
        <div class="v">${item.feature}</div>

        <div class="k">Қолданылу контексі</div>
        <div class="v">${item.context}</div>

        <div class="k">Қалай қолдануға болады</div>
        <div class="v">${item.usage}</div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function applySearch(){
  const query = $("q").value.trim();
  const film = $("film").value;
  const cat  = $("cat").value;

  const filtered = window.PHRASES.filter(x=>{
    const okFilm = (film === "Барлығы") ? true : x.film === film;
    const okCat  = (cat  === "Барлығы") ? true : x.category === cat;

    // Негізгі іздеу: phrase + meaning + feature ішінде де іздейміз
    const okQuery = query
      ? (includesLoose(x.phrase, query) ||
         includesLoose(x.meaning, query) ||
         includesLoose(x.feature, query) ||
         includesLoose(x.context, query))
      : true;

    return okFilm && okCat && okQuery;
  });

  $("count").textContent = `Табылды: ${filtered.length}`;
  $("metaLine").textContent =
    query ? `Іздеу: “${query}” · Фильм: ${film} · Категория: ${cat}` : `Фильм: ${film} · Категория: ${cat}`;

  if(filtered.length === 0){
    $("empty").classList.remove("hidden");
    $("resultsGrid").innerHTML = "";
  }else{
    $("empty").classList.add("hidden");
    renderCards(filtered);
  }
}

function clearAll(){
  $("q").value = "";
  $("film").value = "Барлығы";
  $("cat").value = "Барлығы";
  $("quick").value = "";
  $("metaLine").textContent = "";
  $("count").textContent = "";
  $("resultsGrid").innerHTML = "";
  $("empty").classList.remove("hidden");
}

function init(){
  // Фильтр селекттері
  buildSelectOptions($("film"), window.FILMS);
  buildSelectOptions($("cat"), window.CATEGORIES);

  // Жылдам таңдау — ФИЛЬМГЕ БӨЛМЕЙМІЗ, ЖАЙ ТІЗІМ
  const quick = $("quick");
  window.PHRASES
    .slice()
    .sort((a,b)=> normalize(a.phrase).localeCompare(normalize(b.phrase)))
    .forEach(x=>{
      const opt = document.createElement("option");
      opt.value = x.id;
      opt.textContent = x.phrase;
      quick.appendChild(opt);
    });

  // Enter басса да іздесін
  $("q").addEventListener("keydown", (e)=>{
    if(e.key === "Enter") applySearch();
  });

  $("btnSearch").addEventListener("click", applySearch);
  $("btnClear").addEventListener("click", clearAll);

  // Фильм/категория өзгерсе, автоматты түрде жаңартсын
  $("film").addEventListener("change", applySearch);
  $("cat").addEventListener("change", applySearch);

  // Жылдам таңдаса — іздеу жолына қойып, іздеу жасаймыз
  $("quick").addEventListener("change", ()=>{
    const id = $("quick").value;
    if(!id) return;
    const item = window.PHRASES.find(x=>x.id === id);
    if(item){
      $("q").value = item.phrase;
      applySearch();
    }
  });

  // Бастапқы көрініс
  clearAll();
}

init();
