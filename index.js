
    // Utility helpers
    const $ = (s,p=document)=>p.querySelector(s);
    const pad = (n)=>String(n).padStart(2,'0');

    const isLeap = (y)=> (y%4===0 && y%100!==0) || (y%400===0);
    const daysInMonth = (m,y)=> [31, isLeap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m-1] || 31;

    // Map western sign to Indian Rashi name
    const westernRanges = [
      { sign:'Capricorn', start:[12,22], end:[1,19], rashi:'Makara' },
      { sign:'Aquarius', start:[1,20], end:[2,18], rashi:'Kumbha' },
      { sign:'Pisces', start:[2,19], end:[3,20], rashi:'Meena' },
      { sign:'Aries', start:[3,21], end:[4,19], rashi:'Mesha' },
      { sign:'Taurus', start:[4,20], end:[5,20], rashi:'Vrishabha' },
      { sign:'Gemini', start:[5,21], end:[6,20], rashi:'Mithuna' },
      { sign:'Cancer', start:[6,21], end:[7,22], rashi:'Karka' },
      { sign:'Leo', start:[7,23], end:[8,22], rashi:'Simha' },
      { sign:'Virgo', start:[8,23], end:[9,22], rashi:'Kanya' },
      { sign:'Libra', start:[9,23], end:[10,22], rashi:'Tula' },
      { sign:'Scorpio', start:[10,23], end:[11,21], rashi:'Vrischika' },
      { sign:'Sagittarius', start:[11,22], end:[12,21], rashi:'Dhanu' }
    ];

    function calcWestern(d,m){
      for(const r of westernRanges){
        const sM=r.start[0], sD=r.start[1], eM=r.end[0], eD=r.end[1];
        if(sM <= eM){
          if((m> sM || (m===sM && d>=sD)) && (m< eM || (m===eM && d<=eD))) return r;
        } else {
          // wraps year
          if((m> sM || (m===sM && d>=sD)) || (m< eM || (m===eM && d<=eD))) return r;
        }
      }
      return westernRanges[0];
    }

    // Life path numerology
    const lifePath = (y,m,d) => {
      const sumDigits = n => String(n).split('').reduce((a,b)=>a+Number(b),0);
      let total = sumDigits(y) + sumDigits(m) + sumDigits(d);
      const reduce = n => { while(n>9 && ![11,22,33].includes(n)) n = sumDigits(n); return n };
      return reduce(total);
    };

    function populateDays(){
      const daySel = $('#day');
      const yearVal = +($('#year').value || new Date().getFullYear());
      const monthVal = +($('#month').value || 1);
      const max = daysInMonth(monthVal, yearVal);
      const cur = +daySel.value || 1;
      let opts = '<option value="">Select day…</option>';
      for(let i=1;i<=max;i++) opts += `<option value="${i}">${i}</option>`;
      daySel.innerHTML = opts;
      if(cur && cur<=max) daySel.value = String(cur);
    }

    function showError(id, msg){ $(id).textContent = msg || '' }

    function validate(){
      let ok=true;
      const first = $('#firstName').value.trim();
      const last = $('#lastName').value.trim();
      const day = +($('#day').value);
      const month = +($('#month').value);
      const year = +($('#year').value);
      showError('#errFirst',''); showError('#errLast',''); showError('#errDay',''); showError('#errMonth',''); showError('#errYear','');
      if(!first) { showError('#errFirst','Enter first name.'); ok=false }
      if(!last) { showError('#errLast','Enter surname.'); ok=false }
      const now = new Date().getFullYear();
      if(!year || year<1900 || year>now){ showError('#errYear',`Year must be between 1900 and ${now}`); ok=false }
      if(!month){ showError('#errMonth','Select month'); ok=false }
      if(!day){ showError('#errDay','Select day'); ok=false }
      if(day && month && year){ const mx = daysInMonth(month,year); if(day>mx){ showError('#errDay',`Month ${month} has only ${mx} days`); ok=false }}
      return { ok, data:{ first, last, day, month, year } };
    }

    function saveLocal(d){ localStorage.setItem('rashi:last', JSON.stringify(d)) }
    function loadLocal(){ try{ return JSON.parse(localStorage.getItem('rashi:last')||'null') }catch{ return null } }

    function toQuery(d){ return location.origin + location.pathname + '?' + new URLSearchParams({fn:d.first, ln:d.last, dd:d.day, mm:d.month, yy:d.year}).toString(); }
    function fromQuery(){ const p=new URLSearchParams(location.search); const fn=p.get('fn'), ln=p.get('ln'), dd=+p.get('dd'), mm=+p.get('mm'), yy=+p.get('yy'); if(fn&&ln&&dd&&mm&&yy) return {first:fn,last:ln,day:dd,month:mm,year:yy}; return null }

    function render(d){
      const { day, month, year, first, last } = d;
      const west = calcWestern(day, month);
      const rashi = west.rashi;
      const westernSign = west.sign;
      const lp = lifePath(year, month, day);
      const full = `${first} ${last}`;
      const dob = `${pad(day)}/${pad(month)}/${year}`;

      $('#result').innerHTML = `
        <div class="rashi-card">
          <div class="badge"><div style="text-align:center"><strong style="font-size:18px">${rashi}</strong><div style="font-size:12px;color:var(--muted);margin-top:6px">${westernSign}</div></div></div>
          <div>
            <div style="font-weight:700;font-size:16px">${full}</div>
            <div class="sub">DOB: ${dob}</div>
            <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
              <div class="pill">🔮 Rashi: <strong style="margin-left:8px">${rashi}</strong></div>
              <div class="pill">☀️ Sun-sign: <strong style="margin-left:8px">${westernSign}</strong></div>
              <div class="pill">🔢 Life Path: <strong style="margin-left:8px">${lp}</strong></div>
            </div>
          </div>
        </div>

        <div style="display:grid;gap:10px;margin-top:10px">
          <div class="card" style="padding:12px;background:linear-gradient(180deg,rgba(245,158,11,0.06),transparent);border-radius:10px">
            <div style="font-weight:600">Daily Guidance</div>
            <div class="sub" style="margin-top:6px">Trust small routines today — they compound into big momentum. Keep your communication clear.</div>
          </div>

          <div class="card" style="padding:12px;border-radius:10px">
            <div style="font-weight:600">Compatibility Tip</div>
            <div class="sub" style="margin-top:6px">Good match today: <strong>${suggestMatch(westernSign)}</strong></div>
          </div>
        </div>
      `;
    }

    function suggestMatch(sign){ const order = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces']; let idx = order.indexOf(sign); if(idx<0) idx = 0; return order[(idx+3)%12]; }

    // EVENTS
    function init(){
      $('#yearNow').textContent = new Date().getFullYear();
      populateDays();
      $('#month').addEventListener('change', populateDays);
      $('#year').addEventListener('input', populateDays);

      $('#demoFill').addEventListener('click', (e)=>{ e.preventDefault(); $('#firstName').value='Priya'; $('#lastName').value='Rao'; $('#month').value='8'; $('#year').value='1996'; populateDays(); $('#day').value='15'; setTimeout(()=>$('#astroForm').dispatchEvent(new Event('submit')) ,50) });

      $('#resetBtn').addEventListener('click', ()=>{ $('#astroForm').reset(); populateDays(); $('#result').innerHTML='<p class="sub">Cleared. Enter details again.</p>'; history.replaceState(null,'',location.pathname); localStorage.removeItem('rashi:last'); });

      $('#shareBtn').addEventListener('click', ()=>{ const v = validate(); if(!v.ok) return; const url = toQuery(v.data); navigator.clipboard?.writeText(url).then(()=>alert('Link copied to clipboard!')).catch(()=>prompt('Copy link:', url)); });

      $('#astroForm').addEventListener('submit', (e)=>{
        e.preventDefault(); const v = validate(); if(!v.ok) return; saveLocal(v.data); render(v.data); history.replaceState(null,'', '?' + new URLSearchParams({fn:v.data.first, ln:v.data.last, dd:v.data.day, mm:v.data.month, yy:v.data.year}).toString()); });

      const q = fromQuery(); const saved = q || loadLocal(); if(saved){ $('#firstName').value=saved.first||''; $('#lastName').value=saved.last||''; $('#month').value=String(saved.month||''); $('#year').value=String(saved.year||''); populateDays(); $('#day').value=String(saved.day||''); if(saved.first && saved.last && saved.day && saved.month && saved.year) render(saved); }
    }

    document.addEventListener('DOMContentLoaded', init);
  