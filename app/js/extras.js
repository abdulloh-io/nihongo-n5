/* Supplemental grammar routes and beginner-oriented anime discovery. */
(function(){'use strict';
const U=window.N5UI, h=U.h, lang=()=>window.N5_I18N.lang;
const tx=(en,uz,ru)=>lang()==='rus'?ru:lang()==='uzb'?uz:en;
const lessonTitles=['Greetings & introductions','Classroom language','Numbers and age','Family and people','Daily routines','Time and schedules','At school','Food and drinks','Ordering politely','Shopping basics','Places in town','Asking directions','Transportation','Weather and seasons','Hobbies','Inviting a friend','Making plans','At home','Describing people','Likes and dislikes','Weekend activities','Past events','Future plans','Simple requests','Review and listening'];
const animeData=window.N5_ANIME_DATA||[];
const anime=animeData.map(x=>x.name);
const lessonTitlesUz=['Salomlashish va tanishuv','Sinfdagi iboralar','Sonlar va yosh','Oila va odamlar','Kundalik tartib','Vaqt va jadval','Maktabda','Taom va ichimliklar','Muloyim buyurtma','Xarid qilish','Shahardagi joylar','Yo‘l so‘rash','Transport','Ob-havo va fasllar','Qiziqishlar','Do‘stni taklif qilish','Rejalar tuzish','Uyda','Odamlarni tasvirlash','Yoqtirish va yoqtirmaslik','Dam olish kunlari','O‘tgan voqealar','Kelajak rejalari','Oddiy iltimoslar','Takrorlash va tinglash'];
const lessonTitlesRu=['Приветствия и знакомство','Фразы в классе','Числа и возраст','Семья и люди','Повседневные дела','Время и расписание','В школе','Еда и напитки','Вежливый заказ','Покупки','Места в городе','Как спросить дорогу','Транспорт','Погода и времена года','Увлечения','Пригласить друга','Планы','Дома','Описание людей','Что нравится и не нравится','Выходные','События в прошлом','Планы на будущее','Простые просьбы','Повторение и аудирование'];
const titleFor=i=>lang()==='uzb'?lessonTitlesUz[i]:lang()==='rus'?lessonTitlesRu[i]:lessonTitles[i];
const old=window.N5GrammarView, oldRender=old.render, oldCrumbs=old.crumbs;
old.render=function(host,p){
 if(p.route==='minna'){
  oldRender(host,{});return;
 }
 if(p.route==='genki'||p.route==='try'){
  const gen=p.route==='genki';
  const title=gen?tx('Genki I · self-study','Genki I · mustaqil o‘qish','Genki I · самостоятельно'):tx('TRY! JLPT N5 · exam practice','TRY! JLPT N5 · imtihon mashqi','TRY! JLPT N5 · подготовка к экзамену');
  const intro=gen?tx('A gradual path with conversation and reading practice. Original companion material, not the Genki textbook.','Suhbat va o‘qish mashqlari bilan bosqichma-bosqich yo‘l. Bu original qo‘shimcha material, Genki darsligi emas.','Постепенный маршрут с диалогами и чтением. Это оригинальный материал, а не учебник Genki.'):tx('Practice exam task types with original content. Not the TRY! textbook.','Original topshiriqlar orqali imtihon formatlarini mashq qiling. Bu TRY! darsligi emas.','Тренируйте форматы экзамена на авторском материале. Это не учебник TRY!');
  const items=lessonTitles.slice(0,gen?12:25).map((_,i)=>{
   const button=h('button',{class:'topic',type:'button',on:{click:()=>window.N5App.go('grammar',{topic:window.N5_GRAMMAR[Math.min(i,24)].id,tab:'study'})}});
   button.append(h('img',{class:'route-topic-art',src:'assets/art/topic-'+String(i+1).padStart(2,'0')+'.svg',alt:titleFor(i)+' illustration',loading:'lazy'}),h('span',{class:'topic-body'},h('span',{class:'topic-no'},tx('Unit','Bo‘lim','Раздел')+' '+(i+1)),h('strong',null,titleFor(i)),h('span',{class:'topic-lead'},gen?tx('Companion study linked to the shared grammar lesson.','Umumiy grammatika darsiga bog‘langan qo‘shimcha mashq.','Дополнение к соответствующему уроку грамматики.'):tx('Open the corresponding grammar lesson and practice its examples.','Tegishli grammatika darsi va misollarni oching.','Откройте соответствующий урок грамматики и упражнения.'))));
   return button;
  });
  const header=h('header',{class:'head'},h('h1',null,title),h('p',{class:'lead'},intro));
  const panel=h('section',{class:'panel'},h('h2',null,gen?tx('Units','Bo‘limlar','Разделы'):tx('Exam practice units','Imtihon mashqlari','Экзаменационные задания')),h('div',{class:'topics'},items));
  host.append(header,panel);return;
 }
 if(!p.topic){
  const routes=[
   ['genki',tx('Genki I · self-study','Genki I · mustaqil o‘qish','Genki I · самостоятельно'),tx('Gradual entry, dialogues, grammar and reading/writing.','Bosqichma-bosqich kirish, suhbat, grammatika va o‘qish/yozish.','Постепенное обучение, диалоги, грамматика, чтение и письмо.'),'assets/book-covers/genki-i.jpg'],
   ['minna',tx('Minna no Nihongo I · core course','Minna no Nihongo I · asosiy kurs','Minna no Nihongo I · основной курс'),tx('The existing 25 original lessons, kept as the main sequential route.','Asosiy ketma-ket yo‘l sifatida mavjud 25 original dars.','Существующие 25 оригинальных уроков — основной последовательный курс.'),'assets/book-covers/minna-no-nihongo-i.jpg'],
   ['try',tx('TRY! JLPT N5 · exam practice','TRY! JLPT N5 · imtihon mashqi','TRY! JLPT N5 · подготовка к экзамену'),tx('Task types and strategies; original content, not copied from the book.','Topshiriq turlari va usullari; kitobdan ko‘chirilmagan original material.','Форматы заданий и стратегии; оригинальные материалы, не копия книги.'),'assets/book-covers/try-jlpt-n5.jpg']
  ];
  host.append(h('section',{class:'route-cover panel'},
   h('img',{src:'assets/book-cover.svg',alt:tx('Nihongo N5 course cover','Nihongo N5 kurs muqovasi','Обложка курса Nihongo N5')}),
   h('div',null,h('h2',null,tx('Nihongo N5 · course map','Nihongo N5 · kurs xaritasi','Nihongo N5 · карта курса')),
    h('p',{class:'muted'},tx('Kana → vocabulary → grammar → practice. Choose a route below.','Kana → lug‘at → grammatika → mashq. Quyidan yo‘l tanlang.','Кана → словарь → грамматика → практика. Выберите маршрут ниже.')))),
   h('section',{class:'panel route-panel'},h('h2',null,tx('Choose a learning route','O‘quv yo‘lini tanlang','Выберите учебный маршрут')),
   h('div',{class:'route-grid'},routes.map(([id,title,desc,cover])=>{
    const card=h('button',{class:'panel route-card',type:'button',on:{click:()=>window.N5App.go('grammar',{route:id})}});
    card.append(h('img',{class:'route-card-cover',src:cover,alt:title+' book cover',loading:'lazy'}),h('span',{class:'route-card-copy'},h('h3',null,title),h('p',{class:'muted'},desc)));
    return card;
   }))));
 }
 oldRender(host,p);
};
old.crumbs=function(p){if(p.route)return [['navGrammar','grammar',{}],['navGrammar','grammar',{},p.route==='genki'?'Genki I':p.route==='minna'?'Minna no Nihongo I':'TRY! JLPT N5']];return oldCrumbs(p);};
const easySet=new Set(['Pui Pui Molcar','Chi’s Sweet Home','Chibi Maruko-chan','Shirokuma Cafe','Azumanga Daioh','Doraemon','Atashin’chi','Sazae-san','My Neighbor Totoro','Ponyo','Kiki’s Delivery Service','Hamtaro','Hello Kitty and Friends','Rilakkuma and Kaoru','Mofy']);
const animeRows=animeData.filter(entry=>entry.video?.kind==='slow-japanese').map(entry=>[entry.name,entry.video?.thumb||null,entry.video?.id||null,tx('Slow Japanese Café · listening video','Slow Japanese Café · tinglab tushunish','Slow Japanese Café · аудирование'),true]);
function makePlayer(title,video){
 const overlay=h('div',{class:'player-overlay',role:'dialog','aria-modal':'true'});
 const close=h('button',{class:'btn player-close',type:'button'},tx('Close','Yopish','Закрыть'));
 close.addEventListener('click',()=>overlay.remove());
 overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});
 const frame=h('div',{class:'player-frame'});
 frame.append(h('iframe',{src:'https://www.youtube.com/embed/'+video+'?autoplay=1&rel=0',title:title+' YouTube player',allow:'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin'}));
 const direct=h('a',{class:'btn player-direct',href:'https://www.youtube.com/watch?v='+video,target:'_blank',rel:'noopener noreferrer'},tx('If the player does not load, open on YouTube ↗','Pleyer ochilmasa, YouTube’da oching ↗','Если плеер не загрузился, открыть на YouTube ↗'));
 overlay.append(close,frame,direct);document.body.append(overlay);
}
const A={render(host){
 const header=h('header',{class:'head'},
  h('h1',null,tx('Slow Japanese Café · N5 listening','Slow Japanese Café · N5 tinglab tushunish','Slow Japanese Café · аудирование N5')) ,
  h('p',{class:'lead'},tx('Real slow-Japanese dialogue and listening videos from the channel you shared—not anime trailers. Topics include daily routines, travel, and beginner conversations. Open in the player or on YouTube.','Siz yuborgan kanaldan sekin yaponcha dialog va tinglab tushunish videolari — anime treylerlari emas. Mavzular: kundalik ishlar, sayohat va boshlang‘ich suhbatlar. Pleyerda yoki YouTube’da oching.','Настоящие видео с медленной японской речью и диалогами с указанного вами канала — не трейлеры. Темы: повседневные дела, поездки и разговоры для начинающих. Можно открыть здесь или на YouTube.')));
 const grid=h('div',{class:'anime-grid'});
 animeRows.forEach(([title,cover,video,videoTitle,easy])=>{
  const card=h('article',{class:'anime-card panel'});
  if(cover)card.append(h('img',{class:'anime-cover',src:cover,alt:title+' · YouTube trailer thumbnail',loading:'lazy'}));
  else card.append(h('div',{class:'anime-cover anime-cover-fallback'},h('span',{lang:'ja'},title)));
  const body=h('div',{class:'anime-card-body'});
  body.append(h('span',{class:'topic-no'},tx('Beginner listening · N5–N4','Boshlang‘ich tinglash · N5–N4','Аудирование для начинающих · N5–N4')),h('h2',null,title),h('p',{class:'muted'},videoTitle));
  const button=video?U.btn(tx('▶ Play listening video','▶ Tinglash videosini ko‘rish','▶ Смотреть видео для аудирования'),{class:'btn primary',on:{click:()=>makePlayer(title,video)}}):h('span',{class:'muted'},tx('No verified YouTube player','Tasdiqlangan YouTube video yo‘q','Проверенного ролика YouTube нет'));
  body.append(button);card.append(body);grid.append(card);
 });
 host.append(header,grid);
},crumbs(){return [['navAnime']];}};
window.N5AnimeView=A;
})();
