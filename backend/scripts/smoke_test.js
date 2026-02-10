(async ()=>{
  try{
    const token = 'demo';
    const metrics = {accuracy:99, decisionQuality:99, efficiency:70, timeManagement:70};
    const port = process.argv[2] || process.env.TEST_PORT || 5002;
    const resp = await fetch(`http://localhost:${port}/api/labs/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': token },
      body: JSON.stringify({ labTitle: 'DNA Extraction', metrics, overallSkillScore: 90 })
    });
    console.log('STATUS', resp.status);
    const body = await resp.text();
    console.log('BODY', body);
  }catch(e){
    console.error('ERR', e);
    process.exit(2);
  }
})();
