'use client';
import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
const links = [['Soluções', '#solucoes'], ['Como trabalhamos', '#processo'], ['Nossos produtos', '#produtos'], ['Sobre nós', '#sobre']];
export default function Header() {
  const [open, setOpen] = useState(false);
  return <header className="header"><div className="container header-inner">
    <a href="#inicio" aria-label="Lugara Tech — início" className="brand"><img src="/logo.png" alt="Lugara Tech" width="220" height="46" /></a>
    <button className="menu-toggle" aria-expanded={open} aria-controls="navigation" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav id="navigation" aria-label="Navegação principal" className={open ? 'navigation open' : 'navigation'} onKeyDown={e => { if(e.key === 'Escape') setOpen(false); }}>
      {links.map(([title, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{title}</a>)}
      <a className="button button-small" href="#contato" onClick={() => setOpen(false)}>Vamos conversar <ArrowUpRight size={16} /></a>
    </nav>
  </div></header>;
}
