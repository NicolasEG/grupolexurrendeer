'use strict';
const products=[
...['H17','H21','H25','H30'].map((x,i)=>['Hormigón '+x,'Hormigón','m³',16+i,'Hormigón elaborado Lexur Mix. Indicá el volumen y consultá entrega programada, bomba pluma o de arrastre.']),
['Cemento Holcim Fuerte','Cementos y cal','bolsa',1,'Línea ECOPlanet. Consultá precio por cantidad para retiro en el local.'],
['Cemento Loma Negra','Cementos y cal','bolsa',2,'Presentación de 25 kg. Consultá condiciones por compra de diez bolsas.'],
['Cal','Cementos y cal','bolsa',3,'Indicá cuántas bolsas necesitás para consultar presentación y disponibilidad.'],
['Fanelli del 12','Ladrillos','lote',4,'Ladrillo cerámico de ocho huecos. Presentación publicada por 1.000 unidades.'],
['Ladrillos por pallet','Ladrillos','pallet',5,'Pallet cerrado de 144 unidades. Consultá medida y disponibilidad.'],
['Pallet de ladrillo del 12','Ladrillos','pallet',5,'Ladrillos cerámicos del 12 por pallet. Consultá cantidad de piezas y entrega.'],
['Arena','Áridos','m³',6,'Indicá el volumen aproximado y la localidad de descarga.'],
['Piedra','Áridos','m³',7,'Consultá granulometría y disponibilidad para tu obra.'],
['Tierra tosca','Áridos','m³',8,'Pedí cotización por volumen y coordiná la descarga.'],
['Escombro','Áridos','m³',9,'Consultá disponibilidad de material y condiciones de entrega.'],
['Caños de hormigón','Estructuras','unidad',10,'Indicá el diámetro y la cantidad que necesitás.'],
['Viguetas','Estructuras','unidad',11,'Agregá el largo requerido en las observaciones del pedido.'],
['Mallas','Estructuras','unidad',12,'Especificá medidas y diámetro del hierro al solicitar presupuesto.'],
['Varillas de hierro','Estructuras','unidad',13,'Indicá diámetro, largo y cantidad para cotizar.'],
['Ladrillos de telgopor','Estructuras','unidad',14,'Piezas de poliestireno para losa. Consultá medidas disponibles.'],
['Aditivos','Complementos','unidad',15,'Indicá el tipo de aditivo y la presentación que buscás.']
];
const $=s=>document.querySelector(s), grid=$('#grid'),category=$('#category'),cart=$('#cart'),detail=$('#detail'),form=$('#order');
const img=p=>'assets/material-'+p[3]+'.jpg';
const step=i=>products[i][2]==='m³'?.1:1;
const valid=(i,n)=>products[i]&&Number.isFinite(n)&&n>0&&n<=99999&&Math.abs(n/step(i)-Math.round(n/step(i)))<.00001;
let basket={},limit=8,timer;
try{const saved=JSON.parse(localStorage.getItem('lexur-cart-v1')||'{}');for(const [i,n] of Object.entries(saved))if(/^\d+$/.test(i)&&valid(i,n))basket[i]=n}catch{}
function save(){try{localStorage.setItem('lexur-cart-v1',JSON.stringify(basket))}catch{}const count=Object.keys(basket).length;$('#count').textContent=count;$('#openCart').hidden=!count}
const observe='IntersectionObserver' in window?new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enter');observe.unobserve(e.target)}})}):null;
for(const c of new Set(products.map(p=>p[1])))category?.add(new Option(c));
function normalize(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function render(){const ids=products.map((p,i)=>i).filter(i=>(category.selectedIndex===0||products[i][1]===category.value)&&normalize(products[i].slice(0,2).join(' ')).includes(normalize($('#search').value.trim())));grid.innerHTML=ids.slice(0,limit).map(i=>{const p=products[i];return `<article class="card"><button class="photo" data-detail="${i}" aria-label="Ver detalles de ${p[0]}"><img src="${img(p)}" alt="${p[0]}" loading="lazy"></button><div class="cardbody"><small>${p[1]}</small><h3>${p[0]}</h3><p>Por ${p[2]}</p><button class="add" data-add="${i}">Agregar al carrito ＋</button></div></article>`}).join('');$('#results').textContent=ids.length?ids.length+' materiales':'Sin coincidencias. Probá con otro nombre o rubro.';$('#more').hidden=ids.length<=limit;grid.querySelectorAll('.card').forEach(el=>observe?.observe(el))}
function add(i){if(!valid(i,(basket[i]||0)+1))return;basket[i]=Math.round(((basket[i]||0)+1)*10)/10;save();$('#toast').textContent=products[i][0]+' agregado';clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',1800)}
document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;if(btn.hasAttribute('data-add')){add(Number(btn.dataset.add));if(detail.open)detail.close()}if(btn.hasAttribute('data-detail')){const i=Number(btn.dataset.detail),p=products[i];$('#productInfo').innerHTML=`<img class="productImg" src="${img(p)}" alt="${p[0]}"><p class="eyeline">${p[1]}</p><h2>${p[0]}</h2><p>${p[4]}</p><p>Unidad de pedido: ${p[2]} · Precio a cotizar</p><button class="cta" data-add="${i}">Agregar al carrito ＋</button>`;detail.showModal()}if(btn.classList.contains('close'))btn.closest('dialog').close();if(btn.hasAttribute('data-remove')){delete basket[btn.dataset.remove];save();renderCart()}});
function renderCart(){const items=Object.entries(basket);$('#lines').innerHTML=items.length?items.map(([i,n])=>`<div class="line"><img class="thumb" src="${img(products[i])}" alt=""><span class="itemname">${products[i][0]}<small>${products[i][2]}</small></span><div class="quantity"><button type="button" data-change="-1" aria-label="Reducir cantidad">−</button><input type="number" form="order" required aria-label="Cantidad de ${products[i][0]}" data-qty="${i}" min="${step(i)}" step="${step(i)}" max="99999" value="${n}"><button type="button" data-change="1" aria-label="Aumentar cantidad">+</button></div><button class="remove" data-remove="${i}" aria-label="Quitar ${products[i][0]}">×</button></div>`).join(''):'<p>Tu carrito está vacío.</p><button class="outline" id="browse">Explorar catálogo</button>';form.hidden=!items.length;$('#cartSummary').textContent=items.length===1?'1 material seleccionado':items.length+' materiales seleccionados';if(!items.length && cart.open)cart.close();if(!items.length)$('#browse').onclick=()=>{cart.close();location.href='index.html#catalogo'}}
$('#lines').oninput=e=>{const i=e.target.dataset.qty;if(i!==undefined&&valid(i,e.target.valueAsNumber)){basket[i]=e.target.valueAsNumber;save()}};
$('#openCart').onclick=()=>{renderCart();cart.showModal()};
form.entrega.onchange=()=>{const delivery=form.entrega.selectedIndex===1;$('#dest').hidden=!delivery;form.direccion.required=delivery};
form.onsubmit=e=>{e.preventDefault();const msg=['Hola, Grupo Lexur. Soy '+form.cliente.value.trim()+'. Quiero cotizar:',...Object.entries(basket).map(([i,n])=>'• '+products[i][0]+' — '+n.toLocaleString('es-AR')+' '+products[i][2]),form.entrega.value,form.entrega.selectedIndex?form.direccion.value:'',form.notas.value].filter(Boolean).join('\n');window.open('https://wa.me/5492216169558?text='+encodeURIComponent(msg),'_blank','noopener')};
if(grid){$('#search').oninput=category.onchange=()=>{limit=8;render()};$('#more').onclick=()=>{limit+=8;render()};render()}save();
document.querySelectorAll('.servicegrid article,.wrap>h2,.closing h2,footer>div').forEach(el=>observe?.observe(el));
const scene=$('.scene');if(scene&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let ticking=false;addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const r=scene.parentElement.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)scene.style.transform='translateY('+Math.max(-52,Math.min(52,(innerHeight/2-r.top-r.height/2)*.14))+'px)';ticking=false})},{passive:true})}

if(location.hash==='#carrito' && Object.keys(basket).length)document.querySelector('#openCart').click();
document.querySelector('#lines').addEventListener('click', event => {
  const button=event.target.closest('[data-change]');
  if(!button)return;
  const input=button.parentElement.querySelector('input');
  const id=input.dataset.qty;
  const next=Math.round((basket[id]+Number(button.dataset.change)*step(id))*10)/10;
  if(valid(id,next)){input.value=next;basket[id]=next;save()}
});
window.addEventListener('pageshow', () => {
  try {
    const stored=JSON.parse(localStorage.getItem('lexur-cart-v1')||'{}');
    basket=Object.fromEntries(Object.entries(stored).filter(([id,value])=>/^\d+$/.test(id)&&valid(id,value)));
    save();
    if(cart.open)renderCart();
  }catch{}
});
