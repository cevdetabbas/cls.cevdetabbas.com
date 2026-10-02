'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const entries = [
  [2026,7,'🏡','A place for everyone','Our first steps toward a classroom where everyone feels welcome, heard, and ready to grow.','How can you help a classmate feel welcome in technology class?',
   ["I was nervous to use the computer. My partner showed me where to click.","I waited for my turn with the mouse. I really wanted to try it!","We both drew a face on the screen. Mine had a big smile.","I put my headphones back carefully. I felt helpful.","Moving the mouse was tricky. I got better after trying again.","My friend could not find the button. I pointed instead of grabbing the mouse."]],
  [2026,8,'🎨','Every feeling belongs','A colorful collection of feelings, promises, and small discoveries.','How can you use one ROAR value while learning on a computer?',
   ["I felt happy when I finished my picture on the computer.","I was shy to show my drawing. My partner liked the colors.","We picked different shapes for our pictures. Both looked cool.","I clicked the wrong color. I felt upset, but I changed it.","I waited while my partner typed. Then it was my turn.","My feeling was yellow because I learned how to draw a star on the screen."]],
  [2026,9,'🍂','Brave enough to try again','A fall reflection board about resilience and finding a helpful next step.','What can you try when typing, clicking, or drawing feels tricky?',
   ["I could not log in at first. I asked my teacher for help.","I typed the wrong letter. I used backspace and tried again.","The mouse would not go where I wanted. I slowed down.","I felt stuck on the activity. One hint helped me start.","My partner showed me how to drag the shape. Then I tried it myself.","I typed a little more today. I felt proud even though I was slow."]],
  [2026,10,'🍁','Kindness worth noticing','Small acts of respect can make a classroom feel more welcoming.','How can you be kind while taking turns on a computer?',
   ["My friend helped me find the space bar. I said thank you.","I felt included when my partner asked which picture I liked.","I listened to my partner’s idea for our computer drawing.","We took turns choosing colors. That made it more fun.","I wanted to click for my friend, but I let them try.","I asked my teacher to read the directions with me. I felt better."]],
  [2026,11,'🏮','A little light to carry','Looking back at the habits that help us learn together.','Which helpful technology-class habit do you want to keep practicing?',
   ["I remembered to listen before I started clicking today.","I clicked before my turn. I said sorry and gave the mouse back.","I was proud that I saved my picture with help.","We used my partner’s idea for the background. I liked it.","I felt calm when I took my time typing my name.","I made a mistake in my drawing, but the undo button helped!"]],
  [2027,0,'🌱','Fresh starts, small steps','A new beginning is a chance to practice accountability with kindness.','What is one small goal you can try in technology class?',
   ["My goal was to type my name carefully. I checked each letter.","I felt happy when I remembered where the space bar was.","I put my headphones away before I left my seat.","I forgot to save. My teacher helped me do it before I closed my picture.","I did not know the first step. I asked instead of clicking everywhere.","I tried to sit ready and listen. I remembered more of the directions."]],
  [2027,1,'💌','Make room for another idea','Practicing open-mindedness through listening and curiosity.','How can you listen to a partner’s idea for a computer picture?',
   ["My partner used shapes to make a robot. I wanted to try that too.","I asked why my friend picked that color. It was their favorite!","Our computer pictures looked different. I liked looking at both.","My partner listened while I explained my drawing. I felt happy.","I tried a different tool after my friend showed me what it did.","We took turns adding shapes. Our silly animal had six legs!"]],
  [2027,2,'🌦️','Feelings change, kindness stays','Notice your inside weather and choose a caring response.','What can you do when a computer activity makes you feel frustrated?',
   ["I felt mad when my picture changed. I stopped and asked for help.","I told my partner I was not finished with my turn yet.","I felt calmer after my teacher helped me find my work.","The typing activity felt hard at first. Finding one key made me smile.","I did not know what a pop-up meant. I asked my teacher before clicking it.","I wanted to grab the mouse, but I asked for a turn instead."]],
  [2027,3,'🌷','Look how we are growing','Celebrate effort, responsibility, and learning at your own pace.','What can you do on a computer now that was tricky before?',
   ["Dragging shapes used to be hard. Today I put one right where I wanted.","I finished my part of our computer picture. I felt proud.","My friend typed faster. I kept working on my own letters.","I showed my drawing even though one part was not finished.","My partner showed me a new way to make a tree with shapes.","I told my friend I liked their robot. They showed me how they made it."]],
  [2027,4,'✨','A pocketful of ROAR','Gather the values and helpful habits you want to take with you.','What did technology class teach you about helping others and trying again?',
   ["I remember helping a friend find a key without typing for them.","I was glad my partner waited while I learned to use the mouse.","I clicked the wrong things sometimes. Now I know I can ask for help.","We had different ideas and made one funny picture together.","At first I was scared to use the computer. Now I want to show my work.","Next year I want to learn more on the computer and keep trying when it is hard."]]
 ];
 // Fictional initials identify modeled voices, not actual students.
 const sampleInitials=['A.M.','J.R.','S.K.','L.T.','M.C.','E.B.'];
 const values=[['R','Respect','I will listen and help others.'],['O','Open-Mindedness','I will make room for different ideas.'],['A','Accountability','I will own my choices and learning.'],['R','Resilience','I will learn from mistakes and try again.']];
 const dateKey = date => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
 const opening = e => `${e[0]}-${String(e[1]+1).padStart(2,'0')}-01`;
 const available = (e,date=new Date()) => opening(e)<=dateKey(date);
 const monthLabel = e => new Date(e[0],e[1],1).toLocaleString('en-US',{month:'long'});
 let selected=Math.max(0,entries.findLastIndex(e=>available(e))), lastDate=dateKey(new Date());
 function element(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;}
 values.forEach(([letter,name,promise])=>{const tile=element('section','value-tile');tile.append(element('strong','',letter),element('b','',name),element('p','',promise));$('value-strip').append(tile);});
 function renderMonths(){const nav=$('gallery-months');nav.replaceChildren();entries.forEach((e,i)=>{const button=element('button','month-item');button.type='button';button.disabled=!available(e);button.setAttribute('aria-current',String(selected===i));const info=element('span');info.append(element('b','',monthLabel(e)),element('small','',button.disabled?`Opens ${monthLabel(e).slice(0,3)} 1, ${e[0]}`:(i===selected?'Viewing sample':`${e[0]} · Available`)));button.append(element('span','month-icon',e[2]),info);button.addEventListener('click',()=>{if(!available(e))return;selected=i;renderBoard();renderMonths();});nav.append(button);});
   // Keep the original activity picker consistent with the August–May school year.
   for(const option of $('month').options){const entry=entries.find(e=>e[1]===Number(option.value));option.disabled=!entry||!available(entry);option.hidden=!entry;}
 }
 function renderBoard(){const e=entries[selected];$('gallery-date').textContent=`${monthLabel(e)} ${e[0]} · ROAR / EWB`;$('gallery-title').textContent=e[3];$('gallery-summary').textContent=e[4];$('poster-subtitle').textContent=`${monthLabel(e)} ${e[0]} • Filled-in example board`;$('gallery-question').textContent=e[5];$('gallery-exit').textContent='Example: '+e[6][0]+' What feeling would you name, and what helped you?';$('reflection-wall').replaceChildren();e[6].forEach((note,i)=>{const slip=element('section','reflection-slip');slip.append(element('p','',note),element('span','',`— ${sampleInitials[i]}`));$('reflection-wall').append(slip);});}
 $('use-activity').addEventListener('click',()=>{if(!available(entries[selected]))return;const target=entries[selected][1];if(Number($('month').value)!==target){$('month').value=target;$('month').dispatchEvent(new Event('change'));if(Number($('month').value)!==target)return;}$('roar-gallery').hidden=true;$('interactive-roar').hidden=false;window.scrollTo(0,0);});
 $('return-gallery').addEventListener('click',()=>{$('interactive-roar').hidden=true;$('roar-gallery').hidden=false;renderMonths();window.scrollTo(0,0);});
 $('print-sample').addEventListener('click',()=>{document.body.classList.add('gallery-print');window.print();document.body.classList.remove('gallery-print');});
 window.addEventListener('afterprint',()=>document.body.classList.remove('gallery-print'));
 window.addEventListener('beforeprint',()=>document.body.classList.toggle('gallery-print',!$('roar-gallery').hidden));
 setInterval(()=>{const today=dateKey(new Date());if(today!==lastDate){lastDate=today;renderMonths();}},30000);
 renderMonths();renderBoard();
})();
