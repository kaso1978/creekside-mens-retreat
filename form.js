// Shared registration form: used by index.html (new sign-up) and my.html (edit).
window.RForm={
  html:"<form id=\"f\" novalidate>\n<fieldset><legend>About you</legend><div class=\"grid\">\n<div><label for=\"first_name\">First name <span class=\"req\">*</span></label><input id=\"first_name\" name=\"first_name\" autocomplete=\"given-name\" required maxlength=\"80\"></div>\n<div><label for=\"last_name\">Last name <span class=\"req\">*</span></label><input id=\"last_name\" name=\"last_name\" autocomplete=\"family-name\" required maxlength=\"80\"></div>\n<div><label for=\"email\">Email <span class=\"req\">*</span></label><input id=\"email\" name=\"email\" type=\"email\" autocomplete=\"email\" required maxlength=\"200\"></div>\n<div><label for=\"phone\">Phone <span class=\"req\">*</span></label><input id=\"phone\" name=\"phone\" type=\"tel\" autocomplete=\"tel\" required maxlength=\"40\"></div>\n<div class=\"full\"><label>Is this your first Creekside men's retreat?</label>\n<div class=\"choice\"><label><input type=\"radio\" name=\"first_time\" value=\"yes\"> Yes, first time</label><label><input type=\"radio\" name=\"first_time\" value=\"no\" checked> No, I've been before</label></div></div>\n</div></fieldset>\n\n<fieldset><legend>Your weekend</legend><div class=\"grid\">\n<div class=\"full\"><label>Will you be there the whole weekend?</label>\n<div class=\"choice\"><label><input type=\"radio\" name=\"attendance\" value=\"full\" checked> Yes, Friday supper to Sunday breakfast</label><label><input type=\"radio\" name=\"attendance\" value=\"partial\"> Only part of it</label></div></div>\n<div class=\"full\" id=\"partialBox\" hidden><label for=\"attendance_note\">When will you arrive and leave? <span class=\"req\">*</span></label><input id=\"attendance_note\" name=\"attendance_note\" maxlength=\"300\" placeholder=\"For example: arriving Saturday morning, leaving after Saturday supper\"></div>\n<div class=\"full\"><label for=\"roommate\">Anyone you'd like to room with? <span class=\"hint\">(optional)</span></label><input id=\"roommate\" name=\"roommate\" maxlength=\"120\"></div>\n</div></fieldset>\n\n<fieldset><legend>Food and health</legend><div class=\"grid\">\n<div class=\"full\"><label for=\"dietary\">Dietary needs or food allergies <span class=\"hint\">(leave blank if none)</span></label><textarea id=\"dietary\" name=\"dietary\" maxlength=\"500\"></textarea></div>\n<div class=\"full\"><label for=\"medical\">Medical conditions or medications we should know about <span class=\"hint\">(optional, kept private)</span></label><textarea id=\"medical\" name=\"medical\" maxlength=\"500\"></textarea></div>\n</div></fieldset>\n\n<fieldset><legend>Emergency contact</legend><div class=\"grid\">\n<div><label for=\"emergency_name\">Name <span class=\"req\">*</span></label><input id=\"emergency_name\" name=\"emergency_name\" required maxlength=\"120\"></div>\n<div><label for=\"emergency_phone\">Phone <span class=\"req\">*</span></label><input id=\"emergency_phone\" name=\"emergency_phone\" type=\"tel\" required maxlength=\"40\"></div>\n<div class=\"full\"><label for=\"emergency_relation\">Relationship to you <span class=\"hint\">(e.g. wife, brother)</span></label><input id=\"emergency_relation\" name=\"emergency_relation\" maxlength=\"60\"></div>\n</div></fieldset>\n\n<fieldset><legend>Anything else?</legend>\n<label for=\"comments\">Questions or comments <span class=\"hint\">(optional)</span></label><textarea id=\"comments\" name=\"comments\" maxlength=\"1000\"></textarea>\n</fieldset>\n\n<div class=\"formbtns\"><button type=\"submit\" id=\"go\">Register for the retreat</button></div>\n<p class=\"err\" id=\"err\" role=\"alert\" hidden></p>\n</form>",
  mount(el,{submitLabel}={}){
    el.innerHTML=this.html;
    const f=el.querySelector('#f');
    if(submitLabel)f.querySelector('#go').textContent=submitLabel;
    const pb=f.querySelector('#partialBox');
    f.addEventListener('change',e=>{if(e.target.name==='attendance')pb.hidden=e.target.value!=='partial'});
    return f;
  },
  fill(f,r){
    for(const k of ['first_name','last_name','email','phone','attendance_note','roommate','dietary','medical','emergency_name','emergency_phone','emergency_relation','comments'])f.elements[k].value=r[k]||'';
    f.querySelector(`[name=first_time][value=${r.first_time?'yes':'no'}]`).checked=true;
    f.querySelector(`[name=attendance][value=${r.attendance==='partial'?'partial':'full'}]`).checked=true;
    f.querySelector('#partialBox').hidden=r.attendance!=='partial';
  },
  // Returns {row} or {error, field}
  collect(f){
    const d=Object.fromEntries(new FormData(f));
    for(const k in d)d[k]=typeof d[k]==='string'?d[k].trim():d[k];
    const need=['first_name','last_name','email','phone','emergency_name','emergency_phone'];
    if(d.attendance==='partial')need.push('attendance_note');
    const miss=need.filter(k=>!d[k]);
    if(miss.length)return{error:'Please fill in the required fields marked with *.',field:miss[0]};
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return{error:"That email address doesn't look right.",field:'email'};
    if(d.phone.replace(/\D/g,'').length<7)return{error:'Please enter a full phone number, including area code.',field:'phone'};
    if(d.emergency_phone.replace(/\D/g,'').length<7)return{error:'Please enter a full phone number, including area code.',field:'emergency_phone'};
    return{row:{first_name:d.first_name,last_name:d.last_name,email:d.email,phone:d.phone,
      attendance:d.attendance,attendance_note:d.attendance==='partial'?d.attendance_note:null,first_time:d.first_time==='yes',
      roommate:d.roommate||null,dietary:d.dietary||null,medical:d.medical||null,
      emergency_name:d.emergency_name,emergency_phone:d.emergency_phone,emergency_relation:d.emergency_relation||null,comments:d.comments||null}};
  },
  newToken(){
    if(crypto.randomUUID)return crypto.randomUUID();
    const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;
    const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
    return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  },
  myLink(token){return new URL('my.html#'+token,location.href).href},
  remember(token){try{localStorage.setItem('retreat2027_token',token)}catch(_){}},
  remembered(){try{return localStorage.getItem('retreat2027_token')}catch(_){return null}},
  forget(){try{localStorage.removeItem('retreat2027_token')}catch(_){}},
  async copy(text,btn,label){
    try{await navigator.clipboard.writeText(text)}catch(_){const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(__){}t.remove()}
    if(btn){btn.textContent='Copied!';setTimeout(()=>btn.textContent=label,2000)}
  }
};
