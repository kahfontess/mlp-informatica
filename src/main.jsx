import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, ArrowRight, ArrowDown, Check, ChevronDown, ChevronRight, Menu, X, Layers3, Code2, Network, ShoppingCart, Wallet, Boxes, ReceiptText, ChartNoAxesCombined, BookOpen, Settings2, TrendingUp, Phone, MapPin, MessageCircle, Linkedin, ShieldCheck, CheckCircle2, LoaderCircle, MoveUpRight } from 'lucide-react';
import { company, solutions, modules, questions } from './content';
import './styles.css';

const icons = { layers: Layers3, code: Code2, network: Network, cart: ShoppingCart, wallet: Wallet, boxes: Boxes, receipt: ReceiptText, chart: ChartNoAxesCombined, book: BookOpen, settings: Settings2, trend: TrendingUp };
const Icon = ({ name, ...props }) => { const Component = icons[name] || Layers3; return <Component strokeWidth={1.5} {...props} />; };

function Link({ href, children, onClick, ...props }) {
  const navigate = (event) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target || !href.startsWith('/')) return;
    event.preventDefault();
    const destination = new URL(href, window.location.origin);
    if (destination.pathname === window.location.pathname && destination.hash) {
      document.getElementById(destination.hash.slice(1))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
    history.pushState({}, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  return <a href={href} onClick={navigate} {...props}>{children}</a>;
}

function Logo({ light = false }) {
  return <Link href="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="MLP Informática — página inicial"><img className="logo-image" src="/images/mlp-logo-sharp.png" alt="MLP Informática" width="1816" height="866" /></Link>;
}

function Header({ path }) {
  const [open, setOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => { setOpen(false); setSolutionsOpen(false); }, [path]);
  useEffect(() => {
    const close = (e) => { if (!menuRef.current?.contains(e.target)) setSolutionsOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  return <header className="header"><div className="header-inner wrap"><Logo />
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="main-navigation">{open ? <X /> : <Menu />}</button>
    <nav id="main-navigation" className={open ? 'nav nav-open' : 'nav'} aria-label="Navegação principal">
      <div className="nav-dropdown" ref={menuRef} onKeyDown={e => { if (e.key === 'Escape') { setSolutionsOpen(false); menuRef.current?.querySelector('button')?.focus(); } }}>
        <button aria-expanded={solutionsOpen} aria-controls="solutions-menu" onClick={() => setSolutionsOpen(!solutionsOpen)} className={path.startsWith('/solucoes') ? 'nav-active' : ''}>Soluções <ChevronDown size={14} /></button>
        {solutionsOpen && <div id="solutions-menu" className="dropdown-panel">{solutions.map(s => <Link key={s.slug} href={`/solucoes/${s.slug}`}><Icon name={s.icon} size={22} /><span>{s.shortTitle}<small>{s.label}</small></span><ChevronRight size={16} /></Link>)}</div>}
      </div>
      <Link href="/#expertise">Nossa expertise</Link><Link className={path === '/empresa' ? 'nav-active' : ''} href="/empresa">A MLP</Link><Link href="/#contato">Contato</Link>
      <Link href="/contato" className="button button-small button-dark">Fale com um especialista <ArrowUpRight size={17} /></Link>
    </nav>
  </div></header>;
}

function Eyebrow({ children, light = false }) { return <p className={`eyebrow ${light ? 'eyebrow-light' : ''}`}><span />{children}</p>; }
function ContactLink({ children = 'Vamos conversar', className = 'button button-dark', topic }) { return <Link href={`/contato${topic ? `?interesse=${encodeURIComponent(topic)}` : ''}`} className={className}>{children}<ArrowUpRight size={19} /></Link>; }

function HomeHero() {
  return <section className="hero" aria-labelledby="hero-title"><img className="hero-image" src="/images/hero.jpg" alt="Arquitetura de edifícios corporativos em vidro, vista de baixo para o céu" fetchpriority="high" /><div className="hero-shade" />
    <div className="wrap hero-inner"><div className="hero-content"><Eyebrow light>TECNOLOGIA QUE MOVE NEGÓCIOS</Eyebrow><h1 id="hero-title">Sua próxima fase<br />começa com uma<br /><span>gestão conectada.</span></h1><p>Integramos processos, desenvolvemos soluções e<br className="desktop-break" /> transformamos complexidade em novas possibilidades.</p><div className="hero-actions"><ContactLink className="button button-white">Converse com a MLP</ContactLink><Link href="/#solucoes" className="text-link light-link">Explore nossas soluções <ArrowDown size={17} /></Link></div></div>
      <div className="hero-bottom"><span>ERP &nbsp; / &nbsp; SOFTWARE SOB MEDIDA &nbsp; / &nbsp; OUTSOURCING</span><span className="hero-bottom-note"><span className="status-dot" />Experiência que acompanha a sua evolução.</span></div>
    </div>
    <a href="#solucoes" className="hero-scroll" aria-label="Conheça as soluções"><ArrowDown size={18} /></a>
  </section>;
}

function TrustBar() { return <section className="trust-bar" aria-label="Experiência e clientes"><div className="wrap trust-inner"><div className="trust-years"><strong>30<span>+</span></strong><p>anos de experiência<br />em desenvolvimento</p></div><div className="trust-clients"><p>RELAÇÕES CONSTRUÍDAS COM CONFIANÇA</p><div className="client-logos"><img src="/images/client-produflex.png" alt="Produflex" /><span className="client-wordmark" aria-label="SRK-BI, referência do site original">SRK-BI</span><img src="/images/client-brazinco.png" alt="Brazinco" /></div></div></div></section>; }

function SolutionsSection() {
  return <section className="section solutions-section" id="solucoes"><div className="wrap"><div className="section-heading"><div><Eyebrow>SOLUÇÕES PARA AVANÇAR</Eyebrow><h2>Seu negócio tem potencial.<br /><span>A tecnologia abre caminhos.</span></h2></div><p>Da gestão do dia a dia aos projetos que definem o futuro. Encontre a solução para o próximo passo da sua empresa.</p></div>
    <div className="solutions-grid">{solutions.map((s, i) => <Link href={`/solucoes/${s.slug}`} className={`solution-card ${i === 0 ? 'solution-featured' : ''}`} key={s.slug}>{i === 0 && <img src={s.image} alt="Ambiente de trabalho corporativo integrado e iluminado" loading="lazy" />}<div className="solution-card-top"><Icon name={s.icon} size={31} /><span>{s.number}</span></div><div className="solution-card-body"><p className="card-label">{s.label}</p><h3>{s.shortTitle}</h3><p>{s.description}</p><span className="card-link">Conheça a solução <ArrowUpRight size={20} /></span></div></Link>)}</div>
  </div></section>;
}

function ModulesSection({ standalone = false }) {
  const [selected, setSelected] = useState(0);
  const m = modules[selected];
  const changeWithKey = (event, index) => {
    const keys = { ArrowRight: (index + 1) % modules.length, ArrowLeft: (index + modules.length - 1) % modules.length, Home: 0, End: modules.length - 1 };
    if (keys[event.key] !== undefined) { event.preventDefault(); setSelected(keys[event.key]); document.getElementById(`tab-${modules[keys[event.key]].id}`)?.focus(); }
  };
  return <section className={`module-section section ${standalone ? 'module-standalone' : ''}`} id="modulos"><div className="wrap"><div className="section-heading"><div><Eyebrow light>ERP MLP · CONEXÃO DE PONTA A PONTA</Eyebrow><h2>Menos ilhas de informação.<br /><span>Mais visão do todo.</span></h2></div><p>Uma gestão integrada começa quando todas as áreas falam a mesma língua. Explore os módulos.</p></div>
    <div className="module-tabs" role="tablist" aria-label="Módulos do ERP">{modules.map((item, i) => <button type="button" role="tab" id={`tab-${item.id}`} aria-controls={`panel-${item.id}`} aria-selected={selected === i} tabIndex={selected === i ? 0 : -1} onKeyDown={e => changeWithKey(e, i)} onClick={() => setSelected(i)} key={item.id}><Icon name={item.icon} size={19} />{item.name}</button>)}</div>
    <div className="module-panel" role="tabpanel" id={`panel-${m.id}`} aria-labelledby={`tab-${m.id}`} key={m.id}><div className="module-copy"><span className="module-index">MÓDULO {String(selected + 1).padStart(2, '0')} / 08</span><h3>{m.title}</h3><p>{m.description}</p><ul className="check-list">{m.features.map(f => <li key={f}><Check size={16} />{f}</li>)}</ul><ContactLink className="text-link light-link" topic="ERP · Gestão integrada">Entenda o ERP para sua empresa</ContactLink></div><div className="module-diagram"><div className="diagram-heading"><span className="mini-symbol"><Icon name={m.icon} size={21} /></span><span>{m.name}<small>GESTÃO INTEGRADA MLP</small></span><span className="diagram-status">CONECTADO</span></div><div className="flow">{m.flow.map((step, i) => <React.Fragment key={step}><div className="flow-step"><span>0{i + 1}</span><p>{step}</p><CheckCircle2 size={19} /></div>{i < 2 && <div className="flow-connector"><ArrowDown size={16} /></div>}</React.Fragment>)}</div><div className="diagram-result"><Network size={20} /><p>{m.result}</p></div><p className="diagram-caption">VISÃO CONCEITUAL DO PROCESSO</p></div></div>
  </div></section>;
}

function ExpertiseSection() { return <section className="section expertise-section" id="expertise"><div className="wrap expertise-grid"><div className="expertise-image"><img src="/images/server-racks.png" alt="Racks de servidores com cabeamento organizado e indicadores de operação" loading="lazy" /><div className="image-note"><span>DO PROCESSO AO RESULTADO</span><p>Entender a sua operação<br />faz toda a diferença.</p><ArrowUpRight size={28} /></div></div><div className="expertise-copy"><Eyebrow>COMPLEXIDADE É O NOSSO PONTO DE PARTIDA</Eyebrow><h2>A experiência para entender.<br /><span>A capacidade para resolver.</span></h2><p>Uma boa solução começa com boas perguntas. Há mais de 30 anos, a MLP desenvolve sistemas para empresas de diferentes portes, nacionais e internacionais.</p><p>Combinamos conhecimento de gestão e desenvolvimento para conectar a tecnologia às necessidades reais de cada negócio.</p><div className="expertise-points"><div><Layers3 size={23} /><h3>Visão de negócio</h3><p>O processo orienta a solução.</p></div><div><Network size={23} /><h3>Parceria próxima</h3><p>Do entendimento à manutenção.</p></div></div><Link href="/empresa" className="text-link">Conheça a MLP <ArrowUpRight size={19} /></Link></div></div></section>; }

function MethodSection() { const steps = [['Entender', 'Ouvimos seus desafios e mapeamos o contexto, os processos e as prioridades.'], ['Planejar', 'Definimos o escopo, as etapas e o caminho tecnológico para o seu projeto.'], ['Desenvolver', 'Transformamos os requisitos em soluções, com acompanhamento das entregas.'], ['Evoluir', 'Apoiamos a implantação e a manutenção, olhando para os próximos passos.']]; return <section className="section method-section" id="abordagem"><div className="wrap"><div className="section-heading"><div><Eyebrow>DA CONVERSA À EVOLUÇÃO</Eyebrow><h2>Um caminho claro.<br /><span>Uma parceria em cada etapa.</span></h2></div><ContactLink className="text-link">Conte seu desafio</ContactLink></div><div className="method-grid">{steps.map(([title, text], i) => <article key={title}><div className="step-line"><span>0{i + 1}</span><ArrowRight size={19} /></div><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>; }

function FaqSection() { return <section className="section faq-section"><div className="wrap faq-grid"><div><Eyebrow>ANTES DO PRÓXIMO PASSO</Eyebrow><h2>Boas perguntas.<br /><span>Respostas diretas.</span></h2><p>Seu cenário merece uma conversa.<br />Estamos aqui para entender.</p></div><div className="faq-list">{questions.map(([q, a]) => <details key={q}><summary>{q}<span><ChevronDown size={19} /></span></summary><p>{a}</p></details>)}</div></div></section>; }

function LeadForm({ initialTopic = '' }) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [protocol, setProtocol] = useState('');
  const [topic, setTopic] = useState(initialTopic);
  const submissionId = useRef(crypto.randomUUID());
  const successRef = useRef(null);
  const errorRef = useRef(null);
  useEffect(() => setTopic(initialTopic), [initialTopic]);
  useEffect(() => { if (status === 'success') successRef.current?.focus(); if (status === 'error') errorRef.current?.focus(); }, [status]);
  async function submit(event) {
    event.preventDefault();
    if (status === 'loading') return;
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    payload.consent = payload.consent === 'on';
    payload.submissionId = submissionId.current;
    payload.source = window.location.pathname;
    setStatus('loading'); setError('');
    try {
      const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Não foi possível registrar sua solicitação. Tente novamente.');
      setProtocol(result.protocol); setStatus('success');
    } catch (e) { setError(e.name === 'TimeoutError' ? 'A conexão demorou mais que o esperado. Tente novamente ou fale pelo telefone.' : e.message === 'Failed to fetch' ? 'Não foi possível conectar. Verifique sua conexão e tente novamente.' : e.message); setStatus('error'); }
  }
  if (status === 'success') return <div className="form-success" ref={successRef} tabIndex={-1} role="status"><span><CheckCircle2 size={36} /></span><p className="card-label">PRÓXIMO PASSO REGISTRADO</p><h3>Demonstração<br />registrada.</h3><p>O protocolo de teste foi criado. Nenhuma mensagem foi enviada à equipe da MLP.</p><div className="protocol">Protocolo <strong>{protocol}</strong></div><p>Prefere falar agora? Continue pelo WhatsApp ou ligue para {company.phone}.</p><a href={company.whatsapp} className="button button-dark" target="_blank" rel="noopener noreferrer">Continuar no WhatsApp <MessageCircle size={19} /></a><button className="reset-form" onClick={() => { submissionId.current = crypto.randomUUID(); setStatus('idle'); }}>Enviar outra solicitação</button></div>;
  return <form className="lead-form" onSubmit={submit}><div className="form-intro"><h3>Vamos entender o seu cenário.</h3><p>Conte um pouco sobre sua empresa e o que precisa evoluir.</p><p className="demo-note">Demonstração de portfólio: use apenas dados fictícios. O formulário registra um protocolo de teste e não encaminha mensagens à equipe da MLP.</p></div><div className="form-row"><label>Seu nome <span>*</span><input name="name" autoComplete="name" placeholder="Como podemos chamar você?" required minLength={2} maxLength={100} /></label><label>Empresa <span>*</span><input name="company" autoComplete="organization" placeholder="Nome da sua empresa" required minLength={2} maxLength={150} /></label></div><div className="form-row"><label>E-mail profissional <span>*</span><input type="email" name="email" autoComplete="email" placeholder="voce@empresa.com.br" required maxLength={160} /></label><label>Telefone / WhatsApp <span>*</span><input type="tel" name="phone" autoComplete="tel" placeholder="(11) 99999-9999" required minLength={10} maxLength={22} /></label></div><label>Como podemos ajudar? <span>*</span><span className="select-wrap"><select name="interest" value={topic} onChange={e => setTopic(e.target.value)} required><option value="">Selecione uma solução</option><option>ERP · Gestão integrada</option><option>Software sob medida</option><option>Outsourcing de software</option><option>Quero entender as possibilidades</option></select><ChevronDown size={17} /></span></label><label>Seu desafio <small>(opcional)</small><textarea name="message" rows={3} maxLength={3000} placeholder="O que sua empresa precisa resolver ou melhorar?" /></label><div className="form-trap" aria-hidden="true"><label>Não preencha este campo<input name="website" tabIndex={-1} autoComplete="off" /></label></div><label className="consent"><input type="checkbox" name="consent" required /><span>Autorizo o registro dos dados fictícios desta demonstração e li o <Link href="/privacidade" target="_blank" rel="noopener noreferrer">aviso de privacidade</Link>.</span></label>{status === 'error' && <p className="form-error" ref={errorRef} tabIndex={-1} role="alert">{error}</p>}<button type="submit" className="button button-dark form-submit" disabled={status === 'loading'}>{status === 'loading' ? <>Registrando solicitação <LoaderCircle size={19} className="spin" /></> : <>Solicitar uma conversa <ArrowUpRight size={20} /></>}</button><p className="form-note"><ShieldCheck size={14} /> Os dados de teste ficam no armazenamento privado do projeto.</p></form>;
}

function ContactSection({ standalone = false, topic = '' }) { const Heading = standalone ? 'h1' : 'h2'; return <section className={`section contact-section ${standalone ? 'contact-standalone' : ''}`} id="contato"><div className="wrap contact-grid"><div className="contact-copy"><Eyebrow light>O PRÓXIMO PASSO É UMA CONVERSA</Eyebrow><Heading>O futuro do seu negócio<br />merece uma<br /><span>base mais forte.</span></Heading><p>Vamos entender o seu momento e encontrar o caminho para uma operação mais conectada, eficiente e preparada para crescer.</p><div className="contact-channels"><a href="tel:+551129176801"><Phone size={20} /><span>FALE COM A MLP<strong>{company.phone}</strong></span><ArrowUpRight size={19} /></a><a href={company.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} /><span>WHATSAPP<strong>{company.mobile}</strong></span><ArrowUpRight size={19} /></a><div><MapPin size={20} /><span>SÃO PAULO, SP<strong>Tecnologia próxima do seu negócio.</strong></span></div></div></div><LeadForm initialTopic={topic} /></div></section>; }

function Footer() { return <footer className="footer"><div className="wrap"><div className="footer-top"><div><Logo light /><p>Conectamos tecnologia.<br />Ampliamos possibilidades.</p></div><div className="footer-column"><h3>Soluções</h3>{solutions.map(s => <Link key={s.slug} href={`/solucoes/${s.slug}`}>{s.shortTitle}</Link>)}</div><div className="footer-column"><h3>MLP Informática</h3><Link href="/empresa">Sobre a empresa</Link><Link href="/#abordagem">Nossa abordagem</Link><Link href="/contato">Fale conosco</Link></div><div className="footer-column footer-contact"><h3>Vamos conversar</h3><a href="tel:+551129176801">{company.phone}</a><a href={company.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} /></a><a href={company.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={15} /> Milton Paggiatto · Diretor-presidente <ArrowUpRight size={14} /></a></div></div><p className="portfolio-notice">Projeto de portfólio por Carlos Fontes · demonstração de site institucional. Este endereço não substitui o site oficial da MLP.</p><div className="footer-bottom"><span>© {new Date().getFullYear()} MLP Informática. Todos os direitos reservados.</span><Link href="/privacidade">Privacidade</Link><span>TECNOLOGIA COM VISÃO DE NEGÓCIO.</span></div></div></footer>; }

function SolutionPage({ solution }) { return <><section className="detail-hero"><div className="wrap"><div className="breadcrumb"><Link href="/">Início</Link><ChevronRight size={12} /><Link href="/#solucoes">Soluções</Link><ChevronRight size={12} /><span>{solution.shortTitle}</span></div><div className="detail-hero-grid"><div><Eyebrow light>{solution.eyebrow}</Eyebrow><h1>{solution.headline}</h1><p>{solution.intro}</p><ContactLink className="button button-white" topic={solution.slug === 'erp' ? 'ERP · Gestão integrada' : solution.shortTitle}>Converse sobre esta solução</ContactLink></div><div className="detail-art"><Icon name={solution.icon} size={70} /><span>SOLUÇÃO {solution.number}</span><h2>{solution.shortTitle}</h2><p>TECNOLOGIA + VISÃO DE NEGÓCIO</p></div></div></div></section><section className="section"><div className="wrap"><Eyebrow>DO DESAFIO À POSSIBILIDADE</Eyebrow><h2>O que muda quando<br /><span>a tecnologia faz sentido.</span></h2><div className="feature-columns">{solution.features.map(([title, text], i) => <article key={title}><span className="feature-number">0{i + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div><div className="scope-panel"><div><Eyebrow>O SEU PROJETO COMEÇA AQUI</Eyebrow><h3>Clareza para definir<br />os próximos passos.</h3></div><ul className="check-list">{solution.deliverables.map(d => <li key={d}><Check size={17} />{d}</li>)}</ul></div></div></section>{solution.slug === 'erp' && <ModulesSection standalone />}<MethodSection /><ContactSection topic={solution.slug === 'erp' ? 'ERP · Gestão integrada' : solution.shortTitle} /></>; }

function CompanyPage() { return <><section className="company-hero"><img src="/images/office.jpg" alt="Espaço corporativo com ambientes de trabalho conectados" /><div className="wrap"><Eyebrow light>A MLP INFORMÁTICA</Eyebrow><h1>Experiência que constrói.<br /><span>Parceria que transforma.</span></h1><p>Desenvolvemos tecnologia com um compromisso simples:<br />entender o seu negócio para ajudar a fazê-lo avançar.</p></div></section><TrustBar /><section className="section"><div className="wrap about-grid"><div><Eyebrow>CONHECIMENTO QUE EVOLUI</Eyebrow><h2>Mais de 30 anos.<br /><span>O olhar sempre<br />no próximo passo.</span></h2></div><div><p className="large-copy">A MLP é especializada no desenvolvimento de sistemas ERP e de soluções customizadas para empresas de pequeno e grande porte, nacionais e internacionais.</p><p>Acreditamos que cada negócio tem particularidades que precisam ser compreendidas. Por isso, a tecnologia começa pelo entendimento dos processos, das pessoas e dos objetivos de cada projeto.</p><p>Atuamos em desenvolvimento de software e outsourcing, com participação que pode ir do levantamento de requisitos à implantação e manutenção das soluções.</p><div className="leadership"><span className="initials">MP</span><div><strong>Milton Paggiatto</strong><p>Diretor-presidente · MLP Informática</p></div><a href={company.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Perfil de Milton Paggiatto no LinkedIn"><Linkedin size={20} /></a></div></div></div></section><MethodSection /><ContactSection /></>; }

function PrivacyPage() { return <section className="section privacy-page"><div className="wrap prose"><Eyebrow>TRANSPARÊNCIA</Eyebrow><h1>Aviso de privacidade</h1><p className="large-copy">Esta é uma demonstração de portfólio. Use somente dados fictícios para testar o formulário; os registros não são encaminhados à equipe da MLP.</p><h2>Quais dados são solicitados</h2><p>Nome, empresa, e-mail, telefone, solução de interesse e, caso você queira informar, uma descrição do seu desafio. O consentimento, a data, a origem da solicitação e um protocolo também são registrados.</p><h2>Como os dados são utilizados</h2><p>Para verificar o fluxo de registro e a geração de protocolos do formulário. Os registros de demonstração ficam armazenados no servidor do projeto. Na versão local, são gravados em arquivo privado; na prévia hospedada, em banco de dados. O envio a uma ferramenta comercial depende de configuração pelo responsável.</p><h2>Cookies e serviços externos</h2><p>O site não utiliza cookies de publicidade ou ferramentas de análise. Fontes e imagens são servidas pelo próprio projeto. Links para WhatsApp e LinkedIn abrem serviços externos, sujeitos aos avisos de privacidade dessas plataformas.</p><h2>Correção ou exclusão</h2><p>Use somente dados fictícios. Para dúvidas sobre o projeto ou os registros de teste, consulte o repositório público kahfontess/mlp-informatica.</p><h2>Publicação</h2><p>Antes de uma publicação definitiva, o responsável pela MLP deverá confirmar os contatos, as condições de tratamento, o prazo de retenção dos dados e o texto deste aviso.</p><Link href="/" className="text-link">Voltar ao início <ArrowRight size={18} /></Link></div></section>; }

function NotFound() { return <section className="section not-found wrap"><Eyebrow>404 · PÁGINA NÃO ENCONTRADA</Eyebrow><h1>Vamos encontrar<br />o melhor caminho.</h1><p>Esta página não está disponível. Conheça nossas soluções ou fale com a MLP.</p><Link href="/" className="button button-dark">Voltar ao início <ArrowRight size={18} /></Link></section>; }

function App() {
  const [location, setLocation] = useState(() => window.location.pathname + window.location.search + window.location.hash);
  const mainRef = useRef(null);
  useEffect(() => { const update = () => setLocation(window.location.pathname + window.location.search + window.location.hash); window.addEventListener('popstate', update); return () => window.removeEventListener('popstate', update); }, []);
  const path = location.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) { requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })); }
    else { window.scrollTo({ top: 0, behavior: 'instant' }); mainRef.current?.focus({ preventScroll: true }); }
    const solution = solutions.find(s => path === `/solucoes/${s.slug}`);
    document.title = `${solution?.shortTitle || (path === '/empresa' ? 'A MLP' : path === '/contato' ? 'Fale com a MLP' : path === '/privacidade' ? 'Privacidade' : 'Tecnologia que move negócios')} | MLP Informática`;
    const description = solution?.intro || 'ERP, software sob medida e outsourcing. Conecte sua operação e avance com a experiência da MLP Informática.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [location, path]);
  let page;
  const solution = solutions.find(s => path === `/solucoes/${s.slug}`);
  if (solution) page = <SolutionPage key={solution.slug} solution={solution} />;
  else if (path === '/') page = <><HomeHero /><TrustBar /><SolutionsSection /><ModulesSection /><ExpertiseSection /><MethodSection /><FaqSection /><ContactSection /></>;
  else if (path === '/empresa') page = <CompanyPage />;
  else if (path === '/contato') page = <ContactSection standalone topic={new URLSearchParams(window.location.search).get('interesse') || ''} />;
  else if (path === '/privacidade') page = <PrivacyPage />;
  else page = <NotFound />;
  return <><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Header path={path} /><main id="conteudo" tabIndex={-1} ref={mainRef}>{page}</main><Footer /><a className="whatsapp-float" href={company.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Conversar com a MLP pelo WhatsApp"><MessageCircle size={23} /><span>Vamos conversar?</span></a></>;
}

createRoot(document.getElementById('root')).render(<App />);
