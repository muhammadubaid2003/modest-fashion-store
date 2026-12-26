'use client';
import { useEffect, useState } from 'react';

const WA = 'https://wa.me/923304099218';
const series = [
  { name: 'Saudi Georgette Series', fabric: 'Chiffon Georgette', img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80' },
  { name: 'Organic Modal Series', fabric: 'Organic Modal', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80' },
  { name: 'Silk Series', fabric: 'Silk', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80' },
];
const deals = [
  ['Wow Deal', 'Rs 600', '1 Hijab + 1 Niqab + 1 Ball Pin packet + 1 Scrunchie'],
  ['Starter Deal', 'Rs 999', 'Starter hijab set'],
  ['December Deal', 'Rs 1,199', 'December hijab set'],
  ['Teen Deal', 'Rs 1,499', 'Teen hijab set'],
  ['Family Set', 'Rs 1,999', 'Family hijab set'],
  ['5 Hijab + 5 Niqab', 'Rs 2,000', '5 Hijabs + 5 Niqabs'],
  ['3 Hijab + 3 Niqab + 2 Scrunchie', 'Rs 1,600', '3 Hijabs + 3 Niqabs + 2 Scrunchies'],
];
const prices = [
  ['Single Hijab (Chiffon Georgette)', 'Rs 400'],
  ['Leopard Hijab (Leopard Monochrome Fabric)', 'Rs 600'],
  ['Printed Hijab', 'Rs 699'],
  ['Hijab Cap', 'Rs 150'],
  ['Turkish Pin', 'Rs 100'],
  ['Magnet Pin', 'Rs 350'],
  ['Ball Pins', 'Golden / Black / Multi'],
];

export function ScratchPopup() {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOpen(true), 600); return () => clearTimeout(t); }, []);
  if (!open) return null;
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.55)',zIndex:9999,display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'#fffaf5',borderRadius:20,padding:28,maxWidth:360,width:'100%',textAlign:'center',position:'relative'}}>
        <button aria-label='Close' onClick={() => setOpen(false)} style={{position:'absolute',right:14,top:10,fontSize:22}}>×</button>
        <h2 style={{fontSize:26,margin:'0 0 8px'}}>Scratch &amp; Save 10%</h2>
        <p>Tap the card to reveal your code.</p>
        <button onClick={() => setRevealed(true)} style={{width:'100%',padding:'28px 12px',borderRadius:14,border:'2px dashed #b76e79',background:revealed?'#fff':'linear-gradient(135deg,#d8a7b1,#b76e79)',color:revealed?'#7a2e3a':'#fff',fontSize:24,fontWeight:700,letterSpacing:2}}>{revealed ? 'WELCOME10' : 'SCRATCH HERE'}</button>
        {revealed && <p style={{marginTop:14}}>Use code <b>WELCOME10</b> for 10% off. Order on WhatsApp: 0330 4099218</p>}
      </div>
    </div>
  );
}

export function LoyaltyDots() {
  return (
    <div style={{textAlign:'center',padding:'18px 12px'}}>
      <div aria-label='Loyalty progress' style={{display:'flex',gap:10,justifyContent:'center',marginBottom:8}}>{[1,2,3].map(i => <span key={i} style={{width:18,height:18,borderRadius:'50%',border:'2px solid #b76e79',display:'inline-block'}} />)}</div>
      <p style={{margin:0}}>Complete 3 orders — get a special gift on your 4th order.</p>
    </div>
  );
}

export default function LaunchSections() {
  return (
    <section style={{maxWidth:1200,margin:'0 auto',padding:'48px 20px'}}>
      <h2 style={{textAlign:'center',fontSize:34}}>Hijab Series</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:20}}>
        {series.map(s => (
          <article key={s.name} style={{border:'1px solid #ead9dc',borderRadius:16,overflow:'hidden',background:'#fff'}}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.img} alt={s.name} style={{width:'100%',height:300,objectFit:'cover'}} />
            <div style={{padding:16}}><h3 style={{margin:'0 0 6px'}}>{s.name}</h3><p style={{margin:0}}>{s.fabric}</p></div>
          </article>
        ))}
      </div>
      <p style={{textAlign:'center',marginTop:18}}>Normal hijab fabric: Chiffon Georgette · Leopard: Leopard Monochrome Fabric</p>
      <h2 style={{textAlign:'center',fontSize:34,marginTop:48}}>Deals</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:16}}>
        {deals.map(([name,price,desc]) => (
          <article key={name} style={{border:'1px solid #ead9dc',borderRadius:16,padding:18,background:'#fffaf5'}}>
            <h3 style={{margin:'0 0 6px'}}>{name}</h3><p style={{margin:'0 0 6px'}}>{desc}</p>
            <p style={{fontSize:22,fontWeight:700,margin:'0 0 12px'}}>{price}</p>
            <a href={WA + '?text=' + encodeURIComponent('I want to order: ' + name + ' (' + price + ')')} target='_blank' rel='noreferrer'>Order on WhatsApp</a>
          </article>
        ))}
      </div>
      <h2 style={{textAlign:'center',fontSize:30,marginTop:44}}>Price List</h2>
      <ul style={{maxWidth:640,margin:'0 auto',listStyle:'none',padding:0}}>
        {prices.map(([name,price]) => <li key={name} style={{display:'flex',justifyContent:'space-between',gap:16,padding:'10px 4px',borderBottom:'1px solid #ead9dc'}}><span>{name}</span><b>{price}</b></li>)}
      </ul>
      <p style={{textAlign:'center',marginTop:24}}>WhatsApp: <a href={WA}>0330 4099218</a> · Instagram: <a href='https://instagram.com/hijab_un_nisa678' target='_blank' rel='noreferrer'>@hijab_un_nisa678</a></p>
    </section>
  );
}
