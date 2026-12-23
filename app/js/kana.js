/* Kana charts and low-pressure recognition practice for absolute beginners. */
(function () {
  'use strict';
  const U = window.N5UI, { h } = U, t = (k, v) => window.N5_I18N.t(k, v);
  const rows = [
    ['あ','い','う','え','お','a','i','u','e','o'],['か','き','く','け','こ','ka','ki','ku','ke','ko'],['さ','し','す','せ','そ','sa','shi','su','se','so'],
    ['た','ち','つ','て','と','ta','chi','tsu','te','to'],['な','に','ぬ','ね','の','na','ni','nu','ne','no'],['は','ひ','ふ','へ','ほ','ha','hi','fu','he','ho'],
    ['ま','み','む','め','も','ma','mi','mu','me','mo'],['や','','ゆ','','よ','ya','','yu','','yo'],['ら','り','る','れ','ろ','ra','ri','ru','re','ro'],['わ','','','','を','wa','','','','o / wo'],['ん','','','','','n','','','','']
  ];
  const voiced = [['が','ぎ','ぐ','げ','ご','ga','gi','gu','ge','go'],['ざ','じ','ず','ぜ','ぞ','za','ji','zu','ze','zo'],['だ','ぢ','づ','で','ど','da','ji','zu','de','do'],['ば','び','ぶ','べ','ぼ','ba','bi','bu','be','bo'],['ぱ','ぴ','ぷ','ぺ','ぽ','pa','pi','pu','pe','po']];
  const combos = [['きゃ','きゅ','きょ','kya','kyu','kyo'],['しゃ','しゅ','しょ','sha','shu','sho'],['ちゃ','ちゅ','ちょ','cha','chu','cho'],['にゃ','にゅ','にょ','nya','nyu','nyo'],['ひゃ','ひゅ','ひょ','hya','hyu','hyo'],['みゃ','みゅ','みょ','mya','myu','myo'],['りゃ','りゅ','りょ','rya','ryu','ryo'],['ぎゃ','ぎゅ','ぎょ','gya','gyu','gyo'],['じゃ','じゅ','じょ','ja','ju','jo'],['びゃ','びゅ','びょ','bya','byu',' byo'],['ぴゃ','ぴゅ','ぴょ','pya','pyu','pyo']];
  const kata = (s) => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  function chart(list, script) {
    const head = ['','a','i','u','e','o'];
    return h('div',{class:'kana-table-wrap'}, h('table',{class:'kana-table'}, h('thead',null,h('tr',head.map(x=>h('th',null,x)))), h('tbody',null,list.map(r=>h('tr',null,[h('th',null,r[5]||r[3]||''),...r.slice(0,5).map((c,i)=>h('td',null,c?h('span',null,h('strong',{class:'jp kana-char'},script==='katakana'?kata(c):c),h('small',null,r[i+5])):'—'))])))));
  }
  function render(host) {
    host.append(h('header',{class:'head'},h('h1',null,t('navKana')),h('p',{class:'lead'},t('kanaLead'))));
    host.append(h('section',{class:'panel kana-note'},h('h2',null,t('kanaStartTitle')),h('p',null,t('kanaStartText')),h('p',{class:'muted'},t('kanaLatinNote'))));
    const tabs=U.tabs ? null : null;
    const section=(title,desc,data,script)=>h('section',{class:'panel kana-section'},h('h2',null,title),h('p',{class:'muted'},desc),chart(data,script));
    host.append(section(t('hiragana'),t('kanaCoreNote'),rows,'hiragana'), section(t('katakana'),t('kanaLoanNote'),rows,'katakana'), section(t('kanaVoiced'),t('kanaVoicedNote'),voiced,'hiragana'), section(t('kanaCombos'),t('kanaCombosNote'),combos.map(r=>[r[0],r[1],r[2],'','',r[3],r[4],r[5],'','']),'hiragana'));
    const all=rows.concat(voiced).filter(r=>r[5]).flatMap(r=>r.slice(0,5).map((c,i)=>c?{c,romaji:r[i+5]}:null).filter(Boolean));
    let idx=0; const card=h('div',{class:'kana-flash panel',tid:'kana-card'},h('p',{class:'muted'},t('kanaTry')),h('strong',{class:'jp'},all[idx].c),h('span',{class:'kana-answer'},''));
    const next=()=>{idx=(idx+1)%all.length;card.querySelector('.jp').textContent=all[idx].c;card.querySelector('.kana-answer').textContent='';};
    const reveal=U.btn(t('kanaShowAnswer'),{class:'btn',tid:'kana-reveal',on:{click:()=>{card.querySelector('.kana-answer').textContent=all[idx].romaji;}}});
    host.append(h('section',{class:'panel kana-practice'},h('h2',null,t('kanaPractice')),card,h('div',{class:'row'},reveal,U.btn(t('next'),{class:'btn primary',tid:'kana-next',on:{click:next}}))));
  }
  window.N5KanaView={render,crumbs:()=>[['navKana']]};
}());
