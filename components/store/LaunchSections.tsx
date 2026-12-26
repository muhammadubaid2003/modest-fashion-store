'use client';
import { useEffect, useState } from 'react';

const WA = 'https://wa.me/923304099218';
const deals = [
  ['Wow Deal', 'Rs 600', '1 Hijab + 1 Niqab + 1 Ball Pin packet + 1 Scrunchie'],
  ['Starter Deal', 'Rs 999', 'Starter hijab set'],
  ['December Deal', 'Rs 1,199', 'December hijab set'],
  ['Teen Deal', 'Rs 1,499', 'Teen hijab set'],
  ['Family Set', 'Rs 1,999', 'Family hijab set'],
  ['5 Hijab + 5 Niqab', 'Rs 2,000', '5 Hijabs + 5 Niqabs'],
  ['3 Hijab + 3 Niqab + 2 Scrunchie', 'Rs 1,600', '3 Hijabs + 3 Niqabs + 2 Scrunchies'],['Birthday Deal', 'Rs 1,999', '3 Hijab + 3 Niqab + 1 Cap + 1 Turkish Pin + 2 Scrunchie'],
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
const img = (color: string) => `/products/Change_scarf_color_to_${color}_202608081505.jpeg`;
const card = {border:'1px solid #ead9dc',borderRadius:16,overflow:'hidden',background:'#fff',scrollMarginTop:130} as const;
const grid = {display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:20} as const;
const order = (name: string, price?: string) => WA + '?text=' + encodeURIComponent('I want to order: ' + name + (price ? ' (' + price + ')' : ''));

function CollectionCard({href,title,desc,image,price}:{href:string;title:string;desc:string;image:string;price?:string}) {
  return <a href={href} style={{...card,display:'block',height:'100%',boxSizing:'border-box',textDecoration:'none',color:'inherit'}}>{/* eslint-disable-next-line @next/next/no-img-element */}<img className='hun-cover-img' src={image} alt={title} style={{width:'100%',objectFit:'cover',display:'block'}} /><div style={{padding:14}}><h3 style={{margin:'0 0 6px',fontSize:'clamp(17px,4.5vw,24px)',lineHeight:1.2}}>{title}</h3><p style={{margin:0,fontSize:'clamp(14px,3.8vw,17px)'}}>{desc}</p>{price && <p style={{fontSize:20,fontWeight:700,margin:'8px 0 0'}}>{price}</p>}</div></a>;
}
function ItemCard({id,title,desc,image,price}:{id:string;title:string;desc:string;image?:string;price?:string}) {
  return <article id={id} style={card}>{image && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={image} alt={title} style={{width:'100%',height:280,objectFit:'cover',display:'block'}} /></>}<div style={{padding:16}}><h4 style={{margin:'0 0 6px',fontSize:22}}>{title}</h4><p style={{margin:'0 0 8px'}}>{desc}</p>{price && <p style={{fontSize:22,fontWeight:700,margin:'0 0 12px'}}>{price}</p>}<a href={order(title,price)} target='_blank' rel='noreferrer'>Order on WhatsApp</a></div></article>;
}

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
    <section id='our-collection' style={{maxWidth:1200,margin:'0 auto',padding:'64px 16px 48px',scrollMarginTop:120}}>
      <style>{`.hun-collection-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:stretch}.hun-trending-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:stretch}.hun-cover-img{aspect-ratio:1/1}@media(min-width:900px){.hun-collection-grid{gap:22px}.hun-trending-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.hun-cover-img{aspect-ratio:16/9}}`}</style>
      <h2 style={{textAlign:'center',fontSize:'clamp(42px,9vw,68px)',lineHeight:1.1,letterSpacing:1,margin:'0 0 40px',padding:'12px 0'}}>Our Collection</h2>
      <div className='hun-collection-grid'>
        <CollectionCard href='#chiffon-georgette' title='Georgette Chiffon Hijab' desc='25 Colours' image={img('pink')} />
        <CollectionCard href='#printed-hijab' title='Printed' desc='8 Products' image={img('lavender')} />
        <CollectionCard href='#leopard-hijab' title='Leopard Print' desc='6 Products' image={img('tan')} />
        <CollectionCard href='#deals' title='Bundles' desc={`${deals.length} Products`} image={img('mauve')} />
        <CollectionCard href='#pin-collection' title='Pin Collection' desc='4 Products' image={img('camel')} />
        <CollectionCard href='#accessories' title='Accessories' desc='4 Products' image={img('olive')} />
        <CollectionCard href='#hijab-niqab-set' title='Hijab Niqab Set' desc={`${deals.length} Sets`} image={img('pink')} />
        <CollectionCard href='#niqab' title='Niqab' desc='1 Product' image={img('camel')} />
        <CollectionCard href='#caps' title='Caps' desc='1 Product' image={img('olive')} />
        <CollectionCard href='#premium-chiffon' title='Premium Chiffon' desc='1 Product' image={img('mauve')} />
        <CollectionCard href='#saudi-georgette-series' title='Saudi Georgette' desc='1 Product' image={img('camel')} />
        <CollectionCard href='#organic-modal-series' title='Organic Modal' desc='1 Product' image={img('pink')} />
        <CollectionCard href='#silk-series' title='Silk Series' desc='1 Product' image={img('lavender')} />
      </div>

      <section id='trending' style={{marginTop:72,scrollMarginTop:120}}>
        <h2 style={{textAlign:'center',fontSize:'clamp(36px,8vw,56px)',lineHeight:1.1,letterSpacing:1,margin:'0 0 36px',padding:'8px 0'}}>Trending</h2>
        <div className='hun-trending-grid'>
          <CollectionCard href='#chiffon-georgette' title='Chiffon Georgette' desc='Single Hijab' image={img('pink')} price='Rs 400' />
          <CollectionCard href='#leopard-hijab' title='Leopard Hijab' desc='Leopard Monochrome Fabric' image={img('tan')} price='Rs 600' />
          <CollectionCard href='#printed-hijab' title='Printed Hijab' desc='Printed hijab collection' image={img('lavender')} price='Rs 699' />
          <CollectionCard href='#magnet-pin' title='Magnet Pin' desc='Magnetic hijab pin accessory' image={img('camel')} price='Rs 350' />
          <CollectionCard href='#hijab-cap' title='Hijab Cap' desc='Hijab cap / undercap' image={img('olive')} price='Rs 150' />
          <CollectionCard href='#deals' title='Wow Deal' desc='1 Hijab + 1 Niqab + 1 Ball Pin packet + 1 Scrunchie' image={img('mauve')} price='Rs 600' />
        </div>
      </section>

      <section id='hijab' style={{marginTop:56,scrollMarginTop:120}}>
        <h3 style={{textAlign:'center',fontSize:30}}>Hijab</h3>
        <div id='chiffon-hijab' style={{marginTop:36,scrollMarginTop:120}}>
          <h4 style={{textAlign:'center',fontSize:26}}>Chiffon Hijab</h4>
          <div style={grid}>
            <ItemCard id='premium-chiffon' title='Premium Chiffon' desc='Premium Chiffon portion of the Chiffon Hijab collection.' image={img('mauve')} />
            <ItemCard id='chiffon-georgette' title='Chiffon Georgette' desc='Single Hijab (Chiffon Georgette). Normal hijab fabric: Chiffon Georgette.' image={img('pink')} price='Rs 400' />
          </div>
        </div>
        <div style={{...grid,marginTop:20}}>
          <ItemCard id='leopard-hijab' title='Leopard Hijab' desc='Leopard: Leopard Monochrome Fabric.' image={img('tan')} price='Rs 600' />
          <ItemCard id='printed-hijab' title='Printed Hijab' desc='Printed hijab collection.' image={img('lavender')} price='Rs 699' />
        </div>
      </section>

      <section id='hijab-series' style={{marginTop:56,scrollMarginTop:120}}><h3 style={{textAlign:'center',fontSize:30}}>Saudi Georgette, Organic Modal &amp; Silk Series</h3><div style={grid}><ItemCard id='saudi-georgette-series' title='Saudi Georgette Series' desc='Saudi Georgette hijab series.' image={img('camel')} /><ItemCard id='organic-modal-series' title='Organic Modal Series' desc='Organic Modal hijab series.' image={img('pink')} /><ItemCard id='silk-series' title='Silk Series' desc='Silk hijab series.' image={img('lavender')} /></div></section><section id='niqab' style={{marginTop:56,scrollMarginTop:120}}>
        <h3 style={{textAlign:'center',fontSize:30}}>Niqab</h3>
        <div style={grid}>
          <ItemCard id='niqab-collection' title='Niqab' desc='Modest niqab collection.' image={img('camel')} />
        </div>
        <p style={{textAlign:'center',marginTop:16}}><a href='/collections/niqabs'>Shop Niqabs</a></p>
      </section>

      <section id='accessories' style={{marginTop:56,scrollMarginTop:120}}>
        <h3 style={{textAlign:'center',fontSize:30}}>Accessories</h3>
        <div id='pin-collection' style={{...grid,scrollMarginTop:130}}>
          <ItemCard id='turkish-pin' title='Turkish Pin' desc='Hijab pin accessory.' price='Rs 100' />
          <ItemCard id='magnet-pin' title='Magnet Pin' desc='Magnetic hijab pin accessory.' price='Rs 350' />
          <ItemCard id='ball-pins' title='Ball Pins' desc='Golden / Black / Multi' />
          <ItemCard id='round-pin-wheel' title='Round Pin / Pin Wheel' desc='Round pin wheel accessory.' />
        </div>
      </section>

      <section id='caps' style={{marginTop:56,scrollMarginTop:120}}>
        <h3 style={{textAlign:'center',fontSize:30}}>Caps</h3>
        <div style={grid}>
          <ItemCard id='hijab-cap' title='Hijab Cap' desc='Hijab cap / undercap.' image={img('olive')} price='Rs 150' />
        </div>
      </section>

      <div id='hijab-niqab-set' style={{scrollMarginTop:120}}>
      <h2 id='deals' style={{textAlign:'center',fontSize:34,marginTop:48,scrollMarginTop:120}}>Deals</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:16}}>
        {deals.map(([name,price,desc]) => (
          <article key={name} style={{border:'1px solid #ead9dc',borderRadius:16,padding:18,background:'#fffaf5'}}>
            <h3 style={{margin:'0 0 6px'}}>{name}</h3><p style={{margin:'0 0 6px'}}>{desc}</p>
            <p style={{fontSize:22,fontWeight:700,margin:'0 0 12px'}}>{price}</p>
            <a href={WA + '?text=' + encodeURIComponent('I want to order: ' + name + (name === 'Birthday Deal' ? ' (' + desc + ')' : '') + ' (' + price + ')')} target='_blank' rel='noreferrer'>Order on WhatsApp</a>
          </article>
        ))}
      </div>
      </div>
      <h2 style={{textAlign:'center',fontSize:30,marginTop:44}}>Price List</h2>
      <ul style={{maxWidth:640,margin:'0 auto',listStyle:'none',padding:0}}>
        {prices.map(([name,price]) => <li key={name} style={{display:'flex',justifyContent:'space-between',gap:16,padding:'10px 4px',borderBottom:'1px solid #ead9dc'}}><span>{name}</span><b>{price}</b></li>)}
      </ul>
      <p style={{textAlign:'center',marginTop:24}}>WhatsApp: <a href={WA}>0330 4099218</a> · Instagram: <a href='https://instagram.com/hijab_un_nisa678' target='_blank' rel='noreferrer'>@hijab_un_nisa678</a></p>
    </section>
  );
}
