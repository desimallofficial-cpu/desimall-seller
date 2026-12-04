(()=> {
let rows=[], observer;
const $=id=>document.getElementById(id);
const avg=a=>a.length?`${(a.reduce((s,r)=>s+Number(r.rating),0)/a.length).toFixed(1)} ★ · ${a.length} loaded review(s)`:'No published ratings yet';
function paint(){
 if($('dmStoreRating')) $('dmStoreRating').textContent=avg(rows.filter(r=>r.target_type==='seller'));
 const list=$('dmReviewList');
 if(list){
  list.replaceChildren();
  const filtered=rows.filter(r=>$('dmReviewFilter').value==='all'||r.target_type===$('dmReviewFilter').value);
  for(const r of filtered){
   const card=document.createElement('article');card.style.cssText='padding:16px 0;border-bottom:1px solid #34445a';
   for(const [tag,value] of [['h3',`${r.target_type==='seller'?'Store':'Product'} · ${r.rating}/5 ★`],['p',r.review_text||'Rating only'],['small',new Date(r.created_at).toLocaleDateString('en-IN')],['p',r.seller_reply?'Seller reply: '+r.seller_reply:''],['small',r.target_type==='product'?'Product ID: '+r.target_id:'']]){
    const el=document.createElement(tag);el.textContent=value;card.append(el);
   }list.append(card);
  }
  if(!filtered.length)list.textContent='No published reviews.';
 }
 document.querySelectorAll('.product-cell .muted').forEach(el=>{
  const id=el.textContent.split('•')[0].trim();
  if(!/^[a-f0-9-]{36}$/i.test(id))return;
  const a=rows.filter(r=>r.target_type==='product'&&r.target_id===id);
  let badge=el.parentElement.querySelector('.dm-product-rating');
  if(!badge){badge=document.createElement('div');badge.className='dm-product-rating';badge.style.color='#f5b84b';el.after(badge);}
  const value=avg(a);if(badge.textContent!==value)badge.textContent=value;
 });
}
async function load(){
 try{
  const r=await DesiMallAPI._roleRest('seller','/api/v1/seller/reviews');
  if(!r.success||!Array.isArray(r.reviews))throw Error('Invalid review response');
  rows=r.reviews.filter(x=>['marketplace','tez','try_on'].includes(x.module)&&['seller','product'].includes(x.target_type)&&Number(x.rating)>=1&&Number(x.rating)<=5);
  if($('dmReviewStatus'))$('dmReviewStatus').textContent=`${rows.length} published reviews loaded (API limit: latest 100 across modules).`;
  paint();
  if(location.pathname.endsWith('/products.html')&&!observer){observer=new MutationObserver(()=>paint());observer.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});}
 }catch(e){for(const id of ['dmReviewStatus','dmStoreRating'])if($(id))$(id).textContent='Unable to load reviews: '+e.message;console.warn('Seller reviews',e);}
}
document.addEventListener('DOMContentLoaded',()=>{if($('dmReviewRefresh'))$('dmReviewRefresh').onclick=load;if($('dmReviewFilter'))$('dmReviewFilter').onchange=paint;load();});
})();
