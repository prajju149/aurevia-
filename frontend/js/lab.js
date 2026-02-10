// Lab UI logic: selection tracking and submit handler
(function(){
  const resultEl = () => document.getElementById('result');
  const scoreText = () => document.getElementById('scoreText');
  const remediationList = () => document.getElementById('remediationList');
  let metrics = {
    accuracy: 0,
    decisionQuality: 0,
    efficiency: 0,
    timeManagement: 0
  };

  // Track number of correct steps; updated incrementally to avoid double-counting
  let correctSteps = 0;

  // selectStep: visual feedback and correct-step accounting
  window.selectStep = function(step, isCorrect, btn){
    try{
      const container = btn && btn.closest('.lab-step');
      if(!container) return;

      // get previous state for this step
      const prev = container.dataset.selectedCorrect === '1';

      // clear selection visuals for this step
      Array.from(container.querySelectorAll('button')).forEach(b=> b.classList.remove('selected'));
      btn.classList.add('selected');

      // update accounting
      if(prev && !isCorrect){
        correctSteps = Math.max(0, correctSteps - 1);
      } else if(!prev && isCorrect){
        correctSteps++;
      }

      // store new state
      container.dataset.selectedCorrect = isCorrect ? '1' : '0';

      // update progress UI
      updateProgress();

    }catch(e){
      console.warn('selectStep error', e);
    }
  };

  // update progress bar based on how many steps have a selection
  function updateProgress(){
    const steps = Array.from(document.querySelectorAll('.lab-step'));
    if(steps.length === 0) return;
    const selected = steps.filter(s => typeof s.dataset.selectedCorrect !== 'undefined').length;
    const pct = Math.round((selected / steps.length) * 100);
    const bar = document.getElementById('labProgress');
    if(bar) bar.style.width = pct + '%';
  }

  // submitLab: compute metrics, POST to backend, render remediation
  async function submitLab(){
    // compute simple MVP metrics
    metrics.accuracy = correctSteps * 33; // 3 steps => 99
    metrics.decisionQuality = metrics.accuracy;
    metrics.efficiency = 70;
    metrics.timeManagement = 70;

    const overallSkillScore = Math.round(
      (metrics.accuracy + metrics.decisionQuality + metrics.efficiency + metrics.timeManagement) / 4
    );

    // UI: show loading state
    const btn = document.getElementById('submitLabBtn');
    if(btn){ btn.disabled = true; btn.innerText = 'Submitting...'; }

    try{
      const resp = await fetch('http://localhost:5000/api/labs/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': localStorage.getItem('token') || ''
        },
        body: JSON.stringify({ labTitle: 'DNA Extraction', metrics, overallSkillScore })
      });

      let data = { remediation: [] };
      try{ data = await resp.json(); }catch(e){ /* ignore JSON parse errors */ }

      // show result in lab window
        if(resultEl()) resultEl().style.display = 'block';
        if(scoreText()) scoreText().innerText = 'Overall Skill Score: ' + overallSkillScore;

        // mark each step correct/incorrect and show per-step remediation
        const remediationMap = {
          1: 'Cell lysis works best with a detergent that disrupts membranes; avoid using plain alcohol here.',
          2: 'Proteins should be removed with a protease; salt alone will not remove proteins effectively.',
          3: 'DNA precipitates in isopropanol or ethanol; adding water will not precipitate DNA.'
        };

        const steps = Array.from(document.querySelectorAll('.lab-step'));
        const remediationItems = [];
        steps.forEach((s, idx) => {
          // remove previous markers
          s.classList.remove('correct','incorrect');
          const stepNum = idx + 1;
          const sel = s.dataset.selectedCorrect;
          if(sel === '1'){
            s.classList.add('correct');
          } else {
            s.classList.add('incorrect');
            // append remediation block under the step
            let rem = s.querySelector('.remediation');
            if(!rem){ rem = document.createElement('div'); rem.className = 'remediation'; s.appendChild(rem); }
            rem.innerText = remediationMap[stepNum] || 'Review this step.';
            remediationItems.push(rem.innerText);
          }
        });

        // if server returned remediation items, prefer them; else use local per-step remediation
        const finalRem = Array.isArray(data.remediation) && data.remediation.length ? data.remediation : remediationItems;
        if(remediationList()){
          remediationList().innerHTML = '';
          if(finalRem.length === 0){
            const li = document.createElement('li');
            li.innerText = 'All steps correct — great job!';
            remediationList().appendChild(li);
          } else {
            finalRem.forEach(r => { const li = document.createElement('li'); li.innerText = r; remediationList().appendChild(li); });
          }
        }

      // remediation list
      if(remediationList()){
        remediationList().innerHTML = '';
        const items = Array.isArray(data.remediation) ? data.remediation : [];
        if(items.length === 0){
          const li = document.createElement('li');
          li.innerText = 'No specific remediation returned. Review steps with incorrect choices.';
          remediationList().appendChild(li);
        } else {
          items.forEach(r => {
            const li = document.createElement('li');
            li.innerText = r;
            remediationList().appendChild(li);
          });
        }
      }

    }catch(err){
      console.error('submitLab error', err);
      // show result fallback
      if(resultEl()) resultEl().style.display = 'block';
      if(scoreText()) scoreText().innerText = 'Overall Skill Score: ' + overallSkillScore + ' (local)';
      if(remediationList()){
        remediationList().innerHTML = '';
        const li = document.createElement('li');
        li.innerText = 'Could not reach the server to fetch remediation. Save your progress and try again.';
        remediationList().appendChild(li);
      }
    } finally {
      if(btn){ btn.disabled = false; btn.innerText = 'Submit Lab'; }
    }
  }

  // Hook up submit button
  document.addEventListener('DOMContentLoaded', ()=>{
    const btn = document.getElementById('submitLabBtn');
    if(btn) btn.addEventListener('click', submitLab);
    // initialize progress bar
    updateProgress();
  });

  // expose for testing
  window.submitLab = submitLab;
})();
